package com.smartledger.service;

import com.smartledger.api.BeneficiaryResponse;
import com.smartledger.api.CreateBeneficiaryRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.Account;
import com.smartledger.domain.Beneficiary;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.BeneficiaryRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Service
public class BeneficiaryServiceImpl implements BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final long coolingMinutes;
    private final long externalCoolingMinutes;
    private final BigDecimal defaultDailyLimit;

    public BeneficiaryServiceImpl(
            BeneficiaryRepository beneficiaryRepository,
            UserRepository userRepository,
            AccountRepository accountRepository,
            @Value("${app.beneficiary.cooling-minutes:30}") long coolingMinutes,
            @Value("${app.beneficiary.external-cooling-minutes:0}") long externalCoolingMinutes,
            @Value("${app.beneficiary.default-daily-limit:25000}") BigDecimal defaultDailyLimit
    ) {
        this.beneficiaryRepository = beneficiaryRepository;
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.coolingMinutes = coolingMinutes;
        this.externalCoolingMinutes = externalCoolingMinutes;
        this.defaultDailyLimit = defaultDailyLimit;
    }

    @Override
    @Transactional
    public BeneficiaryResponse createBeneficiary(CreateBeneficiaryRequest request) {
        Long userId = Objects.requireNonNull(request.getUserId());
        userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        String requestedAccountNumber = sanitizeAccountNumber(
                request.getDestinationAccountNumber() != null
                        ? request.getDestinationAccountNumber()
                        : request.getDestinationAccountId() == null ? null : String.valueOf(request.getDestinationAccountId())
        );

        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setUserId(userId);
        beneficiary.setNickname(request.getNickname().trim());
        beneficiary.setBankName(request.getBankName().trim());
        beneficiary.setSortCode(request.getSortCode() == null ? null : request.getSortCode().trim());
        long configuredCooling = request.isExternal() ? externalCoolingMinutes : coolingMinutes;
        long appliedCooling = Math.max(configuredCooling, 0);
        LocalDateTime activationTime = LocalDateTime.now().plusMinutes(appliedCooling);
        beneficiary.setStatus(appliedCooling == 0 ? "ACTIVE" : "PENDING");
        beneficiary.setActivatedAt(activationTime);
        beneficiary.setDailyLimit(request.getDailyLimit() == null ? defaultDailyLimit : request.getDailyLimit());
        beneficiary.setTotalTransferredToday(BigDecimal.ZERO);
        beneficiary.setCreatedAt(LocalDateTime.now());

        if (request.isExternal()) {
            if (requestedAccountNumber == null || requestedAccountNumber.isBlank()) {
                throw new BadRequestException("Destination account number is required for external beneficiaries");
            }
            if (beneficiaryRepository.existsByUserIdAndDestinationAccountNumber(userId, requestedAccountNumber)) {
                throw new BadRequestException("Beneficiary already exists for this destination account");
            }
            beneficiary.setDestinationAccountId(null);
            beneficiary.setDestinationAccountNumber(requestedAccountNumber);
        } else {
            Account destination = resolveInternalAccount(request.getDestinationAccountId(), requestedAccountNumber);
            Long destinationAccountId = destination.getId();
            if (destination.getUser().getId().equals(userId)) {
                throw new BadRequestException("Own account cannot be added as beneficiary");
            }
            if (beneficiaryRepository.existsByUserIdAndDestinationAccountId(userId, destinationAccountId)) {
                throw new BadRequestException("Beneficiary already exists for this destination account");
            }
            beneficiary.setDestinationAccountId(destinationAccountId);
            beneficiary.setDestinationAccountNumber(destination.getAccountNumber());
        }
        return toResponse(beneficiaryRepository.save(beneficiary));
    }

    @Override
    public PageResponse<BeneficiaryResponse> getBeneficiariesByUser(Long userId, int page, int size) {
        Page<Beneficiary> beneficiaryPage = beneficiaryRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
        PageResponse<BeneficiaryResponse> response = new PageResponse<>();
        response.setContent(beneficiaryPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(beneficiaryPage.getTotalElements());
        response.setTotalPages(beneficiaryPage.getTotalPages());
        return response;
    }

    @Override
    @Transactional
    public void deleteBeneficiary(Long beneficiaryId, Long userId) {
        Beneficiary beneficiary = beneficiaryRepository.findByIdAndUserId(beneficiaryId, userId)
                .orElseThrow(() -> new NotFoundException("Beneficiary not found"));
        beneficiaryRepository.delete(Objects.requireNonNull(beneficiary));
    }

    private BeneficiaryResponse toResponse(Beneficiary beneficiary) {
        BeneficiaryResponse response = new BeneficiaryResponse();
        Long destinationAccountId = beneficiary.getDestinationAccountId();
        Account destination = destinationAccountId == null
                ? null
                : accountRepository.findById(Objects.requireNonNull(destinationAccountId)).orElse(null);
        response.setId(beneficiary.getId());
        response.setUserId(beneficiary.getUserId());
        response.setNickname(beneficiary.getNickname());
        response.setDestinationAccountId(destinationAccountId);
        response.setDestinationAccountNumber(destination == null ? beneficiary.getDestinationAccountNumber() : destination.getAccountNumber());
        response.setDestinationSortCode(destination == null ? beneficiary.getSortCode() : destination.getSortCode());
        response.setExternal(destinationAccountId == null);
        response.setBankName(beneficiary.getBankName());
        response.setSortCode(beneficiary.getSortCode());
        response.setStatus(beneficiary.getStatus());
        response.setActivatedAt(beneficiary.getActivatedAt());
        response.setDailyLimit(beneficiary.getDailyLimit());
        response.setTotalTransferredToday(beneficiary.getTotalTransferredToday());
        response.setLastTransferDate(beneficiary.getLastTransferDate());
        response.setCreatedAt(beneficiary.getCreatedAt());
        return response;
    }

    private Account resolveInternalAccount(Long reference, String accountNumber) {
        if (accountNumber != null && !accountNumber.isBlank()) {
            return accountRepository.findByAccountNumber(accountNumber)
                    .or(() -> reference == null ? java.util.Optional.empty() : accountRepository.findById(reference))
                    .orElseThrow(() -> new NotFoundException(
                            "Destination account not found for " + accountNumber
                                    + ". Enter an existing Vivek Bank account number."
                    ));
        }
        Long validatedReference = Objects.requireNonNull(reference);
        return accountRepository.findById(validatedReference)
                .or(() -> accountRepository.findByAccountNumber(String.valueOf(validatedReference)))
                .orElseThrow(() -> new NotFoundException(
                        "Destination account not found for " + validatedReference
                                + ". Enter an existing Vivek Bank account number."
                ));
    }

    private String sanitizeAccountNumber(String accountNumber) {
        if (accountNumber == null) {
            return null;
        }
        String digitsOnly = accountNumber.replaceAll("[^0-9]", "");
        return digitsOnly.isBlank() ? null : digitsOnly;
    }
}
