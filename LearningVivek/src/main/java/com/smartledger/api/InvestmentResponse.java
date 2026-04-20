package com.smartledger.api;

import com.smartledger.domain.InvestmentInstrumentType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class InvestmentResponse implements IdempotencyAwareResponse {
    private Long id;
    private Long userId;
    private InvestmentInstrumentType instrumentType;
    private String instrumentName;
    private BigDecimal units;
    private BigDecimal investedAmount;
    private BigDecimal currentValue;
    private LocalDateTime createdAt;
    private boolean idempotentReplay;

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

    public InvestmentInstrumentType getInstrumentType() {
        return instrumentType;
    }

    public void setInstrumentType(InvestmentInstrumentType instrumentType) {
        this.instrumentType = instrumentType;
    }

    public String getInstrumentName() {
        return instrumentName;
    }

    public void setInstrumentName(String instrumentName) {
        this.instrumentName = instrumentName;
    }

    public BigDecimal getUnits() {
        return units;
    }

    public void setUnits(BigDecimal units) {
        this.units = units;
    }

    public BigDecimal getInvestedAmount() {
        return investedAmount;
    }

    public void setInvestedAmount(BigDecimal investedAmount) {
        this.investedAmount = investedAmount;
    }

    public BigDecimal getCurrentValue() {
        return currentValue;
    }

    public void setCurrentValue(BigDecimal currentValue) {
        this.currentValue = currentValue;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public boolean isIdempotentReplay() {
        return idempotentReplay;
    }

    @Override
    public void setIdempotentReplay(boolean idempotentReplay) {
        this.idempotentReplay = idempotentReplay;
    }
}
