package com.smartledger.service;

import com.smartledger.api.BuyInvestmentRequest;
import com.smartledger.api.InvestmentResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.Account;
import com.smartledger.domain.Investment;
import com.smartledger.domain.Transaction;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.InvestmentRepository;
import com.smartledger.repository.TransactionRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class InvestmentServiceImpl implements InvestmentService {

    private final InvestmentRepository investmentRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionFactory transactionFactory;
    private final AccountLockManager accountLockManager;
    private final ApplicationEventPublisher eventPublisher;

    public InvestmentServiceImpl(
            InvestmentRepository investmentRepository,
            UserRepository userRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            TransactionFactory transactionFactory,
            AccountLockManager accountLockManager,
            ApplicationEventPublisher eventPublisher
    ) {
        this.investmentRepository = investmentRepository;
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.transactionFactory = transactionFactory;
        this.accountLockManager = accountLockManager;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public InvestmentResponse buyInvestment(BuyInvestmentRequest request) {
        Long userId = Objects.requireNonNull(request.getUserId(), "User id is required");
        Long accountId = Objects.requireNonNull(request.getAccountId(), "Account id is required");
        userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new NotFoundException("Account not found"));
        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Account does not belong to user");
        }
        BigDecimal totalInvestmentAmount = request.getInvestedAmount()
                .multiply(request.getUnits())
                .setScale(2, RoundingMode.HALF_UP);
        ReentrantLock lock = accountLockManager.getLock(account.getId());
        lock.lock();
        try {
            if (account.getBalance().compareTo(totalInvestmentAmount) < 0) {
                throw new BadRequestException("Insufficient balance for investment purchase");
            }
            account.setBalance(account.getBalance().subtract(totalInvestmentAmount));
            accountRepository.save(account);
        } finally {
            lock.unlock();
        }

        Investment investment = new Investment();
        investment.setUserId(userId);
        investment.setInstrumentType(request.getInstrumentType());
        investment.setInstrumentName(request.getInstrumentName());
        investment.setUnits(request.getUnits());
        investment.setInvestedAmount(totalInvestmentAmount);
        investment.setCurrentValue(totalInvestmentAmount.multiply(new BigDecimal("1.03")).setScale(2, RoundingMode.HALF_UP));
        investment.setCreatedAt(LocalDateTime.now());
        Investment savedInvestment = investmentRepository.save(investment);

        Transaction transaction = transactionFactory.createWithdraw(accountId, totalInvestmentAmount);
        transaction.setDescription("Investment purchase: " + request.getInstrumentName());
        Transaction savedTransaction = transactionRepository.save(transaction);
        eventPublisher.publishEvent(new TransactionEvent(savedTransaction.getId(), "Investment purchase processed"));
        return toResponse(savedInvestment);
    }

    @Override
    public PageResponse<InvestmentResponse> getInvestmentsByUser(Long userId, int page, int size) {
        Page<Investment> investmentPage = investmentRepository.findByUserId(userId, PageRequest.of(page, size));
        PageResponse<InvestmentResponse> response = new PageResponse<>();
        response.setContent(investmentPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(investmentPage.getTotalElements());
        response.setTotalPages(investmentPage.getTotalPages());
        return response;
    }

    private InvestmentResponse toResponse(Investment investment) {
        InvestmentResponse response = new InvestmentResponse();
        response.setId(investment.getId());
        response.setUserId(investment.getUserId());
        response.setInstrumentType(investment.getInstrumentType());
        response.setInstrumentName(investment.getInstrumentName());
        response.setUnits(investment.getUnits());
        response.setInvestedAmount(investment.getInvestedAmount());
        response.setCurrentValue(investment.getCurrentValue());
        response.setCreatedAt(investment.getCreatedAt());
        return response;
    }
}
