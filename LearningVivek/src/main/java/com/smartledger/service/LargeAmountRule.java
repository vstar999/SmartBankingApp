package com.smartledger.service;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class LargeAmountRule implements FraudRule {
    @Override
    public FraudRuleResult evaluate(FraudRuleContext context) {
        boolean flagged = context.getTransaction().getAmount().compareTo(new BigDecimal("50000")) > 0;
        return new FraudRuleResult(flagged, "LargeAmountRule");
    }
}
