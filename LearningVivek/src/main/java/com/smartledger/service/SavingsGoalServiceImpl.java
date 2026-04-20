package com.smartledger.service;

import com.smartledger.api.PageResponse;
import com.smartledger.api.SavingsGoalRequest;
import com.smartledger.api.SavingsGoalResponse;
import com.smartledger.domain.Account;
import com.smartledger.domain.SavingsGoal;
import com.smartledger.domain.Transaction;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.SavingsGoalRepository;
import com.smartledger.repository.TransactionRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class SavingsGoalServiceImpl implements SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionFactory transactionFactory;
    private final AccountLockManager accountLockManager;
    private final ApplicationEventPublisher eventPublisher;

    public SavingsGoalServiceImpl(
            SavingsGoalRepository savingsGoalRepository,
            UserRepository userRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            TransactionFactory transactionFactory,
            AccountLockManager accountLockManager,
            ApplicationEventPublisher eventPublisher
    ) {
        this.savingsGoalRepository = savingsGoalRepository;
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.transactionFactory = transactionFactory;
        this.accountLockManager = accountLockManager;
        this.eventPublisher = eventPublisher;
    }

    @Override
    public SavingsGoalResponse createGoal(SavingsGoalRequest request) {
        Long userId = Objects.requireNonNull(request.getUserId(), "User id is required");
        userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        SavingsGoal goal = new SavingsGoal();
        goal.setUserId(userId);
        goal.setGoalName(request.getGoalName());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setCurrentAmount(BigDecimal.ZERO);
        goal.setTargetDate(request.getTargetDate());
        goal.setStatus("IN_PROGRESS");
        goal.setCreatedAt(LocalDateTime.now());
        return toResponse(savingsGoalRepository.save(goal));
    }

    @Override
    @Transactional
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public SavingsGoalResponse contribute(Long goalId, Long userId, Long accountId, BigDecimal amount) {
        Long validatedGoalId = Objects.requireNonNull(goalId, "Goal id is required");
        Long validatedUserId = Objects.requireNonNull(userId, "User id is required");
        Long validatedAccountId = Objects.requireNonNull(accountId, "Account id is required");
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Contribution amount must be greater than zero");
        }
        SavingsGoal goal = savingsGoalRepository.findById(validatedGoalId).orElseThrow(() -> new NotFoundException("Goal not found"));
        if (!goal.getUserId().equals(validatedUserId)) {
            throw new BadRequestException("Goal does not belong to user");
        }
        Account account = accountRepository.findById(validatedAccountId)
                .orElseThrow(() -> new NotFoundException("Funding account not found"));
        if (!account.getUser().getId().equals(validatedUserId)) {
            throw new BadRequestException("Funding account does not belong to user");
        }
        ReentrantLock lock = accountLockManager.getLock(account.getId());
        lock.lock();
        try {
            if (account.getBalance().compareTo(amount) < 0) {
                throw new BadRequestException("Insufficient balance for goal contribution");
            }
            account.setBalance(account.getBalance().subtract(amount));
            accountRepository.save(account);
        } finally {
            lock.unlock();
        }

        goal.setCurrentAmount(goal.getCurrentAmount().add(amount));
        if (goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus("ACHIEVED");
        }
        SavingsGoal savedGoal = savingsGoalRepository.save(goal);

        Transaction transaction = transactionFactory.createWithdraw(validatedAccountId, amount);
        transaction.setDescription("Savings goal contribution: " + goal.getGoalName());
        Transaction savedTransaction = transactionRepository.save(transaction);
        eventPublisher.publishEvent(new TransactionEvent(savedTransaction.getId(), "Savings goal contribution processed"));
        return toResponse(savedGoal);
    }

    @Override
    public PageResponse<SavingsGoalResponse> getGoalsByUser(Long userId, int page, int size) {
        Page<SavingsGoal> goals = savingsGoalRepository.findByUserId(userId, PageRequest.of(page, size));
        PageResponse<SavingsGoalResponse> response = new PageResponse<>();
        response.setContent(goals.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(goals.getTotalElements());
        response.setTotalPages(goals.getTotalPages());
        return response;
    }

    private SavingsGoalResponse toResponse(SavingsGoal goal) {
        SavingsGoalResponse response = new SavingsGoalResponse();
        response.setId(goal.getId());
        response.setUserId(goal.getUserId());
        response.setGoalName(goal.getGoalName());
        response.setTargetAmount(goal.getTargetAmount());
        response.setCurrentAmount(goal.getCurrentAmount());
        response.setTargetDate(goal.getTargetDate());
        response.setStatus(goal.getStatus());
        response.setCreatedAt(goal.getCreatedAt());
        return response;
    }
}
