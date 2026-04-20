package com.smartledger.repository;

import com.smartledger.domain.RecurringPayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface RecurringPaymentRepository extends JpaRepository<RecurringPayment, Long> {
    Page<RecurringPayment> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Page<RecurringPayment> findByStatusAndNextRunDateLessThanEqualOrderByNextRunDateAsc(
            String status,
            LocalDate nextRunDate,
            Pageable pageable
    );

    Page<RecurringPayment> findByUserIdAndStatusAndNextRunDateLessThanEqualOrderByNextRunDateAsc(
            Long userId,
            String status,
            LocalDate nextRunDate,
            Pageable pageable
    );
}
