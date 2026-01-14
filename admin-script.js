// API Base URL
const API_BASE_URL = 'https://sanjuu890.pythonanywhere.com';
// Elements
const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const ordersList = document.getElementById('ordersList');
const pdfModal = document.getElementById('pdfModal');
const pdfViewer = document.getElementById('pdfViewer');

// Check if already logged in
if (sessionStorage.getItem('adminLoggedIn') === 'true') {
    showDashboard();
}

// Login form submission
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            sessionStorage.setItem('adminLoggedIn', 'true');
            showDashboard();
        } else {
            loginError.textContent = data.error || 'Invalid credentials';
        }
    } catch (error) {
        loginError.textContent = 'Connection error. Please try again.';
    }
});

function showDashboard() {
    loginScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');
    loadOrders();
    
    // Auto-refresh every 5 seconds
    setInterval(loadOrders, 5000);
}

function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    dashboard.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    loginForm.reset();
    loginError.textContent = '';
}

async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/orders`);
        const data = await response.json();
        
        if (response.ok) {
            displayOrders(data.orders);
            updateStats(data.orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

function updateStats(orders) {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'pending').length;
    const printing = orders.filter(o => o.status === 'printing').length;
    const completed = orders.filter(o => o.status === 'completed').length;
    
    document.getElementById('totalOrders').textContent = total;
    document.getElementById('pendingOrders').textContent = pending;
    document.getElementById('printingOrders').textContent = printing;
    document.getElementById('completedOrders').textContent = completed;
}

function displayOrders(orders) {
    if (orders.length === 0) {
        ordersList.innerHTML = '<p class="no-orders">No orders yet</p>';
        return;
    }
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div class="order-serial">${order.serial_number}</div>
                <div class="order-status status-${order.status}">${order.status}</div>
            </div>
            <div class="order-details">
                <div class="order-detail"><strong>File:</strong> ${order.original_filename}</div>
                <div class="order-detail"><strong>Customer:</strong> ${order.customer_name || 'Anonymous'}</div>
                <div class="order-detail"><strong>Color:</strong> ${order.color_mode === 'color' ? 'Color' : 'B&W'}</div>
                <div class="order-detail"><strong>Sides:</strong> ${order.sides === 'double' ? 'Double' : 'Single'}</div>
                <div class="order-detail"><strong>Copies:</strong> ${order.copies}</div>
                <div class="order-detail"><strong>Paper:</strong> ${order.paper_type.toUpperCase()}</div>
                <div class="order-detail"><strong>Time:</strong> ${new Date(order.created_at).toLocaleString()}</div>
            </div>
            <div class="order-actions">
                <button class="btn btn-preview" onclick="previewPdf(${order.id})">👁️ Preview</button>
                <button class="btn btn-download" onclick="downloadPdf(${order.id})">⬇️ Download</button>
                ${order.status === 'pending' ? `<button class="btn btn-print" onclick="markPrinting(${order.id})">🖨️ Print</button>` : ''}
                ${order.status === 'printing' ? `<button class="btn btn-complete" onclick="markComplete(${order.id})">✅ Done</button>` : ''}
            </div>
        </div>
    `).join('');
}

function previewPdf(orderId) {
    pdfViewer.src = `${API_BASE_URL}/api/order/${orderId}/file`;
    pdfModal.classList.remove('hidden');
}

function closePdfModal() {
    pdfModal.classList.add('hidden');
    pdfViewer.src = '';
}

function downloadPdf(orderId) {
    window.open(`${API_BASE_URL}/api/order/${orderId}/download`, '_blank');
}

async function markPrinting(orderId) {
    if (!confirm('Mark this order as printing?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/order/${orderId}/print`, {
            method: 'POST'
        });
        
        if (response.ok) {
            loadOrders();
        }
    } catch (error) {
        alert('Error updating order status');
    }
}

async function markComplete(orderId) {
    if (!confirm('Mark this order as completed?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/order/${orderId}/complete`, {
            method: 'POST'
        });
        
        if (response.ok) {
            loadOrders();
        }
    } catch (error) {
        alert('Error updating order status');
    }
}

// Close modal when clicking outside
pdfModal.addEventListener('click', (e) => {
    if (e.target === pdfModal) {
        closePdfModal();
    }
});
