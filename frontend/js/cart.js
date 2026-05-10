// Cart functionality with Firebase/LocalStorage fallback
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Load cart from storage
function loadCart() {
  updateCartCount();
}

// Add to cart
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      quantity: 1
    });
  }
  
  saveCart();
  updateCartCount();
  showToast('Added to cart!', 'success');
}

// Remove from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartCount();
  if (document.getElementById('cartModal').style.display === 'block') {
    openCartModal();
  }
}

// Update cart item quantity
function updateCartQuantity(productId, newQuantity) {
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }
  
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity = newQuantity;
    saveCart();
    updateCartCount();
    if (document.getElementById('cartModal').style.display === 'block') {
      openCartModal();
    }
  }
}

// Save cart to storage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Update cart count in navbar
function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;
}

// Open cart modal
function openCartModal() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty</p>';
    cartTotal.textContent = '0';
    document.getElementById('checkoutBtn').style.display = 'none';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image || '/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'}" alt="${item.name}" onerror="this.src='/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>₹${item.price}</p>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn" onclick="updateCartQuantity('${item.id}', ${item.quantity - 1})">-</button>
          <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateCartQuantity('${item.id}', parseInt(this.value))">
          <button class="quantity-btn" onclick="updateCartQuantity('${item.id}', ${item.quantity + 1})">+</button>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total;
    document.getElementById('checkoutBtn').style.display = 'block';
  }
  
  openModal('cartModal');
}

// Handle checkout
function handleCheckout() {
  if (!auth.currentUser && auth.currentUser !== null) {
    showToast('Please login to checkout', 'warning');
    openAuthModal('login');
    return;
  }
  
  if (cart.length === 0) {
    showToast('Your cart is empty', 'warning');
    return;
  }
  
  // For demo purposes, just show success message
  showToast('Order placed successfully! (Demo mode)', 'success');
  cart = [];
  saveCart();
  updateCartCount();
  closeModal('cartModal');
}

// Buy now
function buyNow(productId) {
  addToCart(productId);
  openCartModal();
}