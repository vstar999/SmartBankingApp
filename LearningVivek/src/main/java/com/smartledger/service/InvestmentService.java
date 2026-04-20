package com.smartledger.service;

import com.smartledger.api.BuyInvestmentRequest;
import com.smartledger.api.InvestmentResponse;
import com.smartledger.api.PageResponse;

public interface InvestmentService {
    InvestmentResponse buyInvestment(BuyInvestmentRequest request);

    PageResponse<InvestmentResponse> getInvestmentsByUser(Long userId, int page, int size);
}
