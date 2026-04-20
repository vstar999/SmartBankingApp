package com.smartledger.service;

import com.smartledger.api.DepositWithdrawRequest;
import com.smartledger.api.BeneficiaryTransferRequest;
import com.smartledger.api.TransactionResponse;
import com.smartledger.api.TransferRequest;
import com.smartledger.domain.Account;
import com.smartledger.domain.Beneficiary;
import com.smartledger.domain.Transaction;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.BeneficiaryRepository;
import com.smartledger.repository.TransactionRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final AccountRepository accountRepository;
    private final BeneficiaryRepository beneficiaryRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionFactory transactionFactory;
    private final AsyncTransactionProcessor asyncTransactionProcessor;
    private final AccountLockManager accountLockManager;
    private final ApplicationEventPublisher eventPublisher;
    private final FraudDetectionService fraudDetectionService;
    private final TransactionTemplate transactionTemplate;

    public TransactionServiceImpl(
            AccountRepository accountRepository,
            BeneficiaryRepository beneficiaryRepository,
            TransactionRepository transactionRepository,
            TransactionFactory transactionFactory,
            AsyncTransactionProcessor asyncTransactionProcessor,
            AccountLockManager accountLockManager,
            ApplicationEventPublisher eventPublisher,
            FraudDetectionService fraudDetectionService,
            PlatformTransactionManager transactionManager
    ) {
        this.accountRepository = accountRepository;
        this.beneficiaryRepository = beneficiaryRepository;
        this.transactionRepository = transactionRepository;
        this.transactionFactory = transactionFactory;
        this.asyncTransactionProcessor = asyncTransactionProcessor;
        this.accountLockManager = accountLockManager;
        this.eventPublisher = eventPublisher;
        this.fraudDetectionService = fraudDetectionService;
        this.transactionTemplate = new TransactionTemplate(Objects.requireNonNull(transactionManager));
    }

    @Override
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public TransactionResponse transfer(TransferRequest request) {
        if (request.getSourceAccountId().equals(request.getDestinationAccountId())) {
            throw new BadRequestException("Source and destination accounts must differ");
        }
        return asyncTransactionProcessor.process(() -> transactionTemplate.execute(status -> processTransfer(request)));
    }

    @Override
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public TransactionResponse transferToBeneficiary(BeneficiaryTransferRequest request) {
        Beneficiary beneficiary = beneficiaryRepository.findByIdAndUserId(request.getBeneficiaryId(), request.getUserId())
                .orElseThrow(() -> new NotFoundException("Beneficiary not found"));
        refreshDailyWindowIfNeeded(beneficiary);
        if ("PENDING".equalsIgnoreCase(beneficiary.getStatus())) {
            if (LocalDateTime.now().isBefore(beneficiary.getActivatedAt())) {
                throw new BadRequestException("Beneficiary is under security cooling period");
            }
            beneficiary.setStatus("ACTIVE");
            beneficiaryRepository.save(beneficiary);
        }
        BigDecimal projected = beneficiary.getTotalTransferredToday().add(request.getAmount());
        if (projected.compareTo(beneficiary.getDailyLimit()) > 0) {
            throw new BadRequestException("Beneficiary daily transfer limit exceeded");
        }
        TransferRequest transferRequest = new TransferRequest();
        transferRequest.setUserId(request.getUserId());
        transferRequest.setSourceAccountId(request.getSourceAccountId());
        transferRequest.setDestinationAccountId(beneficiary.getDestinationAccountId());
        transferRequest.setAmount(request.getAmount());
        TransactionResponse response = beneficiary.getDestinationAccountId() == null
                ? asyncTransactionProcessor.process(
                        () -> transactionTemplate.execute(status -> processExternalBeneficiaryTransfer(request, beneficiary))
                )
                : transfer(transferRequest);
        beneficiary.setTotalTransferredToday(projected);
        beneficiary.setLastTransferDate(LocalDate.now());
        beneficiaryRepository.save(beneficiary);
        return response;
    }

    @Override
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public TransactionResponse deposit(DepositWithdrawRequest request) {
        return asyncTransactionProcessor.process(() -> transactionTemplate.execute(status -> processDeposit(request)));
    }

    @Override
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public TransactionResponse withdraw(DepositWithdrawRequest request) {
        return asyncTransactionProcessor.process(() -> transactionTemplate.execute(status -> processWithdraw(request)));
    }

    private TransactionResponse processTransfer(TransferRequest request) {
        Long sourceAccountId = Objects.requireNonNull(request.getSourceAccountId());
        Long destinationReference = Objects.requireNonNull(request.getDestinationAccountId());
        Account source = accountRepository.findById(sourceAccountId)
                .orElseThrow(() -> new NotFoundException("Source account not found"));
        Account destination = resolveDestinationAccount(destinationReference);
        validateSourceAccountOwnership(request.getUserId(), source);

        Long firstId = Math.min(source.getId(), destination.getId());
        Long secondId = Math.max(source.getId(), destination.getId());
        ReentrantLock firstLock = accountLockManager.getLock(firstId);
        ReentrantLock secondLock = accountLockManager.getLock(secondId);

        firstLock.lock();
        secondLock.lock();
        try {
            if (source.getBalance().compareTo(request.getAmount()) < 0) {
                throw new BadRequestException("Insufficient balance");
            }
            source.setBalance(source.getBalance().subtract(request.getAmount()));
            destination.setBalance(destination.getBalance().add(request.getAmount()));
            accountRepository.save(source);
            accountRepository.save(destination);

            Transaction transaction = transactionFactory.createTransfer(
                    source.getId(),
                    destination.getId(),
                    request.getAmount()
            );
            Transaction saved = transactionRepository.save(Objects.requireNonNull(transaction));
            eventPublisher.publishEvent(new TransactionEvent(saved.getId(), "Transfer processed"));
            TransactionResponse response = fraudDetectionService.enrich(saved);
            response.setSourceAccountNumber(source.getAccountNumber());
            response.setSourceSortCode(source.getSortCode());
            response.setDestinationAccountNumber(destination.getAccountNumber());
            response.setDestinationSortCode(destination.getSortCode());
            return response;
        } finally {
            secondLock.unlock();
            firstLock.unlock();
        }
    }

    private TransactionResponse processDeposit(DepositWithdrawRequest request) {
        Long accountId = Objects.requireNonNull(request.getAccountId());
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new NotFoundException("Account not found"));
        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        Transaction saved = transactionRepository.save(
                Objects.requireNonNull(transactionFactory.createDeposit(accountId, request.getAmount()))
        );
        eventPublisher.publishEvent(new TransactionEvent(saved.getId(), "Deposit processed"));
        return fraudDetectionService.enrich(saved);
    }

    private TransactionResponse processWithdraw(DepositWithdrawRequest request) {
        Long accountId = Objects.requireNonNull(request.getAccountId());
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new NotFoundException("Account not found"));
        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new BadRequestException("Insufficient balance");
        }
        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        Transaction saved = transactionRepository.save(
                Objects.requireNonNull(transactionFactory.createWithdraw(accountId, request.getAmount()))
        );
        eventPublisher.publishEvent(new TransactionEvent(saved.getId(), "Withdraw processed"));
        return fraudDetectionService.enrich(saved);
    }

    private TransactionResponse processExternalBeneficiaryTransfer(BeneficiaryTransferRequest request, Beneficiary beneficiary) {
        Long sourceAccountId = Objects.requireNonNull(request.getSourceAccountId());
        Account source = accountRepository.findById(sourceAccountId)
                .orElseThrow(() -> new NotFoundException("Source account not found"));
        validateSourceAccountOwnership(request.getUserId(), source);
        ReentrantLock sourceLock = accountLockManager.getLock(sourceAccountId);
        sourceLock.lock();
        try {
            if (source.getBalance().compareTo(request.getAmount()) < 0) {
                throw new BadRequestException("Insufficient balance");
            }
            source.setBalance(source.getBalance().subtract(request.getAmount()));
            accountRepository.save(source);
            String destinationAccountNumber = beneficiary.getDestinationAccountNumber() == null
                    ? "UNKNOWN"
                    : beneficiary.getDestinationAccountNumber();
            Transaction transaction = transactionFactory.createExternalTransfer(
                    source.getId(),
                    request.getAmount(),
                    destinationAccountNumber
            );
            Transaction saved = transactionRepository.save(Objects.requireNonNull(transaction));
            eventPublisher.publishEvent(new TransactionEvent(saved.getId(), "External beneficiary transfer processed"));
            TransactionResponse response = fraudDetectionService.enrich(saved);
            response.setSourceAccountNumber(source.getAccountNumber());
            response.setSourceSortCode(source.getSortCode());
            response.setDestinationAccountNumber(destinationAccountNumber);
            response.setDestinationSortCode(
                    beneficiary.getSortCode() == null || beneficiary.getSortCode().isBlank()
                            ? "EXTERNAL"
                            : beneficiary.getSortCode()
            );
            return response;
        } finally {
            sourceLock.unlock();
        }
    }

    private void validateSourceAccountOwnership(Long userId, Account sourceAccount) {
        if (userId == null) {
            return;
        }
        Long safeUserId = Objects.requireNonNull(userId);
        if (!sourceAccount.getUser().getId().equals(safeUserId)) {
            throw new BadRequestException("Source account does not belong to user");
        }
    }

    private void refreshDailyWindowIfNeeded(Beneficiary beneficiary) {
        LocalDate today = LocalDate.now();
        if (beneficiary.getLastTransferDate() == null || !today.equals(beneficiary.getLastTransferDate())) {
            beneficiary.setTotalTransferredToday(BigDecimal.ZERO);
            beneficiary.setLastTransferDate(today);
        }
        if (beneficiary.getTotalTransferredToday() == null) {
            beneficiary.setTotalTransferredToday(BigDecimal.ZERO);
        }
    }

    private Account resolveDestinationAccount(Long destinationReference) {
        Long validatedReference = Objects.requireNonNull(destinationReference);
        return accountRepository.findById(validatedReference)
                .or(() -> accountRepository.findByAccountNumber(String.valueOf(validatedReference)))
                .orElseThrow(() -> new NotFoundException(
                        "Destination account not found for " + validatedReference
                                + ". Enter an existing Vivek Bank account number."
                ));
    }
}
