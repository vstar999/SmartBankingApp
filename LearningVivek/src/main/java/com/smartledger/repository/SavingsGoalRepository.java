package com.smartledger.repository;

import com.smartledger.domain.SavingsGoal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, Long> {
    Page<SavingsGoal> findByUserId(Long userId, Pageable pageable);
}
