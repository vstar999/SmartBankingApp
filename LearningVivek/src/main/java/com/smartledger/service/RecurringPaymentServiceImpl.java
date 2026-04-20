package com.smartledger.service;

import com.smartledger.api.BillPaymentRequest;
import com.smartledger.api.CreateRecurringPaymentRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.api.RecurringPaymentProcessResponse;
import com.smartledger.api.RecurringPaymentResponse;
import com.smartledger.api.RecurringPaymentStatusUpdateRequest;
import com.smartledger.domain.Account;
import com.smartledger.domain.RecurringPayment;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.RecurringPaymentRepository;
import com.smartledger.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Objects;

@Service
public class RecurringPaymentServiceImpl implements RecurringPaymentService {
    private static final Logger LOGGER = LoggerFactory.getLogger(RecurringPaymentServiceImpl.class);
    private static final int BATCH_SIZE = 25;

    private final RecurringPaymentRepository recurringPaymentRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final BillPaymentService billPaymentService;

    public RecurringPaymentServiceImpl(
            RecurringPaymentRepository recurringPaymentRepository,
            UserRepository userRepository,
            AccountRepository accountRepository,
            BillPaymentService billPaymentService
    ) {
        this.recurringPaymentRepository = recurringPaymentRepository;
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.billPaymentService = billPaymentService;
    }

