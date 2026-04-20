package com.smartledger.api;

import jakarta.validation.constraints.NotNull;

public class CreateCardRequest {

    @NotNull
    private Long userId;

    @NotNull
    private Long accountId;

    @NotNull
    private String cardType;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }

    public String getCardType() {
        return cardType;
    }

    public void setCardType(String cardType) {
        this.cardType = cardType;
    }
}
