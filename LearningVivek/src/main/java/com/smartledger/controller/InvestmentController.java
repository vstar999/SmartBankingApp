package com.smartledger.controller;

import com.smartledger.api.BuyInvestmentRequest;
import com.smartledger.api.InvestmentResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.service.IdempotencyService;
import com.smartledger.service.InvestmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/investments")
public class InvestmentController {

    private final InvestmentService investmentService;
    private final IdempotencyService idempotencyService;

    public InvestmentController(InvestmentService investmentService, IdempotencyService idempotencyService) {
        this.investmentService = investmentService;
        this.idempotencyService = idempotencyService;
    }

    @PostMapping("/buy")
    public ResponseEntity<InvestmentResponse> buy(
            @Valid @RequestBody BuyInvestmentRequest request,
            @RequestHeader(value = IdempotencyService.IDEMPOTENCY_HEADER, required = false) String idempotencyKey
    ) {
        return ResponseEntity.ok(
                idempotencyService.execute(
                        "investments.buy",
                        idempotencyKey,
                        request,
                        InvestmentResponse.class,
                        () -> investmentService.buyInvestment(request)
                )
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<InvestmentResponse>> byUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(investmentService.getInvestmentsByUser(userId, page, size));
    }
}
