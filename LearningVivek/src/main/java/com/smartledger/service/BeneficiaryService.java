package com.smartledger.service;

import com.smartledger.api.BeneficiaryResponse;
import com.smartledger.api.CreateBeneficiaryRequest;
import com.smartledger.api.PageResponse;

public interface BeneficiaryService {
    BeneficiaryResponse createBeneficiary(CreateBeneficiaryRequest request);

    PageResponse<BeneficiaryResponse> getBeneficiariesByUser(Long userId, int page, int size);

    void deleteBeneficiary(Long beneficiaryId, Long userId);
}
