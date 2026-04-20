package com.smartledger.service;

public class TransactionEvent {
    private final Long transactionId;
    private final String message;

    public TransactionEvent(Long transactionId, String message) {
        this.transactionId = transactionId;
        this.message = message;
    }

    public Long getTransactionId() {
        return transactionId;
    }

    public String getMessage() {
        return message;
    }
}
