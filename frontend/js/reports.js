const API_BASE_URL = 'http://localhost:8081/api';

async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
}

async function generateReport() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    let endpoint = '/transactions/sales';
    if (startDate && endDate) endpoint += `?startDate=${startDate}T00:00:00&endDate=${endDate}T23:59:59`;
    try {
        const res = await apiCall(endpoint);
        if (res.ok) {
            const sales = await res.json();
            displaySalesReport(sales);
            calculateSalesStats(sales);
        }
    } catch (err) { console.error('Error generating report', err); }
}

function displaySalesReport(sales) {
    const tbody = document.getElementById('salesBody');
    if (sales.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-muted)">No sales found for this period</td></tr>`;
        return;
    }
    tbody.innerHTML = sales.map(s => `
        <tr>
            <td class="td-muted">${new Date(s.createdAt).toLocaleDateString()}</td>
            <td class="td-name">${s.productName || '—'}</td>
            <td><strong>${s.quantity}</strong></td>
            <td>$${s.unitPrice ? s.unitPrice.toFixed(2) : '0.00'}</td>
            <td><strong style="color:var(--success)">$${s.totalPrice ? s.totalPrice.toFixed(2) : '0.00'}</strong></td>
            <td class="td-muted">${s.notes || '—'}</td>
        </tr>`).join('');
}

function calculateSalesStats(sales) {
    const total = sales.reduce((sum, s) => sum + (s.totalPrice || 0), 0);
    const items = sales.reduce((sum, s) => sum + s.quantity, 0);
    const avg = sales.length > 0 ? total / sales.length : 0;
    document.getElementById('totalSales').textContent = `$${total.toFixed(2)}`;
    document.getElementById('totalSalesTransactions').textContent = sales.length;
    document.getElementById('totalItemsSold').textContent = items;
    document.getElementById('averageSale').textContent = `$${avg.toFixed(2)}`;
}

async function loadInventorySummary() {
    try {
        const res = await apiCall('/products?page=0&size=50');
        if (res.ok) {
            const data = await res.json();
            displayInventorySummary(getApiData(data));
        }
    } catch (err) { console.error('Error loading inventory', err); }
}

function displayInventorySummary(products) {
    const tbody = document.getElementById('inventoryBody');
    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-muted)">No products found</td></tr>`;
        return;
    }
    tbody.innerHTML = products.map(p => `
        <tr>
            <td class="td-name">${p.name}</td>
            <td><span class="badge badge-dark">${p.category || '—'}</span></td>
            <td><strong style="color:${p.quantityInStock <= p.reorderLevel ? 'var(--danger)' : 'var(--success)'}">${p.quantityInStock}</strong></td>
            <td>$${p.unitPrice ? p.unitPrice.toFixed(2) : '0.00'}</td>
            <td><strong>$${((p.unitPrice || 0) * p.quantityInStock).toFixed(2)}</strong></td>
            <td><span class="badge badge-${p.quantityInStock <= p.reorderLevel ? 'danger' : 'success'}">${p.quantityInStock <= p.reorderLevel ? 'Low Stock' : 'In Stock'}</span></td>
        </tr>`).join('');
}

function exportReport() {
    const table = document.getElementById('salesTable');
    const rows = Array.from(table.querySelectorAll('tr'));
    const csv = rows.map(row => Array.from(row.querySelectorAll('th, td')).map(cell => `"${cell.textContent.trim()}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `sales_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initUserDisplay();
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    document.getElementById('endDate').value = end.toISOString().split('T')[0];
    document.getElementById('startDate').value = start.toISOString().split('T')[0];
    generateReport();
    loadInventorySummary();
});