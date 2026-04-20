package com.smartledger.service;

public class FraudRuleResult {
    private final boolean flagged;
    private final String ruleName;

    public FraudRuleResult(boolean flagged, String ruleName) {
        this.flagged = flagged;
        this.ruleName = ruleName;
    }

    public boolean isFlagged() {
        return flagged;
    }

    public String getRuleName() {
        return ruleName;
    }
}
