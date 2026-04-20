package com.smartledger.api;

public interface IdempotencyAwareResponse {
    void setIdempotentReplay(boolean idempotentReplay);
}
