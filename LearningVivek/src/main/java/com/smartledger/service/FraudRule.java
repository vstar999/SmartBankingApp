package com.smartledger.service;

public interface FraudRule {
    FraudRuleResult evaluate(FraudRuleContext context);
}
