package com.smartledger.service;

import com.smartledger.api.FraudAlertResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.FraudAlert;
import com.smartledger.repository.FraudAlertRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
public class FraudAlertServiceImpl implements FraudAlertService {

    private final FraudAlertRepository fraudAlertRepository;

    public FraudAlertServiceImpl(FraudAlertRepository fraudAlertRepository) {
        this.fraudAlertRepository = fraudAlertRepository;
    }

    @Override
    public PageResponse<FraudAlertResponse> getFraudAlerts(Long accountId, int page, int size) {
        Page<FraudAlert> alertPage = fraudAlertRepository.findByAccountId(accountId, PageRequest.of(page, size));
        PageResponse<FraudAlertResponse> response = new PageResponse<>();
        response.setContent(alertPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(alertPage.getTotalElements());
        response.setTotalPages(alertPage.getTotalPages());
        return response;
    }

    private FraudAlertResponse toResponse(FraudAlert alert) {
        FraudAlertResponse response = new FraudAlertResponse();
        response.setId(alert.getId());
        response.setTransactionId(alert.getTransactionId());
        response.setAccountId(alert.getAccountId());
        response.setRuleName(alert.getRuleName());
        response.setExplanation(alert.getExplanation());
        response.setCreatedAt(alert.getCreatedAt());
        return response;
    }
}
