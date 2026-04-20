package com.smartledger.api;

import jakarta.validation.constraints.NotNull;

public class LoanApplyRequest {

    @NotNull
    private Long userId;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
