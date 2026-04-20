package com.smartledger.service;

import com.smartledger.api.TransactionResponse;
import com.smartledger.domain.Transaction;

public interface FraudDetectionService {
    TransactionResponse enrich(Transaction transaction);
}
