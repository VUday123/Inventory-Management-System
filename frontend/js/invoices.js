const API_BASE_URL = 'http://localhost:8081/api';

async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
}

function showAlert(message, type) {
    const el = document.createElement('div');
    const icons = { success: 'fa-check-circle', danger: 'fa-times-circle', warning: 'fa-exclamation-triangle' };
    el.innerHTML = `<i class="fas ${icons[type] || 'fa-info-circle'}"></i> ${message}`;
    el.className = `alert alert-${type} active`;
    el.style.marginBottom = '16px';
    const body = document.querySelector('.page-body');
    body.insertBefore(el, body.firstChild);
    setTimeout(() => el.remove(), 5000);
}

let invoiceItems = [];
let productsCache = [];

async function loadProductsDropdown() {
    try {
        const res = await apiCall('/products');
        if (res.ok) {
            productsCache = getApiData(await res.json());
            const select = document.getElementById('invoiceProduct');
            select.innerHTML = '<option value="">Select a product...</option>' +
                productsCache.map(p => `<option value="${p.id}" data-name="${p.name}" data-price="${p.unitPrice}">${p.name} — $${p.unitPrice ? p.unitPrice.toFixed(2) : '0.00'} (Stock: ${p.quantityInStock})</option>`).join('');
        }
    } catch (err) { console.error('Error loading products', err); }
}

function addProductToInvoice() {
    loadProductsDropdown();
    document.getElementById('invoiceProduct').value = '';
    document.getElementById('invoiceQuantity').value = 1;
    document.getElementById('addProductModal').classList.add('active');
}
function closeAddProductModal() { document.getElementById('addProductModal').classList.remove('active'); }

function confirmAddProduct() {
    const select = document.getElementById('invoiceProduct');
    const productId = parseInt(select.value);
    const quantity = parseInt(document.getElementById('invoiceQuantity').value);
    if (!productId || quantity < 1) { showAlert('Please select a product and enter a valid quantity', 'warning'); return; }
    const product = productsCache.find(p => p.id === productId);
    const existing = invoiceItems.find(i => i.productId === productId);
    if (existing) {
        existing.quantity += quantity;
        existing.total = existing.quantity * existing.unitPrice;
    } else {
        invoiceItems.push({ productId, productName: product.name, quantity, unitPrice: product.unitPrice, total: quantity * product.unitPrice });
    }
    updateInvoiceTable();
    closeAddProductModal();
}

function updateInvoiceTable() {
    const tbody = document.getElementById('invoiceItemsBody');
    if (invoiceItems.length === 0) {
        tbody.innerHTML = `<tr id="emptyInvoiceRow"><td colspan="5" style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fas fa-plus-circle" style="font-size:28px;display:block;margin-bottom:10px;opacity:0.3"></i>No items yet — click "Add Product"</td></tr>`;
    } else {
        tbody.innerHTML = invoiceItems.map((item, i) => `
            <tr>
                <td class="td-name">${item.productName}</td>
                <td><strong>${item.quantity}</strong></td>
                <td>$${item.unitPrice ? item.unitPrice.toFixed(2) : '0.00'}</td>
                <td><strong style="color:var(--success)">$${item.total ? item.total.toFixed(2) : '0.00'}</strong></td>
                <td><button onclick="removeInvoiceItem(${i})" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button></td>
            </tr>`).join('');
    }
    updateInvoiceTotal();
    updateInvoiceSidebar();
}

function removeInvoiceItem(index) {
    invoiceItems.splice(index, 1);
    updateInvoiceTable();
}

function updateInvoiceTotal() {
    const total = invoiceItems.reduce((sum, i) => sum + (i.total || 0), 0);
    document.getElementById('invoiceTotal').textContent = total.toFixed(2);
}

function updateInvoiceSidebar() {
    const now = new Date();
    document.getElementById('invoiceNumber').textContent = `INV-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(now.getTime()).slice(-4)}`;
    document.getElementById('invoiceDate').textContent = now.toLocaleDateString();
    document.getElementById('invoiceItemCount').textContent = invoiceItems.length;
}

function clearInvoice() {
    invoiceItems = [];
    updateInvoiceTable();
    document.getElementById('customerName').value = '';
    document.getElementById('customerEmail').value = '';
    document.getElementById('invoiceNotes').value = '';
}

