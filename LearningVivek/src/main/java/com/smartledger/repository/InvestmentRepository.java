package com.smartledger.repository;

import com.smartledger.domain.Investment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvestmentRepository extends JpaRepository<Investment, Long> {
    Page<Investment> findByUserId(Long userId, Pageable pageable);
}
