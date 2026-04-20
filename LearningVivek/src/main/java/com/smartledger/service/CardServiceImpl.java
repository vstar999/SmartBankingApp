package com.smartledger.service;

import com.smartledger.api.CardSpendRequest;
import com.smartledger.api.CardStatusUpdateRequest;
import com.smartledger.api.CardAuditTrailResponse;
import com.smartledger.api.CardResponse;
import com.smartledger.api.CardTransactionResponse;
import com.smartledger.api.CreateCardRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.Account;
import com.smartledger.domain.Card;
import com.smartledger.domain.Transaction;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.CardRepository;
import com.smartledger.repository.TransactionRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class CardServiceImpl implements CardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionFactory transactionFactory;
    private final AccountLockManager accountLockManager;
    private final ApplicationEventPublisher eventPublisher;
    private final UkBranchDirectory ukBranchDirectory;

    public CardServiceImpl(
            CardRepository cardRepository,
            UserRepository userRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            TransactionFactory transactionFactory,
            AccountLockManager accountLockManager,
            ApplicationEventPublisher eventPublisher,
            UkBranchDirectory ukBranchDirectory
    ) {
        this.cardRepository = cardRepository;
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.transactionFactory = transactionFactory;
        this.accountLockManager = accountLockManager;
        this.eventPublisher = eventPublisher;
        this.ukBranchDirectory = ukBranchDirectory;
    }

    @Override
    public CardResponse createVirtualCard(CreateCardRequest request) {
        Long requestUserId = Objects.requireNonNull(request.getUserId());
        Long requestAccountId = Objects.requireNonNull(request.getAccountId());
        userRepository.findById(requestUserId).orElseThrow(() -> new NotFoundException("User not found"));
        Account account = accountRepository.findById(requestAccountId).orElseThrow(() -> new NotFoundException("Account not found"));
        if (!account.getUser().getId().equals(requestUserId)) {
            throw new BadRequestException("Account does not belong to user");
        }
        Card card = new Card();
        card.setUserId(requestUserId);
        card.setAccountId(requestAccountId);
        card.setCardType(request.getCardType());
        card.setStatus("ACTIVE");
        card.setLastFour(String.valueOf(ThreadLocalRandom.current().nextInt(1000, 9999)));
        card.setAvailableLimit(account.getBalance().min(new BigDecimal("250000.00")));
        LocalDateTime now = LocalDateTime.now();
        card.setCreatedAt(now);
        card.setStatusUpdatedAt(now);
        return toResponse(cardRepository.save(card));
    }

    @Override
    public PageResponse<CardResponse> getCardsByUser(Long userId, int page, int size) {
        Page<Card> cardPage = cardRepository.findByUserId(userId, PageRequest.of(page, size));
        PageResponse<CardResponse> response = new PageResponse<>();
        response.setContent(cardPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(cardPage.getTotalElements());
        response.setTotalPages(cardPage.getTotalPages());
        return response;
    }

    @Override
    @Transactional
    public CardResponse updateCardStatus(Long cardId, CardStatusUpdateRequest request) {
        Long safeCardId = Objects.requireNonNull(cardId);
        Card card = cardRepository.findById(safeCardId).orElseThrow(() -> new NotFoundException("Card not found"));
        Long requestUserId = Objects.requireNonNull(request.getUserId());
        if (!card.getUserId().equals(requestUserId)) {
            throw new BadRequestException("Card does not belong to user");
        }
        String status = request.getStatus().trim().toUpperCase();
        if (!status.equals("ACTIVE") && !status.equals("FROZEN") && !status.equals("BLOCKED")) {
            throw new BadRequestException("Invalid card status");
        }
        card.setStatus(status);
        card.setStatusUpdatedAt(LocalDateTime.now());
        return toResponse(cardRepository.save(card));
    }

    @Override
    @Transactional
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public CardResponse spendFromCard(Long cardId, CardSpendRequest request) {
        Long safeCardId = Objects.requireNonNull(cardId);
        Card card = cardRepository.findById(safeCardId).orElseThrow(() -> new NotFoundException("Card not found"));
        Long requestUserId = Objects.requireNonNull(request.getUserId());
        if (!card.getUserId().equals(requestUserId)) {
            throw new BadRequestException("Card does not belong to user");
        }
        if (!"ACTIVE".equalsIgnoreCase(card.getStatus())) {
            throw new BadRequestException("Only ACTIVE cards can be used for spends");
        }
        Long accountId = Objects.requireNonNull(card.getAccountId());
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new NotFoundException("Account not found"));
        ReentrantLock lock = accountLockManager.getLock(accountId);
        lock.lock();
        try {
            if (card.getAvailableLimit().compareTo(request.getAmount()) < 0) {
                throw new BadRequestException("Card limit exceeded");
            }
            if (account.getBalance().compareTo(request.getAmount()) < 0) {
                throw new BadRequestException("Insufficient account balance for card spend");
            }
            card.setAvailableLimit(card.getAvailableLimit().subtract(request.getAmount()));
            account.setBalance(account.getBalance().subtract(request.getAmount()));
            cardRepository.save(card);
            accountRepository.save(account);
        } finally {
            lock.unlock();
        }
        Transaction transaction = transactionFactory.createWithdraw(accountId, request.getAmount());
        transaction.setDescription("Card spend at " + request.getMerchant() + " using ****" + card.getLastFour());
        Transaction savedTransaction = transactionRepository.save(transaction);
        eventPublisher.publishEvent(new TransactionEvent(savedTransaction.getId(), "Card spend processed"));
        return toResponse(card);
    }

    @Override
    public PageResponse<CardTransactionResponse> getCardTransactions(
            Long cardId,
            Long userId,
            String merchant,
            LocalDate from,
            LocalDate to,
            int page,
            int size
    ) {
        Long safeCardId = Objects.requireNonNull(cardId);
        Card card = cardRepository.findById(safeCardId).orElseThrow(() -> new NotFoundException("Card not found"));
        Long safeUserId = Objects.requireNonNull(userId);
        if (!card.getUserId().equals(safeUserId)) {
            throw new BadRequestException("Card does not belong to user");
        }
        String merchantFilter = merchant == null || merchant.isBlank() ? "" : merchant.trim();
        Long accountId = Objects.requireNonNull(card.getAccountId());
        LocalDateTime fromTime = from == null ? LocalDate.now().minusYears(2).atStartOfDay() : from.atStartOfDay();
        LocalDateTime toTime = to == null ? LocalDate.now().plusDays(1).atStartOfDay() : to.plusDays(1).atStartOfDay();
        Page<Transaction> transactionPage = transactionRepository.findCardSpendTransactions(
                accountId,
                Objects.requireNonNull(card.getLastFour()),
                merchantFilter,
                fromTime,
                toTime,
                PageRequest.of(page, size)
        );
        PageResponse<CardTransactionResponse> response = new PageResponse<>();
        response.setContent(transactionPage.map(this::toCardTransaction).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(transactionPage.getTotalElements());
        response.setTotalPages(transactionPage.getTotalPages());
        return response;
    }

    @Override
    public CardAuditTrailResponse getCardAuditTrail(Long cardId, Long userId) {
        Long safeCardId = Objects.requireNonNull(cardId);
        Card card = cardRepository.findById(safeCardId).orElseThrow(() -> new NotFoundException("Card not found"));
        Long safeUserId = Objects.requireNonNull(userId);
        if (!card.getUserId().equals(safeUserId)) {
            throw new BadRequestException("Card does not belong to user");
        }
        Long accountId = Objects.requireNonNull(card.getAccountId());
        String lastFour = Objects.requireNonNull(card.getLastFour());
        LocalDateTime fromTime = LocalDate.now().minusYears(2).atStartOfDay();
        LocalDateTime toTime = LocalDate.now().plusDays(1).atStartOfDay();
        Page<Transaction> spendPage = transactionRepository.findCardSpendTransactions(
                accountId,
                lastFour,
                "",
                fromTime,
                toTime,
                PageRequest.of(0, 8)
        );
        List<CardTransactionResponse> recentSpends = spendPage.map(this::toCardTransaction).getContent();
        Set<String> merchants = new LinkedHashSet<>();
        for (CardTransactionResponse spend : recentSpends) {
            merchants.add(extractMerchant(spend.getDescription()));
            if (merchants.size() == 5) {
                break;
            }
        }
        CardAuditTrailResponse response = new CardAuditTrailResponse();
        response.setCardId(card.getId());
        response.setLastStatusChangeAt(card.getStatusUpdatedAt());
        response.setLastSpendAt(recentSpends.isEmpty() ? null : recentSpends.get(0).getCreatedAt());
        response.setRecentSpends(recentSpends);
        response.setRecentMerchants(List.copyOf(merchants));
        return response;
    }

    private CardResponse toResponse(Card card) {
        Long accountId = Objects.requireNonNull(card.getAccountId());
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new NotFoundException("Account not found"));
        UkBranchDirectory.UkBranch branch = ukBranchDirectory.resolveForAccount(accountId);
        CardResponse response = new CardResponse();
        response.setId(card.getId());
        response.setUserId(card.getUserId());
        response.setAccountId(card.getAccountId());
        response.setCardType(card.getCardType());
        response.setStatus(card.getStatus());
        response.setLastFour(card.getLastFour());
        response.setAccountNumber(account.getAccountNumber());
        response.setSortCode(branch.getSortCode());
        response.setBranchName(branch.getBranchName());
        response.setBranchCity(branch.getCity());
        response.setBranchCountry("United Kingdom");
        response.setCurrency("GBP");
        response.setIban(buildUkIban(account.getAccountNumber(), branch.getSortCode(), accountId));
        response.setBicSwift(buildUkBic(branch.getCity()));
        response.setAvailableLimit(card.getAvailableLimit());
        response.setCreatedAt(card.getCreatedAt());
        response.setStatusUpdatedAt(card.getStatusUpdatedAt());
        return response;
    }

    private String extractMerchant(String description) {
        if (description == null || !description.startsWith("Card spend at ")) {
            return description == null ? "Unknown Merchant" : description;
        }
        int start = "Card spend at ".length();
        int end = description.indexOf(" using ****");
        if (end > start) {
            return description.substring(start, end);
        }
        return description.substring(start);
    }

    private String buildUkIban(String accountNumber, String sortCode, Long accountId) {
        String accountDigits = accountNumber == null ? "" : accountNumber.replaceAll("[^0-9]", "");
        String normalizedAccount = (accountDigits + "00000000").substring(0, 8);
        String normalizedSortCode = sortCode.replace("-", "");
        int checksum = 10 + Math.floorMod(accountId.intValue(), 89);
        return String.format("GB%02dVVBK%s%s", checksum, normalizedSortCode, normalizedAccount);
    }

    private String buildUkBic(String city) {
        String cityCode = city == null ? "LON" : city.replaceAll("[^A-Za-z]", "").toUpperCase();
        String normalized = (cityCode + "XXX").substring(0, 3);
        return "VVBKGB2L" + normalized;
    }

    private CardTransactionResponse toCardTransaction(Transaction transaction) {
        CardTransactionResponse response = new CardTransactionResponse();
        response.setTransactionId(transaction.getId());
        response.setAccountId(transaction.getAccountId());
        response.setAmount(transaction.getAmount());
        response.setStatus(transaction.getStatus().name());
        response.setDescription(transaction.getDescription());
        response.setCreatedAt(transaction.getCreatedAt());
        return response;
    }
}
