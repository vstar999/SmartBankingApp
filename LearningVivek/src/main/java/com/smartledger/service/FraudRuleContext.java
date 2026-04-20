package com.smartledger.service;

import com.smartledger.domain.Transaction;

public class FraudRuleContext {
    private final Transaction transaction;
    private final long recentTransactionCount;

    public FraudRuleContext(Transaction transaction, long recentTransactionCount) {
        this.transaction = transaction;
        this.recentTransactionCount = recentTransactionCount;
    }

    public Transaction getTransaction() {
        return transaction;
    }

    public long getRecentTransactionCount() {
        return recentTransactionCount;
    }
}