function generateInvoice() {
    if (invoiceItems.length === 0) { showAlert('Please add at least one product to the invoice', 'warning'); return; }
    const customerName = document.getElementById('customerName').value || 'Walk-in Customer';
    const customerEmail = document.getElementById('customerEmail').value || '';
    const notes = document.getElementById('invoiceNotes').value || '';
    const total = invoiceItems.reduce((sum, i) => sum + (i.total || 0), 0);
    const invNum = document.getElementById('invoiceNumber').textContent;
    const invDate = new Date().toLocaleDateString();

    document.getElementById('invoicePreview').innerHTML = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
            <div style="text-align:center;padding-bottom:24px;border-bottom:3px solid #6c63ff;margin-bottom:24px">
                <h1 style="color:#6c63ff;font-size:32px;margin-bottom:4px">📦 InvenTrack</h1>
                <h2 style="font-size:20px;color:#333;margin-bottom:8px">INVOICE</h2>
                <p style="color:#666;font-size:14px">${invNum} &nbsp;|&nbsp; ${invDate}</p>
            </div>
            <div style="margin-bottom:24px">
                <p style="font-size:13px;color:#999;margin-bottom:4px">BILL TO</p>
                <p style="font-weight:700;font-size:16px;color:#1a1a2e">${customerName}</p>
                ${customerEmail ? `<p style="color:#666;font-size:14px">${customerEmail}</p>` : ''}
            </div>
            <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
                <thead>
                    <tr style="background:#f8f9ff">
                        <th style="padding:12px;text-align:left;font-size:12px;color:#718096;text-transform:uppercase;letter-spacing:0.8px;border-bottom:2px solid #e2e8f0">Product</th>
                        <th style="padding:12px;text-align:center;font-size:12px;color:#718096;text-transform:uppercase;letter-spacing:0.8px;border-bottom:2px solid #e2e8f0">Qty</th>
                        <th style="padding:12px;text-align:right;font-size:12px;color:#718096;text-transform:uppercase;letter-spacing:0.8px;border-bottom:2px solid #e2e8f0">Unit Price</th>
                        <th style="padding:12px;text-align:right;font-size:12px;color:#718096;text-transform:uppercase;letter-spacing:0.8px;border-bottom:2px solid #e2e8f0">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${invoiceItems.map(item => `
                        <tr>
                            <td style="padding:12px;border-bottom:1px solid #f0f2f8;font-weight:600">${item.productName}</td>
                            <td style="padding:12px;border-bottom:1px solid #f0f2f8;text-align:center">${item.quantity}</td>
                            <td style="padding:12px;border-bottom:1px solid #f0f2f8;text-align:right">$${item.unitPrice ? item.unitPrice.toFixed(2) : '0.00'}</td>
                            <td style="padding:12px;border-bottom:1px solid #f0f2f8;text-align:right;font-weight:700">$${item.total ? item.total.toFixed(2) : '0.00'}</td>
                        </tr>`).join('')}
                </tbody>
            </table>
            ${notes ? `<div style="background:#f8f9ff;border-radius:8px;padding:14px;margin-bottom:20px"><p style="font-size:13px;color:#718096;margin-bottom:4px">NOTES</p><p style="font-size:14px;color:#333">${notes}</p></div>` : ''}
            <div style="text-align:right;padding-top:16px;border-top:3px solid #6c63ff">
                <p style="font-size:14px;color:#718096;margin-bottom:4px">Total Amount Due</p>
                <p style="font-size:32px;font-weight:800;color:#6c63ff">$${total.toFixed(2)}</p>
            </div>
            <div style="text-align:center;margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0">
                <p style="font-size:12px;color:#999">Thank you for your business!</p>
            </div>
        </div>`;
    document.getElementById('invoicePreviewModal').classList.add('active');
}

function closeInvoicePreviewModal() { document.getElementById('invoicePreviewModal').classList.remove('active'); }

function printInvoice() {
    const content = document.getElementById('invoicePreview').innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`<html><head><title>Invoice</title></head><body style="padding:40px">${content}</body></html>`);
    win.document.close();
    win.print();
}

function downloadInvoice() {
    const content = document.getElementById('invoicePreview').innerText;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `invoice_${Date.now()}.txt`;
    a.click(); URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initUserDisplay();
    updateInvoiceTable();
    updateInvoiceSidebar();
});
