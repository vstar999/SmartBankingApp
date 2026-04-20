package com.smartledger.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class RecurringPaymentScheduler {

    private final RecurringPaymentService recurringPaymentService;

    public RecurringPaymentScheduler(RecurringPaymentService recurringPaymentService) {
        this.recurringPaymentService = recurringPaymentService;
    }

    @Scheduled(fixedDelayString = "${app.recurring.fixed-delay-ms:60000}")
    public void processDueRecurringPayments() {
        recurringPaymentService.processDueRecurringPayments();
    }
}
