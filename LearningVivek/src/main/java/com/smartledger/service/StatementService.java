package com.smartledger.service;

import com.smartledger.api.PageResponse;
import com.smartledger.api.StatementResponse;

import java.time.LocalDate;

public interface StatementService {
    PageResponse<StatementResponse> getStatement(Long accountId, int page, int size, LocalDate from, LocalDate to);

    PageResponse<StatementResponse> getStatementByUser(Long userId, int page, int size, LocalDate from, LocalDate to);
}
