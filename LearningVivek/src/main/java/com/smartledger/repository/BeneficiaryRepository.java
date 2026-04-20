package com.smartledger.repository;

import com.smartledger.domain.Beneficiary;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BeneficiaryRepository extends JpaRepository<Beneficiary, Long> {
    Page<Beneficiary> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Optional<Beneficiary> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndDestinationAccountId(Long userId, Long destinationAccountId);

    boolean existsByUserIdAndDestinationAccountNumber(Long userId, String destinationAccountNumber);
}
