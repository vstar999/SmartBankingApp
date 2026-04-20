package com.smartledger.service;

import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;

@Component
public class InMemorySessionRegistry implements SessionRegistry {

    private final ConcurrentHashMap<String, Long> sessions = new ConcurrentHashMap<>();

    @Override
    public void register(String token, Long userId) {
        sessions.put(token, userId);
    }

    @Override
    public void invalidate(String token) {
        sessions.remove(token);
    }

    @Override
    public boolean isActive(String token) {
        return sessions.containsKey(token);
    }
}
