package com.smartledger.controller;

import com.smartledger.api.CreateRecurringPaymentRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.api.RecurringPaymentProcessResponse;
import com.smartledger.api.RecurringPaymentResponse;
import com.smartledger.api.RecurringPaymentStatusUpdateRequest;
import com.smartledger.service.RecurringPaymentService;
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

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/recurring-payments")
public class RecurringPaymentController {

    private final RecurringPaymentService recurringPaymentService;

    public RecurringPaymentController(RecurringPaymentService recurringPaymentService) {
        this.recurringPaymentService = recurringPaymentService;
    }

    @PostMapping
    public ResponseEntity<RecurringPaymentResponse> create(@Valid @RequestBody CreateRecurringPaymentRequest request) {
        return ResponseEntity.ok(recurringPaymentService.createRecurringPayment(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<RecurringPaymentResponse>> byUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(recurringPaymentService.getRecurringPaymentsByUser(userId, page, size));
    }

    @PostMapping("/{recurringPaymentId}/status")
    public ResponseEntity<RecurringPaymentResponse> updateStatus(
            @PathVariable Long recurringPaymentId,
            @Valid @RequestBody RecurringPaymentStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(recurringPaymentService.updateRecurringPaymentStatus(recurringPaymentId, request));
    }

    @PostMapping("/{recurringPaymentId}/execute")
    public ResponseEntity<RecurringPaymentResponse> execute(
            @PathVariable Long recurringPaymentId,
            @RequestParam Long userId
    ) {
        return ResponseEntity.ok(recurringPaymentService.executeRecurringPayment(recurringPaymentId, userId));
    }

    @PostMapping("/{recurringPaymentId}/skip-next")
    public ResponseEntity<RecurringPaymentResponse> skipNext(
            @PathVariable Long recurringPaymentId,
            @RequestParam Long userId
    ) {
        return ResponseEntity.ok(recurringPaymentService.skipNextRecurringPayment(recurringPaymentId, userId));
    }

    @PostMapping("/process-due")
    public ResponseEntity<RecurringPaymentProcessResponse> processDue(@RequestParam Long userId) {
        return ResponseEntity.ok(recurringPaymentService.processDueRecurringPaymentsForUser(userId));
    }
}
