package com.smartledger.service;

import com.smartledger.api.BillPaymentRequest;
import com.smartledger.api.BillPaymentResponse;
import com.smartledger.api.PageResponse;

public interface BillPaymentService {
    BillPaymentResponse payBill(BillPaymentRequest request);

    PageResponse<BillPaymentResponse> getPaymentsByUser(Long userId, int page, int size);
}
