package com.smartledger.api;

import com.smartledger.domain.InvestmentInstrumentType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class BuyInvestmentRequest {

    @NotNull
    private Long userId;

    @NotNull
    private Long accountId;

    @NotNull
    private InvestmentInstrumentType instrumentType;

    @NotBlank
    private String instrumentName;

    @NotNull
    @DecimalMin("0.0001")
    private BigDecimal units;

    @NotNull
    @DecimalMin("0.01")
    private BigDecimal investedAmount;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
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
}
