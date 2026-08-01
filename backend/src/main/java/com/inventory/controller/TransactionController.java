package com.inventory.controller;

import com.inventory.entity.Transaction;
import com.inventory.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {
    
    @Autowired
    private TransactionService transactionService;
    
    @GetMapping
    public List<Transaction> getAllTransactions() {
        return transactionService.getAllTransactions();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Transaction> getTransactionById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(transactionService.getTransactionById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/product/{productId}")
    public List<Transaction> getTransactionsByProductId(@PathVariable Long productId) {
        return transactionService.getTransactionsByProductId(productId);
    }
    
    @GetMapping("/type/{type}")
    public List<Transaction> getTransactionsByType(@PathVariable Transaction.TransactionType type) {
        return transactionService.getTransactionsByType(type);
    }
    
    @GetMapping("/recent")
    public List<Transaction> getRecentTransactions() {
        return transactionService.getRecentTransactions();
    }
    
    @GetMapping("/sales")
    public List<Transaction> getSalesByDateRange(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        
        LocalDateTime start = startDate != null ? LocalDateTime.parse(startDate) : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endDate != null ? LocalDateTime.parse(endDate) : LocalDateTime.now();
        
        return transactionService.getSalesByDateRange(start, end);
    }
    
    @PostMapping
    public Transaction createTransaction(@Valid @RequestBody Transaction transaction) {
        return transactionService.createTransaction(transaction);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable Long id) {
        transactionService.deleteTransaction(id);
        return ResponseEntity.noContent().build();
    }
}