    @Override
    @Transactional
    public RecurringPaymentResponse createRecurringPayment(CreateRecurringPaymentRequest request) {
        Long userId = Objects.requireNonNull(request.getUserId());
        Long accountId = Objects.requireNonNull(request.getAccountId());
        userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new NotFoundException("Account not found"));
        if (!account.getUser().getId().equals(userId)) {
            throw new BadRequestException("Account does not belong to user");
        }
        String frequency = normalizeFrequency(request.getFrequency());
        validateScheduleBounds(request.getNextRunDate(), request.getEndDate());
        validateDebitCap(request.getAmount(), request.getMaxDebitCap());
        RecurringPayment recurringPayment = new RecurringPayment();
        recurringPayment.setUserId(userId);
        recurringPayment.setAccountId(accountId);
        recurringPayment.setBillerName(request.getBillerName());
        recurringPayment.setCategory(request.getCategory());
        recurringPayment.setAmount(request.getAmount());
        recurringPayment.setFrequency(frequency);
        recurringPayment.setStatus("ACTIVE");
        recurringPayment.setNextRunDate(request.getNextRunDate());
        recurringPayment.setEndDate(request.getEndDate());
        recurringPayment.setMaxDebitCap(request.getMaxDebitCap());
        recurringPayment.setTotalDebited(BigDecimal.ZERO);
        recurringPayment.setTotalExecutions(0);
        recurringPayment.setCreatedAt(LocalDateTime.now());
        return toResponse(recurringPaymentRepository.save(recurringPayment));
    }

    @Override
    public PageResponse<RecurringPaymentResponse> getRecurringPaymentsByUser(Long userId, int page, int size) {
        Page<RecurringPayment> recurringPage = recurringPaymentRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
        PageResponse<RecurringPaymentResponse> response = new PageResponse<>();
        response.setContent(recurringPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(recurringPage.getTotalElements());
        response.setTotalPages(recurringPage.getTotalPages());
        return response;
    }

    @Override
    @Transactional
    public RecurringPaymentResponse updateRecurringPaymentStatus(Long recurringPaymentId, RecurringPaymentStatusUpdateRequest request) {
        Long safeId = Objects.requireNonNull(recurringPaymentId);
        Long userId = Objects.requireNonNull(request.getUserId());
        RecurringPayment recurringPayment = recurringPaymentRepository.findById(safeId)
                .orElseThrow(() -> new NotFoundException("Recurring payment rule not found"));
        if (!recurringPayment.getUserId().equals(userId)) {
            throw new BadRequestException("Recurring payment rule does not belong to user");
        }
        if ("COMPLETED".equalsIgnoreCase(recurringPayment.getStatus())) {
            throw new BadRequestException("Completed recurring payment rules cannot be changed");
        }
        String status = request.getStatus().trim().toUpperCase(Locale.ROOT);
        if (!status.equals("ACTIVE") && !status.equals("PAUSED")) {
            throw new BadRequestException("Recurring payment status must be ACTIVE or PAUSED");
        }
        recurringPayment.setStatus(status);
        return toResponse(recurringPaymentRepository.save(recurringPayment));
    }

    @Override
    @Transactional
    public RecurringPaymentResponse executeRecurringPayment(Long recurringPaymentId, Long userId) {
        Long safeId = Objects.requireNonNull(recurringPaymentId);
        Long safeUserId = Objects.requireNonNull(userId);
        RecurringPayment recurringPayment = recurringPaymentRepository.findById(safeId)
                .orElseThrow(() -> new NotFoundException("Recurring payment rule not found"));
        if (!recurringPayment.getUserId().equals(safeUserId)) {
            throw new BadRequestException("Recurring payment rule does not belong to user");
        }
        if (!runPayment(recurringPayment)) {
            recurringPaymentRepository.save(recurringPayment);
            throw new BadRequestException("Recurring payment rule reached end date or debit cap");
        }
        return toResponse(recurringPaymentRepository.save(recurringPayment));
    }

    @Override
    @Transactional
    public RecurringPaymentResponse skipNextRecurringPayment(Long recurringPaymentId, Long userId) {
        Long safeId = Objects.requireNonNull(recurringPaymentId);
        Long safeUserId = Objects.requireNonNull(userId);
        RecurringPayment recurringPayment = recurringPaymentRepository.findById(safeId)
                .orElseThrow(() -> new NotFoundException("Recurring payment rule not found"));
        if (!recurringPayment.getUserId().equals(safeUserId)) {
            throw new BadRequestException("Recurring payment rule does not belong to user");
        }
        if (!"ACTIVE".equalsIgnoreCase(recurringPayment.getStatus())) {
            throw new BadRequestException("Only ACTIVE recurring payment rules can skip next cycle");
        }
        if (isCompletedByPolicy(recurringPayment)) {
            recurringPayment.setStatus("COMPLETED");
            return toResponse(recurringPaymentRepository.save(recurringPayment));
        }
        recurringPayment.setNextRunDate(nextDate(recurringPayment.getFrequency(), recurringPayment.getNextRunDate()));
        if (isCompletedByPolicy(recurringPayment)) {
            recurringPayment.setStatus("COMPLETED");
        }
        return toResponse(recurringPaymentRepository.save(recurringPayment));
    }

    @Override
    @Transactional
    public RecurringPaymentProcessResponse processDueRecurringPaymentsForUser(Long userId) {
        int processed = processDueRecurringPayments(userId);
        RecurringPaymentProcessResponse response = new RecurringPaymentProcessResponse();
        response.setProcessedCount(processed);
        return response;
    }

    @Override
    @Transactional
    public RecurringPaymentProcessResponse processDueRecurringPayments() {
        int processed = processDueRecurringPayments(null);
        RecurringPaymentProcessResponse response = new RecurringPaymentProcessResponse();
        response.setProcessedCount(processed);
        return response;
    }

    private int processDueRecurringPayments(Long userId) {
        int processed = 0;
        while (true) {
            Page<RecurringPayment> duePage;
            if (userId == null) {
                duePage = recurringPaymentRepository.findByStatusAndNextRunDateLessThanEqualOrderByNextRunDateAsc(
                        "ACTIVE",
                        LocalDate.now(),
                        PageRequest.of(0, BATCH_SIZE)
                );
            } else {
                duePage = recurringPaymentRepository.findByUserIdAndStatusAndNextRunDateLessThanEqualOrderByNextRunDateAsc(
                        userId,
                        "ACTIVE",
                        LocalDate.now(),
                        PageRequest.of(0, BATCH_SIZE)
                );
            }
            if (duePage.isEmpty()) {
                break;
            }
            for (RecurringPayment dueItem : duePage.getContent()) {
                RecurringPayment recurringPayment = Objects.requireNonNull(dueItem);
                try {
                    if (!runPayment(recurringPayment)) {
                        recurringPaymentRepository.save(recurringPayment);
                        continue;
                    }
                    recurringPaymentRepository.save(recurringPayment);
                    processed++;
                } catch (RuntimeException ex) {
                    LOGGER.warn("Recurring payment execution failed for rule {}", recurringPayment.getId(), ex);
                }
            }
        }
        return processed;
    }

    private boolean runPayment(RecurringPayment recurringPayment) {
        if (!"ACTIVE".equalsIgnoreCase(recurringPayment.getStatus())) {
            throw new BadRequestException("Only ACTIVE recurring payment rules can be executed");
        }
        if (isCompletedByPolicy(recurringPayment)) {
            recurringPayment.setStatus("COMPLETED");
            return false;
        }
        BigDecimal maxDebitCap = recurringPayment.getMaxDebitCap();
        if (maxDebitCap != null) {
            BigDecimal projectedDebit = currentTotalDebited(recurringPayment).add(recurringPayment.getAmount());
            if (projectedDebit.compareTo(maxDebitCap) > 0) {
                recurringPayment.setStatus("COMPLETED");
                return false;
            }
        }
        BillPaymentRequest request = new BillPaymentRequest();
        request.setUserId(recurringPayment.getUserId());
        request.setAccountId(recurringPayment.getAccountId());
        request.setBillerName(recurringPayment.getBillerName());
        request.setCategory(recurringPayment.getCategory());
        request.setAmount(recurringPayment.getAmount());
        billPaymentService.payBill(request);
        recurringPayment.setLastRunAt(LocalDateTime.now());
        recurringPayment.setTotalExecutions(recurringPayment.getTotalExecutions() + 1);
        recurringPayment.setTotalDebited(currentTotalDebited(recurringPayment).add(recurringPayment.getAmount()));
        recurringPayment.setNextRunDate(nextDate(recurringPayment.getFrequency(), recurringPayment.getNextRunDate()));
        if (isCompletedByPolicy(recurringPayment)) {
            recurringPayment.setStatus("COMPLETED");
        }
        return true;
    }

    private String normalizeFrequency(String frequency) {
        String normalized = frequency == null ? "" : frequency.trim().toUpperCase(Locale.ROOT);
        if (!normalized.equals("WEEKLY") && !normalized.equals("MONTHLY")) {
            throw new BadRequestException("Recurring payment frequency must be WEEKLY or MONTHLY");
        }
        return normalized;
    }

    private void validateScheduleBounds(LocalDate nextRunDate, LocalDate endDate) {
        if (endDate != null && nextRunDate.isAfter(endDate)) {
            throw new BadRequestException("Next run date cannot be after end date");
        }
    }

    private void validateDebitCap(BigDecimal amount, BigDecimal maxDebitCap) {
        if (maxDebitCap != null && amount.compareTo(maxDebitCap) > 0) {
            throw new BadRequestException("Amount cannot exceed max debit cap");
        }
    }

    private boolean isCompletedByPolicy(RecurringPayment recurringPayment) {
        LocalDate endDate = recurringPayment.getEndDate();
        if (endDate != null && recurringPayment.getNextRunDate().isAfter(endDate)) {
            return true;
        }
        BigDecimal maxDebitCap = recurringPayment.getMaxDebitCap();
        return maxDebitCap != null && currentTotalDebited(recurringPayment).compareTo(maxDebitCap) >= 0;
    }

    private BigDecimal currentTotalDebited(RecurringPayment recurringPayment) {
        BigDecimal totalDebited = recurringPayment.getTotalDebited();
        return totalDebited == null ? BigDecimal.ZERO : totalDebited;
    }

    private LocalDate nextDate(String frequency, LocalDate currentDate) {
        LocalDate baseDate = currentDate == null ? LocalDate.now() : currentDate;
        if ("WEEKLY".equalsIgnoreCase(frequency)) {
            return baseDate.plusWeeks(1);
        }
        return baseDate.plusMonths(1);
    }

    private RecurringPaymentResponse toResponse(RecurringPayment recurringPayment) {
        RecurringPaymentResponse response = new RecurringPaymentResponse();
        response.setId(recurringPayment.getId());
        response.setUserId(recurringPayment.getUserId());
        response.setAccountId(recurringPayment.getAccountId());
        response.setBillerName(recurringPayment.getBillerName());
        response.setCategory(recurringPayment.getCategory());
        response.setAmount(recurringPayment.getAmount());
        response.setFrequency(recurringPayment.getFrequency());
        response.setStatus(recurringPayment.getStatus());
        response.setNextRunDate(recurringPayment.getNextRunDate());
        response.setEndDate(recurringPayment.getEndDate());
        response.setMaxDebitCap(recurringPayment.getMaxDebitCap());
        response.setTotalDebited(currentTotalDebited(recurringPayment));
        response.setLastRunAt(recurringPayment.getLastRunAt());
        response.setTotalExecutions(recurringPayment.getTotalExecutions());
        response.setCreatedAt(recurringPayment.getCreatedAt());
        return response;
    }
}
