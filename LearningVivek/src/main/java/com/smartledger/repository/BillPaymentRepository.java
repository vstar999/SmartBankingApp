package com.smartledger.repository;

import com.smartledger.domain.BillPayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BillPaymentRepository extends JpaRepository<BillPayment, Long> {
    Page<BillPayment> findByUserId(Long userId, Pageable pageable);
}
