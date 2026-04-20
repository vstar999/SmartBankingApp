package com.smartledger.controller;

import com.smartledger.api.GoalContributionRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.api.SavingsGoalRequest;
import com.smartledger.api.SavingsGoalResponse;
import com.smartledger.service.IdempotencyService;
import com.smartledger.service.SavingsGoalService;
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

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/goals")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;
    private final IdempotencyService idempotencyService;

    public SavingsGoalController(SavingsGoalService savingsGoalService, IdempotencyService idempotencyService) {
        this.savingsGoalService = savingsGoalService;
        this.idempotencyService = idempotencyService;
    }

    @PostMapping
    public ResponseEntity<SavingsGoalResponse> create(@Valid @RequestBody SavingsGoalRequest request) {
        return ResponseEntity.ok(savingsGoalService.createGoal(request));
    }

    @PostMapping("/{goalId}/contribute")
    public ResponseEntity<SavingsGoalResponse> contribute(
            @PathVariable Long goalId,
            @Valid @RequestBody GoalContributionRequest request,
            @RequestHeader(value = IdempotencyService.IDEMPOTENCY_HEADER, required = false) String idempotencyKey
    ) {
        return ResponseEntity.ok(
                idempotencyService.execute(
                        "goals.contribute",
                        idempotencyKey,
                        Map.of("goalId", goalId, "request", request),
                        SavingsGoalResponse.class,
                        () -> savingsGoalService.contribute(goalId, request.getUserId(), request.getAccountId(), request.getAmount())
                )
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<SavingsGoalResponse>> byUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(savingsGoalService.getGoalsByUser(userId, page, size));
    }
}
