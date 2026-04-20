package com.smartledger.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartledger.domain.IdempotencyRecord;
import com.smartledger.exception.BadRequestException;
import com.smartledger.repository.IdempotencyRecordRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

@Service
public class IdempotencyService {

    public static final String IDEMPOTENCY_HEADER = "X-Idempotency-Key";

    private final IdempotencyRecordRepository idempotencyRecordRepository;
    private final ObjectMapper objectMapper;
    private final ConcurrentHashMap<String, ReentrantLock> keyLocks = new ConcurrentHashMap<>();

    public IdempotencyService(IdempotencyRecordRepository idempotencyRecordRepository, ObjectMapper objectMapper) {
        this.idempotencyRecordRepository = idempotencyRecordRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public <T> T execute(
            String operation,
            String idempotencyKey,
            Object requestPayload,
            Class<T> responseType,
            Supplier<T> action
    ) {
        if (idempotencyKey == null || idempotencyKey.isBlank()) {
            T freshResponse = action.get();
            markReplayFlag(freshResponse, false);
            return freshResponse;
        }

        String normalizedKey = idempotencyKey.trim();
        String requestHash = hashPayload(requestPayload);
        String lockKey = operation + ":" + normalizedKey;
        ReentrantLock lock = keyLocks.computeIfAbsent(lockKey, ignored -> new ReentrantLock());
        lock.lock();
        try {
            Optional<IdempotencyRecord> existing = idempotencyRecordRepository
                    .findByOperationAndIdempotencyKey(operation, normalizedKey);
            if (existing.isPresent()) {
                return replayExisting(existing.get(), requestHash, responseType);
            }

            T freshResponse = action.get();
            markReplayFlag(freshResponse, false);
            saveRecord(operation, normalizedKey, requestHash, freshResponse);
            return freshResponse;
        } finally {
            lock.unlock();
            if (!lock.hasQueuedThreads()) {
                keyLocks.remove(lockKey, lock);
            }
        }
    }

    private <T> T replayExisting(IdempotencyRecord existing, String requestHash, Class<T> responseType) {
        if (!Objects.equals(existing.getRequestHash(), requestHash)) {
            throw new BadRequestException("Idempotency key has already been used with a different request payload");
        }
        if ("null".equals(existing.getResponseBody())) {
            return null;
        }
        try {
            T replayedResponse = objectMapper.readValue(existing.getResponseBody(), responseType);
            markReplayFlag(replayedResponse, true);
            return replayedResponse;
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to deserialize idempotent response payload", exception);
        }
    }

    private <T> void saveRecord(String operation, String key, String requestHash, T freshResponse) {
        IdempotencyRecord record = new IdempotencyRecord();
        record.setOperation(operation);
        record.setIdempotencyKey(key);
        record.setRequestHash(requestHash);
        record.setResponseBody(serialize(freshResponse));
        record.setCreatedAt(LocalDateTime.now());
        try {
            idempotencyRecordRepository.save(record);
        } catch (DataIntegrityViolationException exception) {
            throw new IllegalStateException("Idempotency record could not be saved", exception);
        }
    }

    private String hashPayload(Object payload) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(serialize(payload).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(bytes);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", exception);
        }
    }

    private String serialize(Object payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to serialize payload for idempotency", exception);
        }
    }

    private void markReplayFlag(Object payload, boolean replayed) {
        if (payload instanceof com.smartledger.api.IdempotencyAwareResponse awareResponse) {
            awareResponse.setIdempotentReplay(replayed);
        }
    }
}
