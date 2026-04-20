package com.smartledger.service;

import com.smartledger.api.BillPaymentRequest;
import com.smartledger.api.BillPaymentResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.Account;
import com.smartledger.domain.BillPayment;
import com.smartledger.domain.Transaction;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.BillPaymentRepository;
import com.smartledger.repository.TransactionRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class BillPaymentServiceImpl implements BillPaymentService {

    private final BillPaymentRepository billPaymentRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final AccountLockManager accountLockManager;
    private final TransactionFactory transactionFactory;
    private final ApplicationEventPublisher eventPublisher;

    public BillPaymentServiceImpl(
            BillPaymentRepository billPaymentRepository,
            UserRepository userRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            AccountLockManager accountLockManager,
            TransactionFactory transactionFactory,
            ApplicationEventPublisher eventPublisher
    ) {
        this.billPaymentRepository = billPaymentRepository;
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.accountLockManager = accountLockManager;
        this.transactionFactory = transactionFactory;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public BillPaymentResponse payBill(BillPaymentRequest request) {
        userRepository.findById(request.getUserId()).orElseThrow(() -> new NotFoundException("User not found"));
        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new NotFoundException("Account not found"));
        if (!account.getUser().getId().equals(request.getUserId())) {
            throw new BadRequestException("Account does not belong to user");
        }
        ReentrantLock lock = accountLockManager.getLock(account.getId());
        lock.lock();
        try {
            if (account.getBalance().compareTo(request.getAmount()) < 0) {
                throw new BadRequestException("Insufficient balance for bill payment");
            }
            account.setBalance(account.getBalance().subtract(request.getAmount()));
            accountRepository.save(account);
        } finally {
            lock.unlock();
        }

        BillPayment billPayment = new BillPayment();
        billPayment.setUserId(request.getUserId());
        billPayment.setAccountId(request.getAccountId());
        billPayment.setBillerName(request.getBillerName());
        billPayment.setCategory(request.getCategory());
        billPayment.setAmount(request.getAmount());
        billPayment.setDueDate(LocalDate.now());
        billPayment.setStatus("PAID");
        billPayment.setPaidAt(LocalDateTime.now());
        BillPayment savedPayment = billPaymentRepository.save(billPayment);

        Transaction transaction = transactionFactory.createWithdraw(request.getAccountId(), request.getAmount());
        transaction.setDescription("Bill payment to " + request.getBillerName());
        Transaction savedTransaction = transactionRepository.save(transaction);
        eventPublisher.publishEvent(new TransactionEvent(savedTransaction.getId(), "Bill payment processed"));
        return toResponse(savedPayment);
    }

    @Override
    public PageResponse<BillPaymentResponse> getPaymentsByUser(Long userId, int page, int size) {
        Page<BillPayment> paymentPage = billPaymentRepository.findByUserId(userId, PageRequest.of(page, size));
        PageResponse<BillPaymentResponse> response = new PageResponse<>();
        response.setContent(paymentPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(paymentPage.getTotalElements());
        response.setTotalPages(paymentPage.getTotalPages());
        return response;
    }

    private BillPaymentResponse toResponse(BillPayment billPayment) {
        BillPaymentResponse response = new BillPaymentResponse();
        response.setId(billPayment.getId());
        response.setUserId(billPayment.getUserId());
        response.setAccountId(billPayment.getAccountId());
        response.setBillerName(billPayment.getBillerName());
        response.setCategory(billPayment.getCategory());
        response.setAmount(billPayment.getAmount());
        response.setStatus(billPayment.getStatus());
        response.setDueDate(billPayment.getDueDate());
        response.setPaidAt(billPayment.getPaidAt());
        return response;
    }
}
