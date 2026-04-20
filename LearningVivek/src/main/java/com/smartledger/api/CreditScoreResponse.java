package com.smartledger.api;

import java.math.BigDecimal;

public class CreditScoreResponse {
    private Long userId;
    private boolean scoreAvailable;
    private String availabilityReason;
    private Integer score;
    private String rating;
    private String bandCode;
    private String bandLabel;
    private String badgeTone;
    private String meterTrackColor;
    private String meterFillGradient;
    private long totalTransactions;
    private long accountAgeDays;
    private BigDecimal totalBalance;
    private BigDecimal maxEligibleLoanAmount;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public boolean isScoreAvailable() {
        return scoreAvailable;
    }

    public void setScoreAvailable(boolean scoreAvailable) {
        this.scoreAvailable = scoreAvailable;
    }

    public String getAvailabilityReason() {
        return availabilityReason;
    }

    public void setAvailabilityReason(String availabilityReason) {
        this.availabilityReason = availabilityReason;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public String getRating() {
        return rating;
    }

    public void setRating(String rating) {
        this.rating = rating;
    }

    public String getBandCode() {
        return bandCode;
    }

    public void setBandCode(String bandCode) {
        this.bandCode = bandCode;
    }

    public String getBandLabel() {
        return bandLabel;
    }

    public void setBandLabel(String bandLabel) {
        this.bandLabel = bandLabel;
    }

    public String getBadgeTone() {
        return badgeTone;
    }

    public void setBadgeTone(String badgeTone) {
        this.badgeTone = badgeTone;
    }

    public String getMeterTrackColor() {
        return meterTrackColor;
    }

    public void setMeterTrackColor(String meterTrackColor) {
        this.meterTrackColor = meterTrackColor;
    }

    public String getMeterFillGradient() {
        return meterFillGradient;
    }

    public void setMeterFillGradient(String meterFillGradient) {
        this.meterFillGradient = meterFillGradient;
    }

    public long getTotalTransactions() {
        return totalTransactions;
    }

    public void setTotalTransactions(long totalTransactions) {
        this.totalTransactions = totalTransactions;
    }

    public long getAccountAgeDays() {
        return accountAgeDays;
    }

    public void setAccountAgeDays(long accountAgeDays) {
        this.accountAgeDays = accountAgeDays;
    }

    public BigDecimal getTotalBalance() {
        return totalBalance;
    }

    public void setTotalBalance(BigDecimal totalBalance) {
        this.totalBalance = totalBalance;
    }

    public BigDecimal getMaxEligibleLoanAmount() {
        return maxEligibleLoanAmount;
    }

    public void setMaxEligibleLoanAmount(BigDecimal maxEligibleLoanAmount) {
        this.maxEligibleLoanAmount = maxEligibleLoanAmount;
    }
}
