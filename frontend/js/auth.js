// Firebase Configuration
// Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "demo-api-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project-id",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "demo-app-id"
};

// Initialize Firebase
let auth = null;
let db = null;
let storage = null;

try {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
  storage = firebase.storage();
} catch (error) {
  console.log('Firebase not configured, using mock setup for development');
  // Mock Firebase for development
  auth = {
    onAuthStateChanged: (callback) => callback(null),
    signInWithEmailAndPassword: async () => ({ user: { uid: 'demo-user', email: 'demo@example.com' } }),
    createUserWithEmailAndPassword: async () => ({ user: { uid: 'demo-user', email: 'demo@example.com' } }),
    signInWithPopup: async () => ({ user: { uid: 'demo-user', email: 'demo@example.com' } }),
    signOut: async () => {},
    currentUser: null
  };
  
  db = {
    collection: (name) => ({
      get: async () => ({ docs: [] }),
      add: async (data) => ({ id: Date.now().toString() }),
      doc: (id) => ({
        get: async () => ({ exists: false, data: () => ({}) }),
        update: async (data) => {},
        delete: async () => {}
      }),
      where: () => ({
        get: async () => ({ docs: [] }),
        orderBy: () => ({
          get: async () => ({ docs: [] })
        })
      })
    })
  };
  
  storage = {
    ref: () => ({
      child: () => ({
        put: async () => ({ ref: { getDownloadURL: async () => 'demo-image-url' } })
      })
    })
  };
}

// Auth state observer
auth.onAuthStateChanged((user) => {
  if (user) {
    // User is signed in
    updateUIForLoggedInUser(user);
  } else {
    // User is signed out
    updateUIForLoggedOutUser();
  }
});

// Update UI for logged in user
function updateUIForLoggedInUser(user) {
  document.getElementById('loginBtn').style.display = 'none';
  document.getElementById('registerBtn').style.display = 'none';
  document.getElementById('profileBtn').style.display = 'block';
  document.getElementById('ordersBtn').style.display = 'block';
  document.getElementById('logoutBtn').style.display = 'block';
  
  // Check if user is admin
  checkAdminStatus(user.uid);
}

// Update UI for logged out user
function updateUIForLoggedOutUser() {
  document.getElementById('loginBtn').style.display = 'block';
  document.getElementById('registerBtn').style.display = 'block';
  document.getElementById('profileBtn').style.display = 'none';
  document.getElementById('ordersBtn').style.display = 'none';
  document.getElementById('logoutBtn').style.display = 'none';
  document.getElementById('adminBtn').style.display = 'none';
}

// Check if user is admin
async function checkAdminStatus(uid) {
  try {
    const userDoc = await db.collection('users').doc(uid).get();
    if (userDoc.exists && userDoc.data().role === 'admin') {
      document.getElementById('adminBtn').style.display = 'block';
    }
  } catch (error) {
    console.error('Error checking admin status:', error);
  }
}

// Login function
async function login(email, password) {
  try {
    await auth.signInWithEmailAndPassword(email, password);
    closeModal('authModal');
    showToast('Login successful!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Register function
async function register(name, email, password) {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    await db.collection('users').doc(userCredential.user.uid).set({
      name: name,
      email: email,
      role: 'user',
      createdAt: new Date().toISOString()
    });
    closeModal('authModal');
    showToast('Registration successful!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Google login
async function loginWithGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    const result = await auth.signInWithPopup(provider);
    const user = result.user;
    
    // Check if user exists in database
    const userDoc = await db.collection('users').doc(user.uid).get();
    if (!userDoc.exists) {
      await db.collection('users').doc(user.uid).set({
        name: user.displayName,
        email: user.email,
        role: 'user',
        createdAt: new Date().toISOString()
      });
    }
    
    closeModal('authModal');
    showToast('Login successful!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Logout function
function logout() {
  auth.signOut();
  showToast('Logged out successfully!', 'success');
}

// Forgot password
async function resetPassword(email) {
  try {
    await auth.sendPasswordResetEmail(email);
    showToast('Password reset email sent!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}