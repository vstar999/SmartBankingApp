package com.smartledger.service;

import com.smartledger.api.AccountResponse;
import com.smartledger.api.CreateAccountRequest;
import com.smartledger.api.PageResponse;
import com.smartledger.domain.Account;
import com.smartledger.domain.AccountType;
import com.smartledger.domain.User;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.NotFoundException;
import com.smartledger.repository.AccountRepository;
import com.smartledger.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Objects;

@Service
public class AccountServiceImpl implements AccountService {

    private static final int ACCOUNT_NUMBER_LENGTH = 8;
    private static final int MAX_GENERATION_ATTEMPTS = 20;

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public AccountServiceImpl(AccountRepository accountRepository, UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Override
    @CacheEvict(cacheNames = "accounts", allEntries = true)
    public AccountResponse createAccount(CreateAccountRequest request) {
        Long userId = Objects.requireNonNull(request.getUserId(), "User id is required");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
        AccountType accountType = request.getAccountType();
        if (accountRepository.existsByUserIdAndAccountType(user.getId(), accountType)) {
            throw new BadRequestException("Only one " + accountType.name() + " account is allowed per user");
        }
        Account account = new Account();
        account.setUser(user);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setCreatedAt(LocalDateTime.now());
        account.setAccountNumber(generateNumericAccountNumber());
        account.setSortCode(generateSortCode());
        return toResponse(accountRepository.save(account));
    }

    @Override
    @Cacheable(cacheNames = "accounts", key = "#accountId")
    public AccountResponse getAccountById(Long accountId) {
        Long validatedAccountId = Objects.requireNonNull(accountId, "Account id is required");
        Account account = accountRepository.findById(validatedAccountId)
                .orElseThrow(() -> new NotFoundException("Account not found"));
        return toResponse(account);
    }

    @Override
    public PageResponse<AccountResponse> getAccountsByUser(Long userId, int page, int size) {
        Page<Account> accountPage = accountRepository.findByUserId(userId, PageRequest.of(page, size));
        PageResponse<AccountResponse> response = new PageResponse<>();
        response.setContent(accountPage.map(this::toResponse).getContent());
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(accountPage.getTotalElements());
        response.setTotalPages(accountPage.getTotalPages());
        return response;
    }

    private AccountResponse toResponse(Account account) {
        AccountResponse response = new AccountResponse();
        response.setId(account.getId());
        response.setUserId(account.getUser().getId());
        response.setAccountNumber(account.getAccountNumber());
        response.setSortCode(account.getSortCode());
        response.setAccountType(account.getAccountType());
        response.setBalance(account.getBalance());
        response.setCreatedAt(account.getCreatedAt());
        return response;
    }

    private String generateNumericAccountNumber() {
        for (int attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
            int value = 10_000_000 + secureRandom.nextInt(90_000_000);
            String candidate = String.format("%0" + ACCOUNT_NUMBER_LENGTH + "d", value);
            if (!accountRepository.existsByAccountNumber(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate unique numeric account number");
    }

    private String generateSortCode() {
        return String.format(
                "%02d-%02d-%02d",
                secureRandom.nextInt(100),
                secureRandom.nextInt(100),
                secureRandom.nextInt(100)
        );
    }
}
