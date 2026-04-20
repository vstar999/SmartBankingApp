package com.smartledger.controller;

import com.smartledger.api.CreditScoreResponse;
import com.smartledger.api.LoanEligibilityResponse;
import com.smartledger.api.LoanApplyRequest;
import com.smartledger.api.LoanOfferResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.service.LoanOfferService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/loans")
public class LoanOfferController {

    private final LoanOfferService loanOfferService;

    public LoanOfferController(LoanOfferService loanOfferService) {
        this.loanOfferService = loanOfferService;
    }

    @GetMapping("/offers/{userId}")
    public ResponseEntity<PageResponse<LoanOfferResponse>> offers(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(loanOfferService.getOffersByUser(userId, page, size));
    }

    @PostMapping("/offers/{offerId}/apply")
    public ResponseEntity<LoanOfferResponse> apply(
            @PathVariable Long offerId,
            @Valid @RequestBody LoanApplyRequest request
    ) {
        return ResponseEntity.ok(loanOfferService.applyOffer(offerId, request.getUserId()));
    }

    @GetMapping("/credit-score/{userId}")
    public ResponseEntity<CreditScoreResponse> creditScore(@PathVariable Long userId) {
        return ResponseEntity.ok(loanOfferService.getCreditScore(userId));
    }

    @GetMapping("/eligibility/{userId}")
    public ResponseEntity<LoanEligibilityResponse> checkEligibility(
            @PathVariable Long userId,
            @RequestParam BigDecimal requestedAmount
    ) {
        return ResponseEntity.ok(loanOfferService.checkEligibility(userId, requestedAmount));
    }
}
