package com.smartledger.controller;

import com.smartledger.api.DepositWithdrawRequest;
import com.smartledger.api.BeneficiaryTransferRequest;
import com.smartledger.api.TransactionResponse;
import com.smartledger.api.TransferRequest;
import com.smartledger.service.IdempotencyService;
import com.smartledger.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final IdempotencyService idempotencyService;

    public TransactionController(TransactionService transactionService, IdempotencyService idempotencyService) {
        this.transactionService = transactionService;
        this.idempotencyService = idempotencyService;
    }

    @PostMapping("/transfer")
    public ResponseEntity<TransactionResponse> transfer(
            @Valid @RequestBody TransferRequest request,
            @RequestHeader(value = IdempotencyService.IDEMPOTENCY_HEADER, required = false) String idempotencyKey
    ) {
        return ResponseEntity.ok(
                idempotencyService.execute(
                        "transactions.transfer",
                        idempotencyKey,
                        request,
                        TransactionResponse.class,
                        () -> transactionService.transfer(request)
                )
        );
    }

    @PostMapping("/transfer/beneficiary")
    public ResponseEntity<TransactionResponse> transferToBeneficiary(
            @Valid @RequestBody BeneficiaryTransferRequest request,
            @RequestHeader(value = IdempotencyService.IDEMPOTENCY_HEADER, required = false) String idempotencyKey
    ) {
        return ResponseEntity.ok(
                idempotencyService.execute(
                        "transactions.transfer.beneficiary",
                        idempotencyKey,
                        request,
                        TransactionResponse.class,
                        () -> transactionService.transferToBeneficiary(request)
                )
        );
    }

    @PostMapping("/deposit")
    public ResponseEntity<TransactionResponse> deposit(@Valid @RequestBody DepositWithdrawRequest request) {
        return ResponseEntity.ok(transactionService.deposit(request));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(@Valid @RequestBody DepositWithdrawRequest request) {
        return ResponseEntity.ok(transactionService.withdraw(request));
    }
}
