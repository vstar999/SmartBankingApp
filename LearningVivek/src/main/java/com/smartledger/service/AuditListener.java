package com.smartledger.service;

import com.smartledger.domain.AuditLog;
import com.smartledger.repository.AuditLogRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class AuditListener {

    private final AuditLogRepository auditLogRepository;

    public AuditListener(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Async
    @EventListener
    public void onTransactionEvent(TransactionEvent event) {
        AuditLog auditLog = new AuditLog();
        auditLog.setTransactionId(event.getTransactionId());
        auditLog.setMessage(event.getMessage());
        auditLog.setCreatedAt(LocalDateTime.now());
        auditLogRepository.save(auditLog);
    }
}
