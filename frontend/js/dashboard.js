const DASHBOARD_API_BASE_URL = "http://localhost:8081/api";

async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return fetch(`${DASHBOARD_API_BASE_URL}${endpoint}`, { ...options, headers });
}

function getTransactionTypeBadge(type) {
    return { SALE: 'success', PURCHASE: 'info', RETURN: 'warning', ADJUSTMENT: 'danger' }[type] || 'dark';
}

async function loadDashboardStats() {
    try {
        const [prodRes, suppRes, txRes, lowRes, recentRes] = await Promise.all([
            apiCall('/products'),
            apiCall('/suppliers'),
            apiCall('/transactions'),
            apiCall('/products/low-stock'),
            apiCall('/transactions/recent')
        ]);

        if (prodRes.ok) {
            const products = getApiData(await prodRes.json());
            document.getElementById('totalProducts').textContent = products.length;
        }
        if (suppRes.ok) {
            const suppliers = getApiData(await suppRes.json());
            document.getElementById('totalSuppliers').textContent = suppliers.length;
        }
        if (txRes.ok) {
            const transactions = getApiData(await txRes.json());
            document.getElementById('totalTransactions').textContent = transactions.length;
        }
        if (lowRes.ok) {
            const lowStock = getApiData(await lowRes.json());
            document.getElementById('lowStockItems').textContent = lowStock.length;
            if (lowStock.length > 0) {
                document.getElementById('lowStockAlert').classList.add('active');
                document.getElementById('lowStockMessage').textContent =
                    `⚠️ ${lowStock.length} product${lowStock.length > 1 ? 's are' : ' is'} running low on stock!`;
            }
            document.getElementById('lowStockBody').innerHTML = lowStock.length === 0
                ? `<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--text-muted)">No low stock items 🎉</td></tr>`
                : lowStock.map(p => `
                    <tr>
                        <td class="td-name">${p.name}</td>
                        <td class="td-muted">${p.sku || '—'}</td>
                        <td><strong style="color:var(--danger)">${p.quantityInStock}</strong></td>
                        <td>${p.reorderLevel}</td>
                        <td><span class="badge badge-danger">Low Stock</span></td>
                    </tr>`).join('');
        }
        if (recentRes.ok) {
            const recent = getApiData(await recentRes.json());
            document.getElementById('recentTransactionsBody').innerHTML = recent.length === 0
                ? `<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--text-muted)">No recent transactions</td></tr>`
                : recent.slice(0, 5).map(t => `
                    <tr>
                        <td class="td-name">${t.productName || '—'}</td>
                        <td><span class="badge badge-${getTransactionTypeBadge(t.type)}">${t.type}</span></td>
                        <td>${t.quantity}</td>
                        <td><strong>$${t.totalPrice ? t.totalPrice.toFixed(2) : '0.00'}</strong></td>
                        <td class="td-muted">${new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>`).join('');
        }
    } catch (err) {
        console.error('Dashboard load error:', err);
    }
}

document.addEventListener('DOMContentLoaded', loadDashboardStats);
