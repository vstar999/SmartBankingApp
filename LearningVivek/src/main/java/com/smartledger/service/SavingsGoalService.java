package com.smartledger.service;

import com.smartledger.api.PageResponse;
import com.smartledger.api.SavingsGoalRequest;
import com.smartledger.api.SavingsGoalResponse;

import java.math.BigDecimal;

public interface SavingsGoalService {
    SavingsGoalResponse createGoal(SavingsGoalRequest request);

    SavingsGoalResponse contribute(Long goalId, Long userId, Long accountId, BigDecimal amount);

    PageResponse<SavingsGoalResponse> getGoalsByUser(Long userId, int page, int size);
}
