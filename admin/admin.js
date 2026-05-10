// ============================================
// ADMIN PANEL - Management System
// ============================================

const ADMIN_PASSWORD = 'SS@2006'; // Constant admin password

let adminProducts = [];
let adminOrders = [];
let adminUsers = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupLoginSystem();
    checkAdminAuth();
});

// ============================================
// LOGIN SYSTEM
// ============================================

function setupLoginSystem() {
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleAdminLogout);
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    
    const passwordInput = document.getElementById('adminPassword');
    const password = passwordInput.value.trim();
    const loginError = document.getElementById('loginError');
    
    // Clear previous error
    loginError.classList.remove('show');
    loginError.textContent = '';
    
    if (password === ADMIN_PASSWORD) {
        // Store admin login in sessionStorage (clears on browser close)
        sessionStorage.setItem('adminAuthenticated', 'true');
        sessionStorage.setItem('adminLoginTime', new Date().getTime());
        
        // Show admin content
        showAdminContent();
        
        // Initialize admin
        setupAdminTabs();
        loadAdminData();
        setupEventListeners();
    } else {
        // Show error
        loginError.textContent = '❌ Incorrect password. Please try again.';
        loginError.classList.add('show');
        passwordInput.value = '';
        passwordInput.focus();
    }
}

function handleAdminLogout() {
    // Clear session storage
    sessionStorage.removeItem('adminAuthenticated');
    sessionStorage.removeItem('adminLoginTime');
    
    // Reset form
    const passwordInput = document.getElementById('adminPassword');
    if (passwordInput) {
        passwordInput.value = '';
    }
    
    // Hide admin content and show login page
    const loginPage = document.getElementById('loginPage');
    const adminContent = document.getElementById('adminContent');
    if (loginPage) loginPage.style.display = 'flex';
    if (adminContent) adminContent.classList.remove('authenticated');
    
    showAdminToast('Logged out successfully', 'success');
}

function checkAdminAuth() {
    const isAuthenticated = sessionStorage.getItem('adminAuthenticated');
    
    if (isAuthenticated === 'true') {
        showAdminContent();
        setupAdminTabs();
        loadAdminData();
        setupEventListeners();
    } else {
        hideAdminContent();
    }
}

function showAdminContent() {
    const loginPage = document.getElementById('loginPage');
    const adminContent = document.getElementById('adminContent');
    
    if (loginPage) loginPage.style.display = 'none';
    if (adminContent) adminContent.classList.add('authenticated');
}

function hideAdminContent() {
    const loginPage = document.getElementById('loginPage');
    const adminContent = document.getElementById('adminContent');
    
    if (loginPage) loginPage.style.display = 'flex';
    if (adminContent) adminContent.classList.remove('authenticated');
}

// ============================================
// TAB NAVIGATION
// ============================================

function setupAdminTabs() {
    const tabs = ['dashboard', 'products', 'orders', 'users'];
    
    tabs.forEach(tab => {
        const tabBtn = document.getElementById(tab + 'Tab');
        if (tabBtn) {
            tabBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showTab(tab);
            });
        }
    });
}

function showTab(tabName) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    const section = document.getElementById(tabName);
    if (section) section.style.display = 'block';
    
    // Add active class to clicked tab
    const tabBtn = document.getElementById(tabName + 'Tab');
    if (tabBtn) tabBtn.classList.add('active');
}

// ============================================
// DATA LOADING
// ============================================

async function loadAdminData() {
    try {
        // Load products from API
        const response = await fetch('/api/products');
        const data = await response.json();
        adminProducts = data.products || [];
        
        // Update dashboard stats
        updateDashboardStats();
        
        // Display products table
        displayProductsTable();
        displayOrdersTable();
        displayUsersTable();
    } catch (error) {
        console.error('Error loading admin data:', error);
        showAdminToast('Error loading data', 'error');
    }
}

function updateDashboardStats() {
    // Total Products
    const totalProductsEl = document.getElementById('totalProducts');
    if (totalProductsEl) totalProductsEl.textContent = adminProducts.length;
    
    // Mock data for other stats
    document.getElementById('totalOrders').textContent = Math.floor(Math.random() * 500) + 50;
    document.getElementById('totalUsers').textContent = Math.floor(Math.random() * 1000) + 100;
    
    // Calculate total revenue
    const totalRevenue = adminProducts.reduce((sum, p) => sum + (p.price * 10), 0);
    document.getElementById('totalRevenue').textContent = '₹' + totalRevenue.toFixed(0);
}

