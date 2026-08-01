window. API_BASE_URL = 'http://localhost:8081/api';

function showAlert(message, type) {
    const alertDiv = document.getElementById('alert');
    if (!alertDiv) return;
    const icons = { success: 'fa-check-circle', danger: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    alertDiv.innerHTML = `<i class="fas ${icons[type] || 'fa-info-circle'}"></i> ${message}`;
    alertDiv.className = `alert alert-${type} active`;
    setTimeout(() => alertDiv.classList.remove('active'), 5000);
}

function storeToken(token) { localStorage.setItem('token', token); }
function getToken() { return localStorage.getItem('token'); }
function removeToken() { localStorage.removeItem('token'); }
function storeUserInfo(userInfo) { localStorage.setItem('userInfo', JSON.stringify(userInfo)); }
function getUserInfo() {
    const u = localStorage.getItem('userInfo');
    return u ? JSON.parse(u) : null;
}
function isAuthenticated() { return getToken() !== null; }
function isAdmin() {
    const userInfo = getUserInfo();
    return !!userInfo && userInfo.role === 'ADMIN';
}

function getApiData(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.content)) return data.content;
    return [];
}

function requireAuth() {
    if (!isAuthenticated()) window.location.href = 'login.html';
}

function logout() {
    removeToken();
    localStorage.removeItem('userInfo');
    window.location.href = 'login.html';
}

// Set user info in sidebar
function initUserDisplay() {
    const userInfo = getUserInfo();
    if (!userInfo) return;
    const usernameEl = document.getElementById('username');
    const avatarEl = document.getElementById('userAvatar');
    if (usernameEl) usernameEl.textContent = userInfo.username;
    if (avatarEl) avatarEl.textContent = userInfo.username.charAt(0).toUpperCase();
}

// Login
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type=submit]');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
        btn.disabled = true;
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: document.getElementById('username').value,
                    password: document.getElementById('password').value
                })
            });
            const data = await response.json();
            if (response.ok) {
                storeToken(data.token);
                storeUserInfo({ userId: data.userId, username: data.username, email: data.email, role: data.role });
                showAlert('Login successful! Redirecting...', 'success');
                setTimeout(() => window.location.href = 'dashboard.html', 1200);
            } else {
                showAlert(data.message || 'Invalid username or password.', 'danger');
                btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
                btn.disabled = false;
            }
        } catch (err) {
            showAlert('Could not connect to server. Is the backend running?', 'danger');
            btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
            btn.disabled = false;
        }
    });
}

// Register
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = document.getElementById('password').value;
        if (password.length < 6) {
            showAlert('Password must be at least 6 characters.', 'warning');
            return;
        }
        const btn = e.target.querySelector('button[type=submit]');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
        btn.disabled = true;
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName: document.getElementById('fullName').value,
                    username: document.getElementById('username').value,
                    email: document.getElementById('email').value,
                    password
                })
            });
            const data = await response.json();
            if (response.ok) {
                storeToken(data.token);
                storeUserInfo({ userId: data.userId, username: data.username, email: data.email, role: data.role });
                showAlert('Account created! Redirecting...', 'success');
                setTimeout(() => window.location.href = 'dashboard.html', 1200);
            } else {
                showAlert(data.message || 'Registration failed. Please try again.', 'danger');
                btn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
                btn.disabled = false;
            }
        } catch (err) {
            showAlert('Could not connect to server. Is the backend running?', 'danger');
            btn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
            btn.disabled = false;
        }
    });
}
