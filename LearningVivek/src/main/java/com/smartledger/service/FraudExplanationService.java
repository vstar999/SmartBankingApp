package com.smartledger.service;

import java.math.BigDecimal;
import java.util.List;

public interface FraudExplanationService {
    String generateExplanation(Long accountId, BigDecimal amount, List<String> ruleNames);
}
