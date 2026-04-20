package com.smartledger.controller;

import com.smartledger.api.CardSpendRequest;
import com.smartledger.api.CardStatusUpdateRequest;
import com.smartledger.api.CardAuditTrailResponse;
import com.smartledger.api.CardResponse;
import com.smartledger.api.CardTransactionResponse;
import com.smartledger.api.CreateCardRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.service.CardService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/cards")
public class CardController {

    private final CardService cardService;

    public CardController(CardService cardService) {
        this.cardService = cardService;
    }

    @PostMapping("/virtual")
    public ResponseEntity<CardResponse> createVirtual(@Valid @RequestBody CreateCardRequest request) {
        return ResponseEntity.ok(cardService.createVirtualCard(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<CardResponse>> byUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(cardService.getCardsByUser(userId, page, size));
    }

    @PostMapping("/{cardId}/status")
    public ResponseEntity<CardResponse> updateStatus(
            @PathVariable Long cardId,
            @Valid @RequestBody CardStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(cardService.updateCardStatus(cardId, request));
    }

    @PostMapping("/{cardId}/spend")
    public ResponseEntity<CardResponse> spend(
            @PathVariable Long cardId,
            @Valid @RequestBody CardSpendRequest request
    ) {
        return ResponseEntity.ok(cardService.spendFromCard(cardId, request));
    }

    @GetMapping("/{cardId}/transactions")
    public ResponseEntity<PageResponse<CardTransactionResponse>> cardTransactions(
            @PathVariable Long cardId,
            @RequestParam Long userId,
            @RequestParam(required = false) String merchant,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(cardService.getCardTransactions(cardId, userId, merchant, from, to, page, size));
    }

    @GetMapping("/{cardId}/audit-trail")
    public ResponseEntity<CardAuditTrailResponse> cardAuditTrail(
            @PathVariable Long cardId,
            @RequestParam Long userId
    ) {
        return ResponseEntity.ok(cardService.getCardAuditTrail(cardId, userId));
    }
}
