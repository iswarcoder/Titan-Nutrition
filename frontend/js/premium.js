// ============================================
// PREMIUM SUPPLEMENT PLATFORM - JavaScript
// Advanced Modern Fitness eCommerce
// ============================================

// Global State
let premiumProducts = [];
let currentUser = null;
let cart = [];
let wishlist = [];
let currentPage = 1;
const productsPerPage = 12;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializePremiumApp();
});

async function initializePremiumApp() {
    // Load products
    await loadPremiumProducts();
    
    // Setup event listeners
    setupEventListeners();
    
    // Restore user state
    restoreUserState();
    
    // Initialize sections
    renderDealsSection();
    renderTrendingSection();
    renderBestsellersSection();
    renderCategoriesSection();
    renderBrandsSection();
    renderAllProducts();
    
    // Setup countdown timer
    setupCountdownTimer();
    
    // Animate on scroll
    setupScrollAnimations();
}

// ============================================
// PRODUCTS LOADING
// ============================================

async function loadPremiumProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        premiumProducts = data.products || [];
        
        // Populate filters
        populateFilters();
    } catch (error) {
        console.error('Error loading products:', error);
        showToast('Error loading products', 'error');
    }
}

function populateFilters() {
    // Category filter
    const categories = [...new Set(premiumProducts.map(p => p.category))];
    const categoryFilter = document.getElementById('categoryFilter');
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });
    
    // Brand filter
    const brands = [...new Set(premiumProducts.map(p => p.brand))];
    const brandFilter = document.getElementById('brandFilter');
    brands.forEach(brand => {
        const option = document.createElement('option');
        option.value = brand;
        option.textContent = brand;
        brandFilter.appendChild(option);
    });
}

// ============================================
// RENDER PRODUCTS
// ============================================

function createProductCard(product) {
    const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
    const isInWishlist = wishlist.includes(product.id);
    const isBestseller = product.reviews > 1000;
    const isLimited = product.stock < 10;
    
    const card = document.createElement('div');
    card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image-wrapper">
                <img src="${product.images && product.images[0] ? product.images[0] : '/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'}" 
                     alt="${product.name}" class="product-image" 
                     onerror="this.src='/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'">
            ${discount > 0 ? `<span class="product-badge">${discount}% OFF</span>` : ''}
            ${isBestseller ? `<span class="product-badge bestseller">BESTSELLER</span>` : ''}
            ${isLimited ? `<span class="product-badge limited">LIMITED</span>` : ''}
            <button class="product-wishlist ${isInWishlist ? 'active' : ''}" data-product-id="${product.id}">
                <i class="fas fa-heart"></i>
            </button>
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <div class="product-name">${product.name}</div>
            <div class="product-brand">${product.brand}</div>
            <div class="product-rating">
                <div class="stars">
                    ${generateStars(product.rating)}
                </div>
                <span class="rating-count">(${product.reviews})</span>
            </div>
            <div class="product-price">
                <span class="price-current">₹${product.price}</span>
                ${product.oldPrice ? `<span class="price-original">₹${product.oldPrice}</span>` : ''}
            </div>
            <div class="product-actions">
                <button class="btn-add-cart" data-product-id="${product.id}">Add to Cart</button>
                <button class="btn-buy-now" data-product-id="${product.id}">Buy Now</button>
            </div>
        </div>
    `;
    
    return card;
}

function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<span class="star"><i class="fas fa-star"></i></span>';
        } else {
            stars += '<span class="star empty"><i class="far fa-star"></i></span>';
        }
    }
    return stars;
}

function renderDealsSection() {
    const dealsGrid = document.getElementById('dealsGrid');
    const deals = premiumProducts.filter(p => p.discount > 0).sort((a, b) => b.discount - a.discount).slice(0, 8);
    
    dealsGrid.innerHTML = '';
    deals.forEach(product => {
        dealsGrid.appendChild(createProductCard(product));
    });
    
    attachProductListeners();
}

function renderTrendingSection() {
    const trendingGrid = document.getElementById('trendingGrid');
    const trending = premiumProducts.sort((a, b) => b.rating - a.rating).slice(0, 8);
    
    trendingGrid.innerHTML = '';
    trending.forEach(product => {
        trendingGrid.appendChild(createProductCard(product));
    });
    
    attachProductListeners();
}

function renderBestsellersSection() {
    const bestsellersGrid = document.getElementById('bestsellersGrid');
    const bestsellers = premiumProducts.sort((a, b) => b.reviews - a.reviews).slice(0, 8);
    
    bestsellersGrid.innerHTML = '';
    bestsellers.forEach(product => {
        bestsellersGrid.appendChild(createProductCard(product));
    });
    
    attachProductListeners();
}

function renderCategoriesSection() {
    const categories = [
        { name: 'Whey Protein', icon: 'fas fa-flask-vial', color: '#d4a574' },
        { name: 'Isolate', icon: 'fas fa-droplet', color: '#d4a574' },
        { name: 'Creatine', icon: 'fas fa-cube', color: '#d4a574' },
        { name: 'Mass Gainer', icon: 'fas fa-weight', color: '#d4a574' },
        { name: 'Pre-workout', icon: 'fas fa-bolt', color: '#d4a574' },
        { name: 'EAA/BCAA', icon: 'fas fa-dumbbell', color: '#d4a574' },
        { name: 'Fat Burner', icon: 'fas fa-fire', color: '#d4a574' },
        { name: 'Multivitamins', icon: 'fas fa-pills', color: '#d4a574' }
    ];
    
    const categoriesGrid = document.getElementById('categoriesGrid');
    categoriesGrid.innerHTML = '';
    
    categories.forEach(cat => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-icon" style="color: ${cat.color};">
                <i class="${cat.icon}"></i>
            </div>
            <div class="category-name">${cat.name}</div>
        `;
        categoriesGrid.appendChild(card);
    });
}

