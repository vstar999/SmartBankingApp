package com.smartledger.service;

import org.springframework.stereotype.Component;

@Component
public class OddHourRule implements FraudRule {
    @Override
    public FraudRuleResult evaluate(FraudRuleContext context) {
        int hour = context.getTransaction().getCreatedAt().getHour();
        boolean flagged = hour >= 1 && hour < 4;
        return new FraudRuleResult(flagged, "OddHourRule");
    }
}
