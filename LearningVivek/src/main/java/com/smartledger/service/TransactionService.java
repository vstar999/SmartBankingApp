package com.smartledger.service;

import com.smartledger.api.DepositWithdrawRequest;
import com.smartledger.api.BeneficiaryTransferRequest;
import com.smartledger.api.TransactionResponse;
import com.smartledger.api.TransferRequest;

public interface TransactionService {
    TransactionResponse transfer(TransferRequest request);

    TransactionResponse transferToBeneficiary(BeneficiaryTransferRequest request);

    TransactionResponse deposit(DepositWithdrawRequest request);

    TransactionResponse withdraw(DepositWithdrawRequest request);
}
