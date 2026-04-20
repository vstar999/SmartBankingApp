package com.smartledger.repository;

import com.smartledger.domain.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Page<Transaction> findByAccountIdAndCreatedAtBetweenOrderByCreatedAtDescIdDesc(
            Long accountId,
            LocalDateTime from,
            LocalDateTime to,
            Pageable pageable
    );

    @Query(
            value = """
                    select t.*
                    from transactions t
                    join accounts a on a.id = t.account_id
                    where a.user_id = :userId
                      and t.created_at between :from and :to
                    order by t.created_at desc, t.id desc
                    """,
            countQuery = """
                    select count(*)
                    from transactions t
                    join accounts a on a.id = t.account_id
                    where a.user_id = :userId
                      and t.created_at between :from and :to
                    """,
            nativeQuery = true
    )
    Page<Transaction> findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(
            @Param("userId") Long userId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            Pageable pageable
    );

    @Query(
            value = """
                    select t.*
                    from transactions t
                    where t.account_id = :accountId
                      and t.type = 'WITHDRAW'
                      and t.description like concat('%****', :lastFour, '%')
                      and (:merchant = '' or lower(t.description) like lower(concat('%', :merchant, '%')))
                      and t.created_at >= :fromTime
                      and t.created_at < :toTime
                    order by t.created_at desc, t.id desc
                    """,
            countQuery = """
                    select count(*)
                    from transactions t
                    where t.account_id = :accountId
                      and t.type = 'WITHDRAW'
                      and t.description like concat('%****', :lastFour, '%')
                      and (:merchant = '' or lower(t.description) like lower(concat('%', :merchant, '%')))
                      and t.created_at >= :fromTime
                      and t.created_at < :toTime
                    """,
            nativeQuery = true
    )
    Page<Transaction> findCardSpendTransactions(
            @Param("accountId") Long accountId,
            @Param("lastFour") String lastFour,
            @Param("merchant") String merchant,
            @Param("fromTime") LocalDateTime fromTime,
            @Param("toTime") LocalDateTime toTime,
            Pageable pageable
    );

    long countByAccountIdAndCreatedAtAfter(Long accountId, LocalDateTime afterTime);

    @Query(
            value = """
                    select count(*)
                    from transactions t
                    join accounts a on a.id = t.account_id
                    where a.user_id = :userId
                    """,
            nativeQuery = true
    )
    long countByUserId(@Param("userId") Long userId);
}
