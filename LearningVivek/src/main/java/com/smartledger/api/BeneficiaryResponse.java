package com.smartledger.api;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BeneficiaryResponse {
    private Long id;
    private Long userId;
    private String nickname;
    private Long destinationAccountId;
    private String destinationAccountNumber;
    private String destinationSortCode;
    private boolean external;
    private String bankName;
    private String sortCode;
    private String status;
    private LocalDateTime activatedAt;
    private BigDecimal dailyLimit;
    private BigDecimal totalTransferredToday;
    private LocalDate lastTransferDate;
    private LocalDateTime createdAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getNickname() {
        return nickname;
    }

    public void setNickname(String nickname) {
        this.nickname = nickname;
    }

    public Long getDestinationAccountId() {
        return destinationAccountId;
    }

    public void setDestinationAccountId(Long destinationAccountId) {
        this.destinationAccountId = destinationAccountId;
    }

    public String getDestinationAccountNumber() {
        return destinationAccountNumber;
    }

    public void setDestinationAccountNumber(String destinationAccountNumber) {
        this.destinationAccountNumber = destinationAccountNumber;
    }

    public String getDestinationSortCode() {
        return destinationSortCode;
    }

    public void setDestinationSortCode(String destinationSortCode) {
        this.destinationSortCode = destinationSortCode;
    }

    public boolean isExternal() {
        return external;
    }

    public void setExternal(boolean external) {
        this.external = external;
    }

    public String getBankName() {
        return bankName;
    }

    public void setBankName(String bankName) {
        this.bankName = bankName;
    }

    public String getSortCode() {
        return sortCode;
    }

    public void setSortCode(String sortCode) {
        this.sortCode = sortCode;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getActivatedAt() {
        return activatedAt;
    }

    public void setActivatedAt(LocalDateTime activatedAt) {
        this.activatedAt = activatedAt;
    }

    public BigDecimal getDailyLimit() {
        return dailyLimit;
    }

    public void setDailyLimit(BigDecimal dailyLimit) {
        this.dailyLimit = dailyLimit;
    }

    public BigDecimal getTotalTransferredToday() {
        return totalTransferredToday;
    }

    public void setTotalTransferredToday(BigDecimal totalTransferredToday) {
        this.totalTransferredToday = totalTransferredToday;
    }

    public LocalDate getLastTransferDate() {
        return lastTransferDate;
    }

    public void setLastTransferDate(LocalDate lastTransferDate) {
        this.lastTransferDate = lastTransferDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
