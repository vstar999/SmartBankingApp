package com.smartledger.service;

import com.smartledger.domain.Transaction;
import com.smartledger.domain.TransactionStatus;
import com.smartledger.domain.TransactionType;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class TransactionFactory {

    public Transaction createTransfer(Long sourceAccountId, Long destinationAccountId, BigDecimal amount) {
        Transaction transaction = base(TransactionType.TRANSFER, amount);
        transaction.setSourceAccountId(sourceAccountId);
        transaction.setDestinationAccountId(destinationAccountId);
        transaction.setAccountId(sourceAccountId);
        transaction.setDescription("Transfer from " + sourceAccountId + " to " + destinationAccountId);
        return transaction;
    }

    public Transaction createExternalTransfer(Long sourceAccountId, BigDecimal amount, String destinationAccountNumber) {
        Transaction transaction = base(TransactionType.TRANSFER, amount);
        transaction.setSourceAccountId(sourceAccountId);
        transaction.setDestinationAccountId(null);
        transaction.setAccountId(sourceAccountId);
        transaction.setDescription("External transfer from " + sourceAccountId + " to " + destinationAccountNumber);
        return transaction;
    }

    public Transaction createDeposit(Long accountId, BigDecimal amount) {
        Transaction transaction = base(TransactionType.DEPOSIT, amount);
        transaction.setAccountId(accountId);
        transaction.setDescription("Deposit to " + accountId);
        return transaction;
    }

    public Transaction createWithdraw(Long accountId, BigDecimal amount) {
        Transaction transaction = base(TransactionType.WITHDRAW, amount);
        transaction.setAccountId(accountId);
        transaction.setDescription("Withdraw from " + accountId);
        return transaction;
    }

    private Transaction base(TransactionType type, BigDecimal amount) {
        Transaction transaction = new Transaction();
        transaction.setType(type);
        transaction.setAmount(amount);
        transaction.setStatus(TransactionStatus.SUCCESS);
        transaction.setCreatedAt(LocalDateTime.now());
        return transaction;
    }
}
