package com.smartledger.service;

import com.smartledger.api.CreateRecurringPaymentRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.api.RecurringPaymentProcessResponse;
import com.smartledger.api.RecurringPaymentResponse;
import com.smartledger.api.RecurringPaymentStatusUpdateRequest;

public interface RecurringPaymentService {
    RecurringPaymentResponse createRecurringPayment(CreateRecurringPaymentRequest request);

    PageResponse<RecurringPaymentResponse> getRecurringPaymentsByUser(Long userId, int page, int size);

    RecurringPaymentResponse updateRecurringPaymentStatus(Long recurringPaymentId, RecurringPaymentStatusUpdateRequest request);

    RecurringPaymentResponse executeRecurringPayment(Long recurringPaymentId, Long userId);

    RecurringPaymentResponse skipNextRecurringPayment(Long recurringPaymentId, Long userId);

    RecurringPaymentProcessResponse processDueRecurringPaymentsForUser(Long userId);

    RecurringPaymentProcessResponse processDueRecurringPayments();
}
