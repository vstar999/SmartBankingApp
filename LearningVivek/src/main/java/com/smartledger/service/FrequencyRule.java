package com.smartledger.service;

import org.springframework.stereotype.Component;

@Component
public class FrequencyRule implements FraudRule {
    @Override
    public FraudRuleResult evaluate(FraudRuleContext context) {
        boolean flagged = context.getRecentTransactionCount() > 5;
        return new FraudRuleResult(flagged, "FrequencyRule");
    }
}
