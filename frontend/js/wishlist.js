// Wishlist functionality with localStorage
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

// Load wishlist from localStorage
function loadWishlist() {
  updateWishlistUI();
}

// Toggle wishlist
function toggleWishlist(productId) {
  const index = wishlist.indexOf(productId);
  const btn = document.querySelector(`.wishlist-btn[data-id="${productId}"]`);
  
  if (index > -1) {
    wishlist.splice(index, 1);
    btn.classList.remove('wishlist-active');
    showToast('Removed from wishlist', 'success');
  } else {
    wishlist.push(productId);
    btn.classList.add('wishlist-active');
    showToast('Added to wishlist!', 'success');
  }
  
  saveWishlist();
}

// Save wishlist to localStorage
function saveWishlist() {
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

// Update wishlist UI
function updateWishlistUI() {
  wishlist.forEach(productId => {
    const btn = document.querySelector(`.wishlist-btn[data-id="${productId}"]`);
    if (btn) {
      btn.classList.add('wishlist-active');
    }
  });
}

// Open wishlist (you can add a wishlist page later)
function openWishlist() {
  // For now, just filter products to show wishlist items
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));
  displayProducts(wishlistProducts);
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}