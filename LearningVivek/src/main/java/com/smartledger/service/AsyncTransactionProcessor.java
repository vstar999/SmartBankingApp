package com.smartledger.service;

import org.springframework.stereotype.Component;

import java.util.LinkedList;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;

@Component
public class AsyncTransactionProcessor {

    private final ExecutorService executorService;
    private final LinkedList<String> transactionQueue = new LinkedList<>();

    public AsyncTransactionProcessor(ExecutorService executorService) {
        this.executorService = executorService;
    }

    public <T> T process(Callable<T> callableTask) {
        String queueId = UUID.randomUUID().toString();
        synchronized (transactionQueue) {
            transactionQueue.add(queueId);
        }

        Future<T> future = executorService.submit(() -> {
            try {
                return callableTask.call();
            } finally {
                synchronized (transactionQueue) {
                    transactionQueue.remove(queueId);
                }
            }
        });

        try {
            return future.get();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Transaction processing interrupted");
        } catch (ExecutionException ex) {
            if (ex.getCause() instanceof RuntimeException runtimeException) {
                throw runtimeException;
            }
            throw new RuntimeException(ex.getCause() == null ? "Transaction processing failed" : ex.getCause().getMessage());
        }
    }
}
