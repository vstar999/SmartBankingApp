package com.smartledger.service;

import com.smartledger.api.AccountResponse;
import com.smartledger.api.CreateAccountRequest;
import com.smartledger.api.PageResponse;

public interface AccountService {
    AccountResponse createAccount(CreateAccountRequest request);

    AccountResponse getAccountById(Long accountId);

    PageResponse<AccountResponse> getAccountsByUser(Long userId, int page, int size);
}
