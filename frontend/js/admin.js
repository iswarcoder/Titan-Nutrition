// Admin functionality
let isAdmin = false;

// Check if current user is admin
auth.onAuthStateChanged(async (user) => {
  if (user) {
    try {
      const userDoc = await db.collection('users').doc(user.uid).get();
      isAdmin = userDoc.exists && userDoc.data().role === 'admin';
      updateAdminUI();
    } catch (error) {
      console.error('Error checking admin status:', error);
      isAdmin = false;
    }
  } else {
    isAdmin = false;
    updateAdminUI();
  }
});

// Update admin UI
function updateAdminUI() {
  const adminBtn = document.getElementById('adminBtn');
  if (isAdmin) {
    adminBtn.style.display = 'block';
    adminBtn.addEventListener('click', openAdminPanel);
  } else {
    adminBtn.style.display = 'none';
  }
}

// Open admin panel
function openAdminPanel() {
  // For now, redirect to admin page (you can create a separate admin.html)
  window.location.href = 'admin/index.html';
}

// Admin functions (to be used in admin panel)
async function addProduct(productData) {
  try {
    const docRef = await db.collection('products').add({
      ...productData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    showToast('Product added successfully!', 'success');
    return docRef.id;
  } catch (error) {
    showToast('Error adding product: ' + error.message, 'error');
    throw error;
  }
}

async function updateProduct(productId, productData) {
  try {
    await db.collection('products').doc(productId).update({
      ...productData,
      updatedAt: new Date().toISOString()
    });
    showToast('Product updated successfully!', 'success');
  } catch (error) {
    showToast('Error updating product: ' + error.message, 'error');
    throw error;
  }
}

async function deleteProduct(productId) {
  try {
    await db.collection('products').doc(productId).delete();
    showToast('Product deleted successfully!', 'success');
  } catch (error) {
    showToast('Error deleting product: ' + error.message, 'error');
    throw error;
  }
}

async function uploadProductImage(file) {
  try {
    const storageRef = storage.ref();
    const imageRef = storageRef.child(`products/${Date.now()}_${file.name}`);
    const snapshot = await imageRef.put(file);
    const downloadURL = await snapshot.ref.getDownloadURL();
    return downloadURL;
  } catch (error) {
    showToast('Error uploading image: ' + error.message, 'error');
    throw error;
  }
}