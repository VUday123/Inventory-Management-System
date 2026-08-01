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

async function loadSuppliers() {
    try {
        const res = await apiCall('/suppliers');
        if (res.ok) displaySuppliers(await res.json());
    } catch (err) { showAlert('Error loading suppliers', 'danger'); }
}

function displaySuppliers(suppliers) {
    const tbody = document.getElementById('suppliersBody');
    if (suppliers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="fas fa-truck"></i><h4>No suppliers found</h4><p>Add your first supplier to get started</p></div></td></tr>`;
        return;
    }
    tbody.innerHTML = suppliers.map(s => `
        <tr>
            <td class="td-name">${s.name}</td>
            <td>${s.contactPerson}</td>
            <td><a href="mailto:${s.email}" style="color:var(--primary)">${s.email || '—'}</a></td>
            <td class="td-muted">${s.phone || '—'}</td>
            <td class="td-muted">${s.address || '—'}</td>
            <td>
                ${isAdmin() ? `
                <button onclick="editSupplier(${s.id})" class="btn btn-info btn-sm" title="Edit"><i class="fas fa-edit"></i></button>
                <button onclick="deleteSupplier(${s.id})" class="btn btn-danger btn-sm" title="Delete"><i class="fas fa-trash"></i></button>
                ` : `<span class="td-muted">View only</span>`}
            </td>
        </tr>`).join('');
}

async function filterSuppliers() {
    const keyword = document.getElementById('searchInput').value.trim();
    if (!keyword) { loadSuppliers(); return; }
    try {
        const res = await apiCall(`/suppliers/search?keyword=${encodeURIComponent(keyword)}`);
        if (res.ok) displaySuppliers(await res.json());
    } catch (err) { showAlert('Error searching suppliers', 'danger'); }
}

function openModal() {
    document.getElementById('modalTitle').textContent = 'Add Supplier';
    document.getElementById('supplierForm').reset();
    document.getElementById('supplierId').value = '';
    document.getElementById('supplierModal').classList.add('active');
}
function closeModal() { document.getElementById('supplierModal').classList.remove('active'); }

async function editSupplier(id) {
    try {
        const res = await apiCall(`/suppliers/${id}`);
        if (res.ok) {
            const s = await res.json();
            document.getElementById('modalTitle').textContent = 'Edit Supplier';
            document.getElementById('supplierId').value = s.id;
            document.getElementById('supplierName').value = s.name;
            document.getElementById('contactPerson').value = s.contactPerson;
            document.getElementById('supplierEmail').value = s.email || '';
            document.getElementById('supplierPhone').value = s.phone || '';
            document.getElementById('supplierAddress').value = s.address || '';
            document.getElementById('supplierModal').classList.add('active');
        }
    } catch (err) { showAlert('Error loading supplier', 'danger'); }
}

async function saveSupplier() {
    const supplierId = document.getElementById('supplierId').value;
    const data = {
        name: document.getElementById('supplierName').value,
        contactPerson: document.getElementById('contactPerson').value,
        email: document.getElementById('supplierEmail').value,
        phone: document.getElementById('supplierPhone').value,
        address: document.getElementById('supplierAddress').value
    };
    try {
        const res = await apiCall(supplierId ? `/suppliers/${supplierId}` : '/suppliers', {
            method: supplierId ? 'PUT' : 'POST',
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showAlert(supplierId ? 'Supplier updated' : 'Supplier added', 'success');
            closeModal(); loadSuppliers();
        } else {
            const err = await res.json();
            showAlert(err.message || 'Error saving supplier', 'danger');
        }
    } catch (err) { showAlert('Error saving supplier', 'danger'); }
}

async function deleteSupplier(id) {
    if (!confirm('Delete this supplier?')) return;
    try {
        const res = await apiCall(`/suppliers/${id}`, { method: 'DELETE' });
        if (res.ok) { showAlert('Supplier deleted', 'success'); loadSuppliers(); }
        else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.message || 'Error deleting supplier', 'danger');
        }
    } catch (err) { showAlert('Error deleting supplier', 'danger'); }
}

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initUserDisplay();
    if (!isAdmin()) {
        const addBtn = document.getElementById('addSupplierBtn');
        if (addBtn) addBtn.style.display = 'none';
    }
    loadSuppliers();
});
