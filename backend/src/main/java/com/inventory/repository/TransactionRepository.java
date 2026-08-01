package com.inventory.repository;

import com.inventory.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByProductId(Long productId);
    List<Transaction> findByType(Transaction.TransactionType type);
    List<Transaction> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT t FROM Transaction t WHERE t.createdAt >= :startDate ORDER BY t.createdAt DESC")
    List<Transaction> findRecentTransactions(LocalDateTime startDate);
    
    @Query("SELECT t FROM Transaction t WHERE t.type = 'SALE' AND t.createdAt BETWEEN :start AND :end")
    List<Transaction> findSalesByDateRange(LocalDateTime start, LocalDateTime end);
}
