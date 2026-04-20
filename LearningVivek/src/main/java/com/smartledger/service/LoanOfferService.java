package com.smartledger.service;

import com.smartledger.api.CreditScoreResponse;
import com.smartledger.api.LoanEligibilityResponse;
import com.smartledger.api.LoanOfferResponse;
import com.smartledger.api.PageResponse;

import java.math.BigDecimal;

public interface LoanOfferService {
    PageResponse<LoanOfferResponse> getOffersByUser(Long userId, int page, int size);

    LoanOfferResponse applyOffer(Long offerId, Long userId);

    CreditScoreResponse getCreditScore(Long userId);

    LoanEligibilityResponse checkEligibility(Long userId, BigDecimal requestedAmount);
}
