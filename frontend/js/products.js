const API_BASE_URL = 'http://localhost:8081/api';

async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
    if (res.status === 401) { logout(); return res; }
    return res;
}

function showAlert(message, type) {
    const el = document.getElementById('alert');
    const icons = { success: 'fa-check-circle', danger: 'fa-times-circle', warning: 'fa-exclamation-triangle' };
    el.innerHTML = `<i class="fas ${icons[type] || 'fa-info-circle'}"></i> ${message}`;
    el.className = `alert alert-${type} active`;
    setTimeout(() => el.classList.remove('active'), 5000);
}

async function loadProducts(page = 0, size = 20) {
    try {
        const res = await apiCall(`/products?page=${page}&size=${size}`);
        if (res.ok) {
            const data = await res.json(); // {content:[], totalPages, ...}
            displayProducts(data);
        } else {
            showAlert('Failed to load products. Please refresh.', 'danger');
        }
    } catch (err) {
        console.error('Error loading products:', err);
        showAlert('Cannot reach server. Is the backend running?', 'danger');
    }
}

function displayProducts(page) {
    const tbody = document.getElementById('productsBody');
    const products = Array.isArray(page) ? page : page?.content || [];
    if (!products || products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><i class="fas fa-box-open"></i><h4>No products found</h4><p>Add your first product to get started</p></div></td></tr>`;
        return;
    }
    tbody.innerHTML = products.map(p => `
        <tr>
            <td class="td-name">${p.name}</td>
            <td class="td-muted">${p.sku || '—'}</td>
            <td class="td-muted">${p.barcode || '—'}</td>
            <td><span class="badge badge-dark">${p.category || '—'}</span></td>
            <td><strong style="color:${p.quantityInStock <= p.reorderLevel ? 'var(--danger)' : 'var(--success)'}">${p.quantityInStock}</strong></td>
            <td><strong>$${p.unitPrice ? Number(p.unitPrice).toFixed(2) : '0.00'}</strong></td>
            <td><span class="badge badge-${p.quantityInStock <= p.reorderLevel ? 'danger' : 'success'}">${p.quantityInStock <= p.reorderLevel ? 'Low Stock' : 'In Stock'}</span></td>
            <td>
                ${isAdmin() ? `<button onclick="editProduct(${p.id})" class="btn btn-info btn-sm" title="Edit"><i class="fas fa-edit"></i></button>` : ''}
                <button onclick="openStockModal(${p.id})" class="btn btn-warning btn-sm" title="Update Stock"><i class="fas fa-boxes"></i></button>
                ${isAdmin() ? `<button onclick="deleteProduct(${p.id})" class="btn btn-danger btn-sm" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
            </td>
        </tr>`).join('');
    // Optional: update pagination controls here if you want to add them later
}

async function filterProducts() {
    const keyword = document.getElementById('searchInput').value.trim();
    const category = document.getElementById('categoryFilter').value;
    try {
        let endpoint = '/products?page=0&size=20';
        if (keyword) endpoint = `/products/search?keyword=${encodeURIComponent(keyword)}&page=0&size=20`;
        else if (category) endpoint = `/products/category/${encodeURIComponent(category)}?page=0&size=20`;
        const res = await apiCall(endpoint);
        if (res.ok) {
            const data = await res.json();
            displayProducts(data);
        } else {
            showAlert('Error filtering products', 'danger');
        }
    } catch (err) { showAlert('Error filtering products', 'danger'); }
}

function openModal() {
    document.getElementById('modalTitle').textContent = 'Add Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').classList.add('active');
}
function closeModal() { document.getElementById('productModal').classList.remove('active'); }

async function editProduct(id) {
    try {
        const res = await apiCall(`/products/${id}`);
        if (res.ok) {
            const p = await res.json();
            document.getElementById('modalTitle').textContent = 'Edit Product';
            document.getElementById('productId').value = p.id;
            document.getElementById('productName').value = p.name;
            document.getElementById('productSku').value = p.sku || '';
            document.getElementById('productBarcode').value = p.barcode || '';
            document.getElementById('productCategory').value = p.category || '';
            document.getElementById('productDescription').value = p.description || '';
            document.getElementById('productQuantity').value = p.quantityInStock;
            document.getElementById('productReorderLevel').value = p.reorderLevel;
            document.getElementById('productPrice').value = p.unitPrice || 0;
            document.getElementById('productSupplier').value = p.supplierId || '';
            document.getElementById('productModal').classList.add('active');
        }
    } catch (err) { showAlert('Error loading product', 'danger'); }
}

async function saveProduct() {
    const productId = document.getElementById('productId').value;
    const productData = {
        name: document.getElementById('productName').value,
        sku: document.getElementById('productSku').value,
        barcode: document.getElementById('productBarcode').value,
        category: document.getElementById('productCategory').value,
        description: document.getElementById('productDescription').value,
        quantityInStock: parseInt(document.getElementById('productQuantity').value) || 0,
        reorderLevel: parseInt(document.getElementById('productReorderLevel').value) || 10,
        unitPrice: parseFloat(document.getElementById('productPrice').value) || 0,
        supplierId: document.getElementById('productSupplier').value ? parseInt(document.getElementById('productSupplier').value) : null
    };
    try {
        const res = await apiCall(productId ? `/products/${productId}` : '/products', {
            method: productId ? 'PUT' : 'POST',
            body: JSON.stringify(productData)
        });
        if (res.ok) {
            showAlert(productId ? 'Product updated successfully' : 'Product added successfully', 'success');
            closeModal();
            loadProducts(); // refresh first page
        } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.message || 'Error saving product', 'danger');
        }
    } catch (err) { showAlert('Error saving product', 'danger'); }
}

async function deleteProduct(id) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    try {
        const res = await apiCall(`/products/${id}`, { method: 'DELETE' });
        if (res.ok) { showAlert('Product deleted', 'success'); loadProducts(); }
        else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.message || 'Error deleting product', 'danger');
        }
    } catch (err) { showAlert('Error deleting product', 'danger'); }
}

async function openStockModal(id) {
    try {
        const res = await apiCall(`/products/${id}`);
        if (res.ok) {
            const p = await res.json();
            document.getElementById('stockProductId').value = p.id;
            document.getElementById('stockProductName').textContent = p.name;
            document.getElementById('stockCurrentQuantity').textContent = p.quantityInStock;
            document.getElementById('newQuantity').value = p.quantityInStock;
            document.getElementById('stockModal').classList.add('active');
        }
    } catch (err) { showAlert('Error loading product', 'danger'); }
}
function closeStockModal() { document.getElementById('stockModal').classList.remove('active'); }

async function updateStock() {
    const productId = document.getElementById('stockProductId').value;
    const newQty = parseInt(document.getElementById('newQuantity').value);
    try {
        const res = await apiCall(`/products/${productId}/stock?quantity=${newQty}`, { method: 'PATCH' });
        if (res.ok) { showAlert('Stock updated successfully', 'success'); closeStockModal(); loadProducts(); }
        else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.message || 'Error updating stock', 'danger');
        }
    } catch (err) { showAlert('Error updating stock', 'danger'); }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initUserDisplay();
    if (!isAdmin()) {
        const addBtn = document.getElementById('addProductBtn');
        if (addBtn) addBtn.style.display = 'none';
    }
    loadProducts(); // load first page by default
});