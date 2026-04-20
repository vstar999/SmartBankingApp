package com.smartledger.service;

import com.smartledger.api.AuthResponse;
import com.smartledger.api.LoginRequest;
import com.smartledger.api.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    void logout(String token);
}