function displayProductsTable() {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;
    
    if (adminProducts.length === 0) {
        productsList.innerHTML = '<p>No products found</p>';
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    adminProducts.forEach(product => {
        let imgSrc = (product.images && product.images[0]) ? product.images[0] : '/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg';
        if (!imgSrc.startsWith('http') && !imgSrc.startsWith('/')) {
            imgSrc = '/' + imgSrc;
        }
        
        html += `
            <tr>
                <td><img src="${imgSrc}" alt="${product.name}" onerror="this.src='/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'"></td>
                <td>${product.name}</td>
                <td>${product.brand}</td>
                <td>${product.category}</td>
                <td>₹${product.price}</td>
                <td>${product.stock || 'N/A'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editProduct(${product.id})">Edit</button>
                        <button class="btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    productsList.innerHTML = html;
}

function displayOrdersTable() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    // Mock orders data
    const mockOrders = [
        { id: 1, customer: 'John Doe', date: '2024-05-01', amount: 2499, status: 'Delivered' },
        { id: 2, customer: 'Jane Smith', date: '2024-05-02', amount: 5999, status: 'Processing' },
        { id: 3, customer: 'Mike Johnson', date: '2024-05-03', amount: 3499, status: 'Shipped' },
    ];
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    mockOrders.forEach(order => {
        html += `
            <tr>
                <td>#${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.date}</td>
                <td>₹${order.amount}</td>
                <td><span style="padding: 4px 8px; border-radius: 4px; background: var(--accent); font-size: 12px;">${order.status}</span></td>
                <td><button class="btn-edit" onclick="viewOrder(${order.id})">View</button></td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    ordersList.innerHTML = html;
}

function displayUsersTable() {
    const usersList = document.getElementById('usersList');
    if (!usersList) return;
    
    // Mock users data
    const mockUsers = [
        { id: 1, name: 'John Doe', email: 'john@example.com', joined: '2024-01-15', orders: 5 },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', joined: '2024-02-20', orders: 3 },
        { id: 3, name: 'Mike Johnson', email: 'mike@example.com', joined: '2024-03-10', orders: 8 },
    ];
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined</th>
                    <th>Orders</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    mockUsers.forEach(user => {
        html += `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.joined}</td>
                <td>${user.orders}</td>
                <td><button class="btn-edit" onclick="viewUser(${user.id})">View</button></td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    usersList.innerHTML = html;
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Add Product button
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => {
            openProductModal();
        });
    }
    
    // Product form
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductFormSubmit);
    }
    
    // Product image preview
    const productImage = document.getElementById('productImage');
    if (productImage) {
        productImage.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const preview = document.getElementById('imagePreview');
                    preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Modal close button
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeProductModal);
    }
    
    // Click outside modal to close
    const modal = document.getElementById('productModal');
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeProductModal();
            }
        });
    }
}

// ============================================
// PRODUCT MANAGEMENT
// ============================================

function openProductModal() {
    const modal = document.getElementById('productModal');
    if (modal) {
        modal.style.display = 'block';
        document.getElementById('productForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('productModalTitle').textContent = 'Add New Product';
    }
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (modal) modal.style.display = 'none';
}

function handleProductFormSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('productName').value;
    const brand = document.getElementById('productBrand').value;
    const category = document.getElementById('productCategory').value;
    const price = document.getElementById('productPrice').value;
    
    // Simulate adding product
    showAdminToast(`Product "${name}" saved successfully!`, 'success');
    closeProductModal();
    
    // Reload products
    setTimeout(() => {
        loadAdminData();
    }, 500);
}

function editProduct(id) {
    const product = adminProducts.find(p => p.id === id);
    if (product) {
        showAdminToast(`Edit mode for: ${product.name}`, 'info');
        // Open modal with product data (can be implemented further)
    }
}

function deleteProduct(id) {
    const product = adminProducts.find(p => p.id === id);
    if (product && confirm(`Are you sure you want to delete "${product.name}"?`)) {
        adminProducts = adminProducts.filter(p => p.id !== id);
        showAdminToast(`Product deleted successfully!`, 'success');
        displayProductsTable();
    }
}

// ============================================
// ORDER & USER MANAGEMENT
// ============================================

function viewOrder(id) {
    showAdminToast(`Viewing order #${id}`, 'info');
}

function viewUser(id) {
    showAdminToast(`Viewing user #${id}`, 'info');
}

// ============================================
// NOTIFICATIONS
// ============================================

function showAdminToast(message, type = 'success') {
    // Use the same toast from main app if available
    const toast = document.getElementById('toast');
    if (toast) {
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    } else {
        // Fallback: create a simple alert
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}
