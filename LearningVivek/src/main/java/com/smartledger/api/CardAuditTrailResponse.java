package com.smartledger.api;

import java.time.LocalDateTime;
import java.util.List;

public class CardAuditTrailResponse {
    private Long cardId;
    private LocalDateTime lastStatusChangeAt;
    private LocalDateTime lastSpendAt;
    private List<String> recentMerchants;
    private List<CardTransactionResponse> recentSpends;

    public Long getCardId() {
        return cardId;
    }

    public void setCardId(Long cardId) {
        this.cardId = cardId;
    }

    public LocalDateTime getLastStatusChangeAt() {
        return lastStatusChangeAt;
    }

    public void setLastStatusChangeAt(LocalDateTime lastStatusChangeAt) {
        this.lastStatusChangeAt = lastStatusChangeAt;
    }

    public LocalDateTime getLastSpendAt() {
        return lastSpendAt;
    }

    public void setLastSpendAt(LocalDateTime lastSpendAt) {
        this.lastSpendAt = lastSpendAt;
    }

    public List<String> getRecentMerchants() {
        return recentMerchants;
    }

    public void setRecentMerchants(List<String> recentMerchants) {
        this.recentMerchants = recentMerchants;
    }

    public List<CardTransactionResponse> getRecentSpends() {
        return recentSpends;
    }

    public void setRecentSpends(List<CardTransactionResponse> recentSpends) {
        this.recentSpends = recentSpends;
    }
}
