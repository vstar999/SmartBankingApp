package com.smartledger.api;

import jakarta.validation.constraints.NotBlank;

public class LogoutRequest {

    @NotBlank
    private String token;

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
