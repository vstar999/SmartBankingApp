package com.smartledger.service;

public interface SessionRegistry {
    void register(String token, Long userId);

    void invalidate(String token);

    boolean isActive(String token);
}
