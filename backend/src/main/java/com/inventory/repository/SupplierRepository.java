package com.inventory.repository;

import com.inventory.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    Optional<Supplier> findByEmail(String email);
    Optional<Supplier> findByPhone(String phone);
    
    @Query("SELECT s FROM Supplier s WHERE s.name LIKE %:keyword% OR s.contactPerson LIKE %:keyword%")
    List<Supplier> searchSuppliers(String keyword);
}
