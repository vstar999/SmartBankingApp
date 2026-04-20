package com.smartledger.service;

import com.smartledger.api.CreditScoreResponse;
import com.smartledger.api.LoanEligibilityResponse;
import com.smartledger.api.LoanOfferResponse;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.LoanOffer;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.LoanOfferRepository;
import com.smartledger.repository.TransactionRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Objects;

@Service
public class LoanOfferServiceImpl implements LoanOfferService {

    private static final BigDecimal MIN_REQUEST = BigDecimal.ONE;
    private static final int BASE_SCORE = 620;
    private static final int MAX_SCORE = 900;
    private static final long MIN_ACCOUNT_AGE_DAYS_FOR_SCORE = 7;
    private static final long MIN_TRANSACTIONS_FOR_SCORE = 50;

    private final LoanOfferRepository loanOfferRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public LoanOfferServiceImpl(
            LoanOfferRepository loanOfferRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            UserRepository userRepository
    ) {
        this.loanOfferRepository = loanOfferRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    @Override
    public PageResponse<LoanOfferResponse> getOffersByUser(Long userId, int page, int size) {
        BigDecimal maxEligibleByBalance = getUserBalanceCap(userId);
        Page<LoanOffer> offerPage = loanOfferRepository.findByUserId(userId, PageRequest.of(page, size));
        PageResponse<LoanOfferResponse> response = new PageResponse<>();
        response.setContent(offerPage.map(offer -> toResponse(offer, maxEligibleByBalance)).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(offerPage.getTotalElements());
        response.setTotalPages(offerPage.getTotalPages());
        return response;
    }

    @Override
    @Transactional
    public LoanOfferResponse applyOffer(Long offerId, Long userId) {
        throw new BadRequestException("Loan offers are check-only. Use eligibility check before relationship manager approval.");
    }

    @Override
    public CreditScoreResponse getCreditScore(Long userId) {
        Long validatedUserId = Objects.requireNonNull(userId, "User id is required");
        LocalDateTime profileCreatedAt = userRepository.findById(validatedUserId)
                .orElseThrow(() -> new NotFoundException("User not found"))
                .getCreatedAt();
        long accountAgeDays = Math.max(0, Duration.between(profileCreatedAt, LocalDateTime.now()).toDays());
        long totalTransactions = transactionRepository.countByUserId(validatedUserId);
        BigDecimal balanceCap = getUserBalanceCap(validatedUserId);

        CreditScoreResponse response = new CreditScoreResponse();
        response.setUserId(validatedUserId);
        response.setAccountAgeDays(accountAgeDays);
        response.setTotalTransactions(totalTransactions);
        response.setTotalBalance(balanceCap);
        response.setMaxEligibleLoanAmount(balanceCap);

        boolean scoreAvailable = accountAgeDays > MIN_ACCOUNT_AGE_DAYS_FOR_SCORE
                || totalTransactions > MIN_TRANSACTIONS_FOR_SCORE;
        response.setScoreAvailable(scoreAvailable);
        if (!scoreAvailable) {
            response.setAvailabilityReason(
                    "Credit score unlocks after profile age above 7 days or more than 50 transactions."
            );
            response.setRating("INSUFFICIENT_HISTORY");
            applyBandTheme(response, "INSUFFICIENT_HISTORY");
            return response;
        }

        int score = computeScore(totalTransactions, balanceCap);
        String rating = resolveRating(score);
        response.setScore(score);
        response.setRating(rating);
        applyBandTheme(response, rating);
        response.setAvailabilityReason("Credit score is live based on your banking behaviour.");
        return response;
    }

    @Override
    public LoanEligibilityResponse checkEligibility(Long userId, BigDecimal requestedAmount) {
        if (requestedAmount == null || requestedAmount.compareTo(MIN_REQUEST) < 0) {
            throw new BadRequestException("Requested amount must be greater than zero");
        }

        BigDecimal maxEligibleAmount = getUserBalanceCap(userId);
        BigDecimal approvedAmount = requestedAmount.min(maxEligibleAmount).setScale(2, RoundingMode.HALF_UP);

        LoanEligibilityResponse response = new LoanEligibilityResponse();
        response.setUserId(userId);
        response.setRequestedAmount(requestedAmount.setScale(2, RoundingMode.HALF_UP));
        response.setMaxEligibleAmount(maxEligibleAmount);
        response.setApprovedAmount(approvedAmount);
        response.setEligible(approvedAmount.compareTo(BigDecimal.ZERO) > 0);
        if (requestedAmount.compareTo(maxEligibleAmount) > 0) {
            response.setMessage("Requested loan exceeds live balance cap. Approved amount is capped to available balance.");
        } else {
            response.setMessage("Requested loan is within live balance cap.");
        }
        return response;
    }

    private LoanOfferResponse toResponse(LoanOffer offer, BigDecimal maxEligibleByBalance) {
        LoanOfferResponse response = new LoanOfferResponse();
        response.setId(offer.getId());
        response.setUserId(offer.getUserId());
        response.setProductName(offer.getProductName());
        response.setInterestRate(offer.getInterestRate());
        response.setEligibleAmount(offer.getEligibleAmount().min(maxEligibleByBalance));
        response.setTenureMonths(offer.getTenureMonths());
        response.setStatus("CHECK_ONLY");
        response.setCreatedAt(offer.getCreatedAt());
        return response;
    }

    private BigDecimal getUserBalanceCap(Long userId) {
        Long validatedUserId = Objects.requireNonNull(userId, "User id is required");
        userRepository.findById(validatedUserId).orElseThrow(() -> new NotFoundException("User not found"));
        return accountRepository.sumBalanceByUserId(validatedUserId).setScale(2, RoundingMode.HALF_UP);
    }

    private int computeScore(long totalTransactions, BigDecimal balanceCap) {
        int transactionComponent = (int) Math.min(160, totalTransactions * 2);
        int balanceComponent = balanceCap.divide(new BigDecimal("100"), RoundingMode.DOWN).intValue();
        balanceComponent = Math.min(balanceComponent, 120);
        int score = BASE_SCORE + transactionComponent + balanceComponent;
        return Math.min(score, MAX_SCORE);
    }

    private String resolveRating(int score) {
        if (score >= 820) {
            return "EXCELLENT";
        }
        if (score >= 740) {
            return "GOOD";
        }
        if (score >= 670) {
            return "FAIR";
        }
        return "BUILDING";
    }

    private void applyBandTheme(CreditScoreResponse response, String bandCode) {
        response.setBandCode(bandCode);
        switch (bandCode) {
            case "EXCELLENT" -> {
                response.setBandLabel("Excellent");
                response.setBadgeTone("SUCCESS");
                response.setMeterTrackColor("#dcfce7");
                response.setMeterFillGradient("linear-gradient(90deg, #22c55e, #16a34a)");
            }
            case "GOOD" -> {
                response.setBandLabel("Good");
                response.setBadgeTone("SUCCESS");
                response.setMeterTrackColor("#dbeafe");
                response.setMeterFillGradient("linear-gradient(90deg, #3b82f6, #2563eb)");
            }
            case "FAIR" -> {
                response.setBandLabel("Fair");
                response.setBadgeTone("WARNING");
                response.setMeterTrackColor("#fef9c3");
                response.setMeterFillGradient("linear-gradient(90deg, #f59e0b, #d97706)");
            }
            case "BUILDING" -> {
                response.setBandLabel("Building");
                response.setBadgeTone("WARNING");
                response.setMeterTrackColor("#fee2e2");
                response.setMeterFillGradient("linear-gradient(90deg, #f97316, #ef4444)");
            }
            default -> {
                response.setBandLabel("History required");
                response.setBadgeTone("NEUTRAL");
                response.setMeterTrackColor("#e2e8f0");
                response.setMeterFillGradient("linear-gradient(90deg, #94a3b8, #64748b)");
            }
        }
    }
}
