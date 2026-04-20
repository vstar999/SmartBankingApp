package com.smartledger.service;

import com.smartledger.api.PageResponse;
import com.smartledger.api.StatementResponse;
import com.smartledger.domain.Transaction;
import com.smartledger.repository.TransactionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class StatementServiceImpl implements StatementService {

    private final TransactionRepository transactionRepository;

    public StatementServiceImpl(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Override
    public PageResponse<StatementResponse> getStatement(Long accountId, int page, int size, LocalDate from, LocalDate to) {
        Page<Transaction> transactions = loadStatementPageByAccount(accountId, page, size, from, to);
        return toPageResponse(transactions, page, size);
    }

    @Override
    public PageResponse<StatementResponse> getStatementByUser(Long userId, int page, int size, LocalDate from, LocalDate to) {
        Page<Transaction> transactions = loadStatementPageByUser(userId, page, size, from, to);
        return toPageResponse(transactions, page, size);
    }

    private Page<Transaction> loadStatementPageByAccount(Long accountId, int page, int size, LocalDate from, LocalDate to) {
        LocalDateTime fromDateTime = from == null ? LocalDate.now().minusMonths(1).atStartOfDay() : from.atStartOfDay();
        LocalDateTime toDateTime = to == null ? LocalDate.now().plusDays(1).atStartOfDay() : to.plusDays(1).atStartOfDay();
        return transactionRepository.findByAccountIdAndCreatedAtBetweenOrderByCreatedAtDescIdDesc(
                accountId,
                fromDateTime,
                toDateTime,
                PageRequest.of(page, size)
        );
    }

    private Page<Transaction> loadStatementPageByUser(Long userId, int page, int size, LocalDate from, LocalDate to) {
        LocalDateTime fromDateTime = from == null ? LocalDate.now().minusMonths(1).atStartOfDay() : from.atStartOfDay();
        LocalDateTime toDateTime = to == null ? LocalDate.now().plusDays(1).atStartOfDay() : to.plusDays(1).atStartOfDay();
        return transactionRepository.findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(
                userId,
                fromDateTime,
                toDateTime,
                PageRequest.of(page, size)
        );
    }

    private PageResponse<StatementResponse> toPageResponse(Page<Transaction> transactions, int page, int size) {
        PageResponse<StatementResponse> response = new PageResponse<>();
        response.setContent(transactions.map(this::toStatement).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(transactions.getTotalElements());
        response.setTotalPages(transactions.getTotalPages());
        return response;
    }

    private StatementResponse toStatement(Transaction transaction) {
        StatementResponse response = new StatementResponse();
        response.setTransactionId(transaction.getId());
        response.setAccountId(transaction.getAccountId());
        response.setSourceAccountId(transaction.getSourceAccountId());
        response.setDestinationAccountId(transaction.getDestinationAccountId());
        response.setAmount(transaction.getAmount());
        response.setType(transaction.getType());
        response.setStatus(transaction.getStatus());
        response.setCreatedAt(transaction.getCreatedAt());
        return response;
    }
}
