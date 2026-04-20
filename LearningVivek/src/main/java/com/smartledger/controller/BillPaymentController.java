package com.smartledger.controller;

import com.smartledger.api.BillPaymentRequest;
import com.smartledger.api.BillPaymentResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.service.BillPaymentService;
import com.smartledger.service.IdempotencyService;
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
@RequestMapping("/api/payments")
public class BillPaymentController {

    private final BillPaymentService billPaymentService;
    private final IdempotencyService idempotencyService;

    public BillPaymentController(BillPaymentService billPaymentService, IdempotencyService idempotencyService) {
        this.billPaymentService = billPaymentService;
        this.idempotencyService = idempotencyService;
    }

    @PostMapping("/pay")
    public ResponseEntity<BillPaymentResponse> pay(
            @Valid @RequestBody BillPaymentRequest request,
            @RequestHeader(value = IdempotencyService.IDEMPOTENCY_HEADER, required = false) String idempotencyKey
    ) {
        return ResponseEntity.ok(
                idempotencyService.execute(
                        "payments.pay-bill",
                        idempotencyKey,
                        request,
                        BillPaymentResponse.class,
                        () -> billPaymentService.payBill(request)
                )
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<BillPaymentResponse>> byUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(billPaymentService.getPaymentsByUser(userId, page, size));
    }
}
