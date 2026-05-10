// Firebase configuration for frontend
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