const API_BASE_URL = 'http://localhost:8081/api';

async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
}

function showAlert(message, type) {
    const el = document.getElementById('alert');
    const icons = { success: 'fa-check-circle', danger: 'fa-times-circle', warning: 'fa-exclamation-triangle' };
    el.innerHTML = `<i class="fas ${icons[type] || 'fa-info-circle'}"></i> ${message}`;
    el.className = `alert alert-${type} active`;
    setTimeout(() => el.classList.remove('active'), 5000);
}

let currentProduct = null;
let scanHistory = JSON.parse(localStorage.getItem('scanHistory') || '[]');

async function scanBarcode() {
    const barcode = document.getElementById('barcodeInput').value.trim();
    if (!barcode) { showAlert('Please enter a barcode', 'warning'); return; }
    try {
        const res = await apiCall(`/products/barcode/${barcode}`);
        if (res.ok) {
            currentProduct = await res.json();
            displayProductResult(currentProduct);
            addToScanHistory(currentProduct);
            showAlert('Product found!', 'success');
        } else {
            showAlert('No product found with this barcode', 'danger');
            document.getElementById('productResult').classList.remove('visible');
        }
    } catch (err) { showAlert('Error scanning barcode', 'danger'); }
}

function displayProductResult(p) {
    document.getElementById('productResult').classList.add('visible');
    document.getElementById('resultName').textContent = p.name;
    document.getElementById('resultSku').textContent = p.sku || '—';
    document.getElementById('resultBarcode').textContent = p.barcode || '—';
    document.getElementById('resultCategory').textContent = p.category || '—';
    document.getElementById('resultStock').textContent = p.quantityInStock;
    document.getElementById('resultPrice').textContent = `$${p.unitPrice ? p.unitPrice.toFixed(2) : '0.00'}`;
    const isLow = p.quantityInStock <= p.reorderLevel;
    document.getElementById('resultStatus').innerHTML = `<span class="badge badge-${isLow ? 'danger' : 'success'}">${isLow ? 'Low Stock' : 'In Stock'}</span>`;
}

function addToScanHistory(p) {
    scanHistory.unshift({ barcode: p.barcode, name: p.name, stock: p.quantityInStock, scannedAt: new Date().toISOString() });
    if (scanHistory.length > 10) scanHistory.pop();
    localStorage.setItem('scanHistory', JSON.stringify(scanHistory));
    displayScanHistory();
}

function displayScanHistory() {
    const tbody = document.getElementById('scanHistoryBody');
    tbody.innerHTML = scanHistory.length === 0
        ? `<tr><td colspan="4" style="text-align:center;padding:30px;color:var(--text-muted)">No scan history yet</td></tr>`
        : scanHistory.map(s => `
            <tr>
                <td class="td-muted">${s.barcode || '—'}</td>
                <td class="td-name">${s.name}</td>
                <td><strong>${s.stock}</strong></td>
                <td class="td-muted">${new Date(s.scannedAt).toLocaleTimeString()}</td>
            </tr>`).join('');
}

function clearScanHistory() {
    scanHistory = [];
    localStorage.removeItem('scanHistory');
    displayScanHistory();
    showAlert('Scan history cleared', 'success');
}

function quickStockUpdate() {
    if (!currentProduct) return;
    document.getElementById('quickStockProductId').value = currentProduct.id;
    document.getElementById('quickStockProductName').textContent = currentProduct.name;
    document.getElementById('quickStockCurrentQuantity').textContent = currentProduct.quantityInStock;
    document.getElementById('quickStockQuantity').value = currentProduct.quantityInStock;
    document.getElementById('quickStockModal').classList.add('active');
}
function closeQuickStockModal() { document.getElementById('quickStockModal').classList.remove('active'); }

async function performQuickStockUpdate() {
    const productId = document.getElementById('quickStockProductId').value;
    const qty = parseInt(document.getElementById('quickStockQuantity').value);
    try {
        const res = await apiCall(`/products/${productId}/stock?quantity=${qty}`, { method: 'PATCH' });
        if (res.ok) { showAlert('Stock updated successfully', 'success'); closeQuickStockModal(); scanBarcode(); }
        else showAlert('Error updating stock', 'danger');
    } catch (err) { showAlert('Error updating stock', 'danger'); }
}

function quickSale() {
    if (!currentProduct) return;
    document.getElementById('quickSaleProductId').value = currentProduct.id;
    document.getElementById('quickSaleProductName').textContent = currentProduct.name;
    document.getElementById('quickSaleProductPrice').textContent = `$${currentProduct.unitPrice ? currentProduct.unitPrice.toFixed(2) : '0.00'}`;
    document.getElementById('quickSaleCurrentStock').textContent = currentProduct.quantityInStock;
    document.getElementById('quickSaleQuantity').value = 1;
    document.getElementById('quickSaleNotes').value = '';
    document.getElementById('quickSaleModal').classList.add('active');
}
function closeQuickSaleModal() { document.getElementById('quickSaleModal').classList.remove('active'); }

async function performQuickSale() {
    const productId = parseInt(document.getElementById('quickSaleProductId').value);
    const quantity = parseInt(document.getElementById('quickSaleQuantity').value);
    const notes = document.getElementById('quickSaleNotes').value;
    try {
        const res = await apiCall('/transactions', {
            method: 'POST',
            body: JSON.stringify({ productId, productName: currentProduct.name, type: 'SALE', quantity, unitPrice: currentProduct.unitPrice, notes })
        });
        if (res.ok) { showAlert('Sale completed successfully', 'success'); closeQuickSaleModal(); scanBarcode(); }
        else showAlert('Error completing sale', 'danger');
    } catch (err) { showAlert('Error completing sale', 'danger'); }
}

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initUserDisplay();
    displayScanHistory();
    document.getElementById('barcodeInput').addEventListener('keypress', e => { if (e.key === 'Enter') scanBarcode(); });
});
