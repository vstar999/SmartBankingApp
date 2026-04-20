package com.smartledger.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class NotificationListener {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationListener.class);

    @EventListener
    public void onTransactionEvent(TransactionEvent event) {
        LOGGER.info("Notification | Transaction {} | {}", event.getTransactionId(), event.getMessage());
    }
}
