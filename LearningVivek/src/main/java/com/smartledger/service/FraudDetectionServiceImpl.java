package com.smartledger.service;

import com.smartledger.api.TransactionResponse;
import com.smartledger.domain.FraudAlert;
import com.smartledger.domain.Transaction;
import com.smartledger.repository.FraudAlertRepository;
import com.smartledger.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class FraudDetectionServiceImpl implements FraudDetectionService {

    private final FraudRuleEngine fraudRuleEngine;
    private final FraudAlertRepository fraudAlertRepository;
    private final TransactionRepository transactionRepository;
    private final FraudExplanationService fraudExplanationService;

    public FraudDetectionServiceImpl(
            FraudRuleEngine fraudRuleEngine,
            FraudAlertRepository fraudAlertRepository,
            TransactionRepository transactionRepository,
            FraudExplanationService fraudExplanationService
    ) {
        this.fraudRuleEngine = fraudRuleEngine;
        this.fraudAlertRepository = fraudAlertRepository;
        this.transactionRepository = transactionRepository;
        this.fraudExplanationService = fraudExplanationService;
    }

    @Override
    public TransactionResponse enrich(Transaction transaction) {
        long recentCount = transactionRepository.countByAccountIdAndCreatedAtAfter(
                transaction.getAccountId(),
                LocalDateTime.now().minusMinutes(10)
        );
        FraudRuleContext context = new FraudRuleContext(transaction, recentCount);
        List<FraudRuleResult> flaggedResults = fraudRuleEngine.evaluateAll(context);

        TransactionResponse response = new TransactionResponse();
        response.setTransactionId(transaction.getId());
        response.setType(transaction.getType());
        response.setStatus(transaction.getStatus());
        response.setAmount(transaction.getAmount());
        response.setCreatedAt(transaction.getCreatedAt());

        if (flaggedResults.isEmpty()) {
            response.setFraudFlagged(false);
            return response;
        }

        response.setFraudFlagged(true);
        List<String> ruleNames = new ArrayList<>();
        for (FraudRuleResult result : flaggedResults) {
            ruleNames.add(result.getRuleName());
        }
        String explanation = fraudExplanationService.generateExplanation(
                transaction.getAccountId(),
                transaction.getAmount(),
                ruleNames
        );

        for (FraudRuleResult result : flaggedResults) {
            FraudAlert alert = new FraudAlert();
            alert.setTransactionId(transaction.getId());
            alert.setAccountId(transaction.getAccountId());
            alert.setRuleName(result.getRuleName());
            alert.setExplanation(explanation);
            alert.setCreatedAt(LocalDateTime.now());
            fraudAlertRepository.save(alert);
            response.getFraudExplanations().add(result.getRuleName() + ": " + explanation);
        }
        return response;
    }
}