function renderBrandsSection() {
    const brands = [...new Set(premiumProducts.map(p => p.brand))].slice(0, 12);
    const brandsGrid = document.getElementById('brandsGrid');
    brandsGrid.innerHTML = '';
    
    brands.forEach(brand => {
        const card = document.createElement('div');
        card.className = 'brand-card';
        card.textContent = brand;
        brandsGrid.appendChild(card);
    });
}

function renderAllProducts() {
    const filtered = filterProducts();
    const start = (currentPage - 1) * productsPerPage;
    const products = filtered.slice(start, start + productsPerPage);
    
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        productsGrid.appendChild(createProductCard(product));
    });
    
    // Show/hide load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (filtered.length > start + productsPerPage) {
        loadMoreBtn.style.display = 'block';
    } else {
        loadMoreBtn.style.display = 'none';
    }
    
    attachProductListeners();
}

function filterProducts() {
    const category = document.getElementById('categoryFilter').value;
    const brand = document.getElementById('brandFilter').value;
    const sort = document.getElementById('sortFilter').value;
    
    let filtered = premiumProducts;
    
    if (category) {
        filtered = filtered.filter(p => p.category === category);
    }
    
    if (brand) {
        filtered = filtered.filter(p => p.brand === brand);
    }
    
    // Sorting
    switch(sort) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
        case 'newest':
            filtered.sort((a, b) => b.id - a.id);
            break;
        default: // popular
            filtered.sort((a, b) => b.reviews - a.reviews);
    }
    
    return filtered;
}

function attachProductListeners() {
    // Wishlist buttons
    document.querySelectorAll('.product-wishlist').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.dataset.productId);
            toggleWishlist(productId);
        });
    });
    
    // Add to cart buttons
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.dataset.productId);
            addToCart(productId);
        });
    });
    
    // Buy now buttons
    document.querySelectorAll('.btn-buy-now').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.dataset.productId);
            addToCart(productId);
            openModal('cartModal');
        });
    });
}

// ============================================
// CART MANAGEMENT
// ============================================

