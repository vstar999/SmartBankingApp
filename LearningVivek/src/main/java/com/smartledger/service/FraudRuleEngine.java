package com.smartledger.service;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class FraudRuleEngine {

    private final List<FraudRule> fraudRules;

    public FraudRuleEngine(List<FraudRule> fraudRules) {
        this.fraudRules = fraudRules;
    }

    public List<FraudRuleResult> evaluateAll(FraudRuleContext context) {
        List<FraudRuleResult> results = new ArrayList<>();
        for (FraudRule fraudRule : fraudRules) {
            FraudRuleResult result = fraudRule.evaluate(context);
            if (result.isFlagged()) {
                results.add(result);
            }
        }
        return results;
    }
}
