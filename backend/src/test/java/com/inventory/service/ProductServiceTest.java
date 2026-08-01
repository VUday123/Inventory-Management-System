package com.inventory.service;

import com.inventory.entity.Product;
import com.inventory.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    private Product sampleProduct;

    @BeforeEach
    void setUp() {
        sampleProduct = new Product(
                "Test Product",
                "SKU-123",
                "BAR-123",
                "A test product",
                "Electronics",
                50,
                10,
                new BigDecimal("19.99"),
                1L
        );
        sampleProduct.setId(1L);
    }

    @Test
    void shouldCreateProduct() {
        when(productRepository.save(any(Product.class))).thenReturn(sampleProduct);

        Product created = productService.createProduct(sampleProduct);

        assertNotNull(created);
        assertEquals(1L, created.getId());
        assertEquals("Test Product", created.getName());
        verify(productRepository, times(1)).save(sampleProduct);
    }

    @Test
    void shouldReturnProductByIdWhenFound() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(sampleProduct));

        Optional<Product> result = productService.getProductById(1L);

        assertTrue(result.isPresent());
        assertEquals("SKU-123", result.get().getSku());
        verify(productRepository, times(1)).findById(1L);
    }

    @Test
    void shouldThrowWhenUpdatingStockForMissingProduct() {
        when(productRepository.findById(2L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> productService.updateStock(2L, 5));

        assertEquals("Product not found", exception.getMessage());
        verify(productRepository, times(1)).findById(2L);
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void shouldUpdateStockWhenProductExists() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(sampleProduct));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product updated = productService.updateStock(1L, 25);

        assertNotNull(updated);
        assertEquals(25, updated.getQuantityInStock());
        verify(productRepository, times(1)).findById(1L);
        verify(productRepository, times(1)).save(updated);
    }
}
