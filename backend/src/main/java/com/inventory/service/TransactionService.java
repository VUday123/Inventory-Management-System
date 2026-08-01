package com.inventory.service;

import com.inventory.entity.Transaction;
import com.inventory.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransactionService {
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }
    
    public Transaction getTransactionById(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
    }
    
    public List<Transaction> getTransactionsByProductId(Long productId) {
        return transactionRepository.findByProductId(productId);
    }
    
    public List<Transaction> getTransactionsByType(Transaction.TransactionType type) {
        return transactionRepository.findByType(type);
    }
    
    public List<Transaction> getRecentTransactions() {
        return transactionRepository.findRecentTransactions(LocalDateTime.now().minusDays(30));
    }
    
    public List<Transaction> getSalesByDateRange(LocalDateTime start, LocalDateTime end) {
        return transactionRepository.findSalesByDateRange(start, end);
    }
    
    public Transaction createTransaction(Transaction transaction) {
        return transactionRepository.save(transaction);
    }
    
    public void deleteTransaction(Long id) {
        transactionRepository.deleteById(id);
    }
}
