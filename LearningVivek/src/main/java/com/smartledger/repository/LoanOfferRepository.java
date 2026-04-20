package com.smartledger.repository;

import com.smartledger.domain.LoanOffer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LoanOfferRepository extends JpaRepository<LoanOffer, Long> {
    Page<LoanOffer> findByUserId(Long userId, Pageable pageable);

    Optional<LoanOffer> findByIdAndUserId(Long id, Long userId);
}
