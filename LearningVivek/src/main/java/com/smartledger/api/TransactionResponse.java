package com.smartledger.api;

import com.smartledger.domain.TransactionStatus;
import com.smartledger.domain.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class TransactionResponse implements IdempotencyAwareResponse {
    private Long transactionId;
    private TransactionType type;
    private TransactionStatus status;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    private boolean fraudFlagged;
    private boolean idempotentReplay;
    private String sourceAccountNumber;
    private String sourceSortCode;
    private String destinationAccountNumber;
    private String destinationSortCode;
    private List<String> fraudExplanations = new ArrayList<>();

    public Long getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(Long transactionId) {
        this.transactionId = transactionId;
    }

    public TransactionType getType() {
        return type;
    }

    public void setType(TransactionType type) {
        this.type = type;
    }

    public TransactionStatus getStatus() {
        return status;
    }

    public void setStatus(TransactionStatus status) {
        this.status = status;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public boolean isFraudFlagged() {
        return fraudFlagged;
    }

    public void setFraudFlagged(boolean fraudFlagged) {
        this.fraudFlagged = fraudFlagged;
    }

    public List<String> getFraudExplanations() {
        return fraudExplanations;
    }

    public void setFraudExplanations(List<String> fraudExplanations) {
        this.fraudExplanations = fraudExplanations;
    }

    public boolean isIdempotentReplay() {
        return idempotentReplay;
    }

    @Override
    public void setIdempotentReplay(boolean idempotentReplay) {
        this.idempotentReplay = idempotentReplay;
    }

    public String getSourceAccountNumber() {
        return sourceAccountNumber;
    }

    public void setSourceAccountNumber(String sourceAccountNumber) {
        this.sourceAccountNumber = sourceAccountNumber;
    }

    public String getSourceSortCode() {
        return sourceSortCode;
    }

    public void setSourceSortCode(String sourceSortCode) {
        this.sourceSortCode = sourceSortCode;
    }

    public String getDestinationAccountNumber() {
        return destinationAccountNumber;
    }

    public void setDestinationAccountNumber(String destinationAccountNumber) {
        this.destinationAccountNumber = destinationAccountNumber;
    }

    public String getDestinationSortCode() {
        return destinationSortCode;
    }

    public void setDestinationSortCode(String destinationSortCode) {
        this.destinationSortCode = destinationSortCode;
    }
}