function addToCart(productId) {
    const product = premiumProducts.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            productId,
            quantity: 1,
            price: product.price
        });
    }
    
    updateCartCount();
    saveCart();
    showToast(`${product.name} added to cart!`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    updateCartCount();
    updateCartDisplay();
    saveCart();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; padding: 20px;">Your cart is empty</p>';
        return;
    }
    
    let html = '<div style="max-height: 400px; overflow-y: auto;">';
    let total = 0;
    
    cart.forEach(item => {
        const product = premiumProducts.find(p => p.id === item.productId);
        const itemTotal = product.price * item.quantity;
        total += itemTotal;
        
        html += `
            <div style="display: flex; gap: 15px; padding: 15px; border-bottom: 1px solid var(--border-color); align-items: center;">
                <img src="${product.images && product.images[0] ? product.images[0] : '/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'}" 
                       alt="${product.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;" onerror="this.src='/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'">
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 5px;">${product.name}</div>
                    <div style="color: var(--text-secondary); font-size: 13px;">₹${product.price} × ${item.quantity}</div>
                </div>
                <div style="text-align: right; min-width: 80px;">
                    <div style="font-weight: 700; color: var(--primary-color); margin-bottom: 8px;">₹${itemTotal}</div>
                    <button data-product-id="${item.productId}" class="btn-remove-cart" style="padding: 6px 12px; background: var(--danger-color); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; font-weight: 700;">Remove</button>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    cartItems.innerHTML = html;
    
    // Update total
    document.getElementById('cartTotal').textContent = `₹${total}`;
    
    // Attach remove listeners
    document.querySelectorAll('.btn-remove-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(parseInt(btn.dataset.productId));
        });
    });
}

function saveCart() {
    localStorage.setItem('premiumCart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('premiumCart');
    cart = saved ? JSON.parse(saved) : [];
    updateCartCount();
}

// ============================================
// WISHLIST MANAGEMENT
// ============================================

function toggleWishlist(productId) {
    const product = premiumProducts.find(p => p.id === productId);
    
    if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
        showToast(`Removed from wishlist`, 'success');
    } else {
        wishlist.push(productId);
        showToast(`${product.name} added to wishlist!`, 'success');
    }
    
    updateWishlistCount();
    updateWishlistUI();
    saveWishlist();
}

function updateWishlistCount() {
    document.getElementById('wishlistCount').textContent = wishlist.length;
}

function updateWishlistUI() {
    document.querySelectorAll('.product-wishlist').forEach(btn => {
        const productId = parseInt(btn.dataset.productId);
        if (wishlist.includes(productId)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function saveWishlist() {
    localStorage.setItem('premiumWishlist', JSON.stringify(wishlist));
}

function loadWishlist() {
    const saved = localStorage.getItem('premiumWishlist');
    wishlist = saved ? JSON.parse(saved) : [];
    updateWishlistCount();
    updateWishlistUI();
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function setupSearch() {
    const searchInput = document.getElementById('premiumSearch');
    const suggestionsList = document.getElementById('searchSuggestions');
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        
        if (query.length < 2) {
            suggestionsList.classList.remove('active');
            return;
        }
        
        const suggestions = premiumProducts
            .filter(p => 
                p.name.toLowerCase().includes(query) ||
                p.brand.toLowerCase().includes(query) ||
                p.category.toLowerCase().includes(query)
            )
            .slice(0, 6);
        
        suggestionsList.innerHTML = '';
        suggestions.forEach(product => {
            const div = document.createElement('div');
            div.className = 'search-suggestion';
            div.textContent = product.name;
            div.addEventListener('click', () => {
                searchInput.value = product.name;
                performSearch();
            });
            suggestionsList.appendChild(div);
        });
        
        if (suggestions.length > 0) {
            suggestionsList.classList.add('active');
        }
    });
}

function performSearch() {
    // Search functionality - can be enhanced
    showToast('Search feature available', 'success');
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Navigation
    document.getElementById('cartBtn').addEventListener('click', () => {
        updateCartDisplay();
        openModal('cartModal');
    });
    
    document.getElementById('wishlistBtn').addEventListener('click', () => {
        openModal('wishlistModal');
    });
    
    document.getElementById('profileBtn').addEventListener('click', () => {
        document.getElementById('profileDropdown').classList.toggle('active');
    });
    
    // Auth
    document.getElementById('loginLink').addEventListener('click', (e) => {
        e.preventDefault();
        openModal('authModal');
        setAuthMode('login');
    });
    
    document.getElementById('adminLink').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'admin/index.html';
    });
    
    // Filters
    document.getElementById('categoryFilter').addEventListener('change', () => {
        currentPage = 1;
        renderAllProducts();
    });
    
    document.getElementById('brandFilter').addEventListener('change', () => {
        currentPage = 1;
        renderAllProducts();
    });
    
    document.getElementById('sortFilter').addEventListener('change', () => {
        currentPage = 1;
        renderAllProducts();
    });
    
    // Load more
    document.getElementById('loadMoreBtn').addEventListener('click', () => {
        currentPage++;
        renderAllProducts();
    });
    
    // Modals
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) closeModal(modal.id);
        });
    });
    
    // Newsletter
    document.getElementById('newsletterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Thank you for subscribing!', 'success');
        e.target.reset();
    });
    
    // Search
    setupSearch();
    
    // Theme
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // CTA Buttons
    document.getElementById('shopNowBtn').addEventListener('click', () => {
        document.getElementById('deals').scrollIntoView({ behavior: 'smooth' });
    });
}

// ============================================
// MODALS
// ============================================

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// ============================================
// THEME
// ============================================

function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('premiumTheme', newTheme);
    
    updateThemeIcon();
}

function updateThemeIcon() {
    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const icon = document.querySelector('#themeToggle i');
    if (theme === 'dark') {
        icon.className = 'fas fa-moon';
    } else {
        icon.className = 'fas fa-sun';
    }
}

function restoreTheme() {
    const saved = localStorage.getItem('premiumTheme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon();
}

// ============================================
// USER STATE
// ============================================

function restoreUserState() {
    loadCart();
    loadWishlist();
    restoreTheme();
    
    const saved = localStorage.getItem('premiumUser');
    if (saved) {
        currentUser = JSON.parse(saved);
        updateAuthUI();
    }
}

function updateAuthUI() {
    const loginLink = document.getElementById('loginLink');
    const ordersLink = document.getElementById('ordersLink');
    const logoutLink = document.getElementById('logoutLink');
    
    if (currentUser) {
        loginLink.style.display = 'none';
        ordersLink.style.display = 'block';
        logoutLink.style.display = 'block';
        document.getElementById('registerLink').style.display = 'none';
    } else {
        loginLink.style.display = 'block';
        ordersLink.style.display = 'none';
        logoutLink.style.display = 'none';
        document.getElementById('registerLink').style.display = 'block';
    }
}

function setAuthMode(mode) {
    const form = document.getElementById('authForm');
    const title = document.getElementById('authTitle');
    const nameField = document.getElementById('nameField');
    const tabs = document.querySelectorAll('.tab-btn');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    
    if (mode === 'login') {
        title.textContent = 'Login';
        nameField.style.display = 'none';
        tabs[0].classList.add('active');
    } else {
        title.textContent = 'Register';
        nameField.style.display = 'block';
        tabs[1].classList.add('active');
    }
}

// ============================================
// COUNTDOWN TIMER
// ============================================

function setupCountdownTimer() {
    function updateCountdown() {
        const now = new Date().getTime();
        const endOfDay = new Date(now).setHours(23, 59, 59, 999);
        const distance = endOfDay - now;
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// ============================================
// TOAST NOTIFICATION
// ============================================

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.section-premium').forEach(section => {
        observer.observe(section);
    });
}

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu')) {
        document.getElementById('profileDropdown').classList.remove('active');
    }
});

// Prevent body scroll on modal
document.querySelectorAll('.modal').forEach(modal => {
    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => closeModal(modal.id));
    }
});
