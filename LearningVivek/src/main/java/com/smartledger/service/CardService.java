package com.smartledger.service;

import com.smartledger.api.CardSpendRequest;
import com.smartledger.api.CardStatusUpdateRequest;
import com.smartledger.api.CardAuditTrailResponse;
import com.smartledger.api.CardResponse;
import com.smartledger.api.CardTransactionResponse;
import com.smartledger.api.CreateCardRequest;
import com.smartledger.api.PageResponse;

import java.time.LocalDate;

public interface CardService {
    CardResponse createVirtualCard(CreateCardRequest request);

    PageResponse<CardResponse> getCardsByUser(Long userId, int page, int size);

    CardResponse updateCardStatus(Long cardId, CardStatusUpdateRequest request);

    CardResponse spendFromCard(Long cardId, CardSpendRequest request);

    PageResponse<CardTransactionResponse> getCardTransactions(
            Long cardId,
            Long userId,
            String merchant,
            LocalDate from,
            LocalDate to,
            int page,
            int size
    );

    CardAuditTrailResponse getCardAuditTrail(Long cardId, Long userId);
}
