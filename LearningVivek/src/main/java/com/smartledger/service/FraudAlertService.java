package com.smartledger.service;

import com.smartledger.api.FraudAlertResponse;
import com.smartledger.api.PageResponse;

public interface FraudAlertService {
    PageResponse<FraudAlertResponse> getFraudAlerts(Long accountId, int page, int size);
}
