package com.smartledger.controller;

import com.smartledger.api.BeneficiaryResponse;
import com.smartledger.api.CreateBeneficiaryRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.service.BeneficiaryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/beneficiaries")
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;

    public BeneficiaryController(BeneficiaryService beneficiaryService) {
        this.beneficiaryService = beneficiaryService;
    }

    @PostMapping
    public ResponseEntity<BeneficiaryResponse> create(@Valid @RequestBody CreateBeneficiaryRequest request) {
        return ResponseEntity.ok(beneficiaryService.createBeneficiary(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<BeneficiaryResponse>> byUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(beneficiaryService.getBeneficiariesByUser(userId, page, size));
    }

    @DeleteMapping("/{beneficiaryId}")
    public ResponseEntity<Void> delete(@PathVariable Long beneficiaryId, @RequestParam Long userId) {
        beneficiaryService.deleteBeneficiary(beneficiaryId, userId);
        return ResponseEntity.noContent().build();
    }
}
