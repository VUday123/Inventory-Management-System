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

function getTransactionTypeBadge(type) {
    return { SALE: 'success', PURCHASE: 'info', RETURN: 'warning', ADJUSTMENT: 'danger' }[type] || 'dark';
}

async function loadTransactions() {
    try {
        const res = await apiCall('/transactions');
        if (res.ok) displayTransactions(await res.json());
    } catch (err) { showAlert('Error loading transactions', 'danger'); }
}

function displayTransactions(transactions) {
    const tbody = document.getElementById('transactionsBody');
    if (transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><i class="fas fa-exchange-alt"></i><h4>No transactions yet</h4><p>Record your first transaction to get started</p></div></td></tr>`;
        return;
    }
    tbody.innerHTML = transactions.map(t => `
        <tr>
            <td class="td-name">${t.productName || '—'}</td>
            <td><span class="badge badge-${getTransactionTypeBadge(t.type)}">${t.type}</span></td>
            <td><strong>${t.quantity}</strong></td>
            <td>$${t.unitPrice ? t.unitPrice.toFixed(2) : '0.00'}</td>
            <td><strong>$${t.totalPrice ? t.totalPrice.toFixed(2) : '0.00'}</strong></td>
            <td class="td-muted">${new Date(t.createdAt).toLocaleDateString()}</td>
            <td class="td-muted">${t.notes || '—'}</td>
            <td>
                ${isAdmin() ? `<button onclick="deleteTransaction(${t.id})" class="btn btn-danger btn-sm" title="Delete"><i class="fas fa-trash"></i></button>` : `<span class="td-muted">View only</span>`}
            </td>
        </tr>`).join('');
}

async function filterTransactions() {
    const type = document.getElementById('typeFilter').value;
    try {
        const endpoint = type ? `/transactions/type/${type}` : '/transactions';
        const res = await apiCall(endpoint);
        if (res.ok) displayTransactions(await res.json());
    } catch (err) { showAlert('Error filtering transactions', 'danger'); }
}

async function loadProductsDropdown() {
    try {
        const res = await apiCall('/products');
        if (res.ok) {
            const products = getApiData(await res.json());
            const select = document.getElementById('transactionProduct');
            select.innerHTML = '<option value="">Select a product...</option>' +
                products.map(p => `<option value="${p.id}" data-name="${p.name}" data-price="${p.unitPrice}">${p.name} (Stock: ${p.quantityInStock})</option>`).join('');
        }
    } catch (err) { console.error('Error loading products dropdown', err); }
}

function openModal() {
    document.getElementById('transactionProduct').innerHTML = '<option value="">Loading...</option>';
    document.getElementById('transactionType').value = '';
    document.getElementById('transactionQuantity').value = '';
    document.getElementById('transactionUnitPrice').value = '';
    document.getElementById('transactionNotes').value = '';
    loadProductsDropdown();
    document.getElementById('transactionModal').classList.add('active');
}
function closeModal() { document.getElementById('transactionModal').classList.remove('active'); }

async function saveTransaction() {
    const productSelect = document.getElementById('transactionProduct');
    const selectedOption = productSelect.options[productSelect.selectedIndex];
    if (!productSelect.value) { showAlert('Please select a product', 'warning'); return; }
    const data = {
        productId: parseInt(productSelect.value),
        productName: selectedOption.getAttribute('data-name'),
        type: document.getElementById('transactionType').value,
        quantity: parseInt(document.getElementById('transactionQuantity').value),
        unitPrice: parseFloat(document.getElementById('transactionUnitPrice').value) || 0,
        notes: document.getElementById('transactionNotes').value
    };
    if (!data.type) { showAlert('Please select a transaction type', 'warning'); return; }
    if (!data.quantity || data.quantity < 1) { showAlert('Please enter a valid quantity', 'warning'); return; }
    try {
        const res = await apiCall('/transactions', { method: 'POST', body: JSON.stringify(data) });
        if (res.ok) {
            showAlert('Transaction recorded successfully', 'success');
            closeModal(); loadTransactions();
        } else {
            const err = await res.json();
            showAlert(err.message || 'Error saving transaction', 'danger');
        }
    } catch (err) { showAlert('Error saving transaction', 'danger'); }
}

async function deleteTransaction(id) {
    if (!confirm('Delete this transaction?')) return;
    try {
        const res = await apiCall(`/transactions/${id}`, { method: 'DELETE' });
        if (res.ok) { showAlert('Transaction deleted', 'success'); loadTransactions(); }
        else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.message || 'Error deleting transaction', 'danger');
        }
    } catch (err) { showAlert('Error deleting transaction', 'danger'); }
}

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initUserDisplay();
    loadTransactions();
    document.getElementById('transactionProduct').addEventListener('change', function () {
        const price = this.options[this.selectedIndex].getAttribute('data-price');
        if (price) document.getElementById('transactionUnitPrice').value = price;
    });
});
