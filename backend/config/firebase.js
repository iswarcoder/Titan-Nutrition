// Firebase configuration for backend
// For development without Firebase, we'll use a mock setup
// Replace with actual Firebase config when ready

const fs = require('fs');
const path = require('path');

// Mock database for development - loads from file
let mockDb = {
  products: [],
  users: [],
  orders: [],
  carts: [],
  sessions: []
};

// Load mock data from file
const loadMockData = () => {
  try {
    const dataPath = path.join(__dirname, '..', 'mock-data.json');
    if (fs.existsSync(dataPath)) {
      const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
      mockDb = { ...mockDb, ...data };
      console.log('Mock data loaded successfully');
    }
  } catch (error) {
    console.log('Error loading mock data:', error.message);
  }
};

loadMockData();

let db = null;
let bucket = null;
let admin = null;

try {
  const firebaseAdmin = require('firebase-admin');
  const serviceAccount = require('./firebase-key.json');

  firebaseAdmin.initializeApp({
    credential: firebaseAdmin.credential.cert(serviceAccount),
    storageBucket: 'your-project.appspot.com'
  });

  admin = firebaseAdmin;
  db = admin.firestore();
  bucket = admin.storage().bucket();
} catch (error) {
  console.log('Firebase not configured, using mock data. Please set up Firebase credentials.');
  // Mock database for development
  db = {
    collection: (name) => ({
      get: async () => {
        const docs = mockDb[name] || [];
        const mapped = docs.map((data, index) => ({
          id: data.id || index.toString(),
          data: () => data
        }));
        return {
          docs: mapped,
          forEach: (cb) => mapped.forEach(cb)
        };
      },
      add: async (data) => {
        const id = Date.now().toString();
        const doc = { id, ...data };
        if (!mockDb[name]) mockDb[name] = [];
        mockDb[name].push(doc);
        return { id };
      },
      doc: (id) => ({
        get: async () => {
          const docs = mockDb[name] || [];
          const doc = docs.find(d => d.id === id);
          return {
            exists: !!doc,
            data: () => doc || {}
          };
        },
        set: async (data) => {
          if (!mockDb[name]) mockDb[name] = [];
          const docs = mockDb[name];
          const index = docs.findIndex(d => d.id === id);
          const doc = { id, ...data };
          if (index > -1) {
            docs[index] = doc;
          } else {
            docs.push(doc);
          }
          return { id };
        },
        update: async (data) => {
          const docs = mockDb[name] || [];
          const index = docs.findIndex(d => d.id === id);
          if (index > -1) {
            docs[index] = { ...docs[index], ...data };
          }
        },
        delete: async () => {
          const docs = mockDb[name] || [];
          const index = docs.findIndex(d => d.id === id);
          if (index > -1) {
            docs.splice(index, 1);
          }
        }
      }),
      where: (field, op, value) => ({
        get: async () => {
          const docs = mockDb[name] || [];
          const filtered = docs.filter(doc => {
            switch(op) {
              case '==': return doc[field] === value;
              case '>=': return doc[field] >= value;
              case '<=': return doc[field] <= value;
              default: return true;
            }
          });
          const mapped = filtered.map(doc => ({ id: doc.id, data: () => doc }));
          return { docs: mapped, forEach: (cb) => mapped.forEach(cb) };
        },
        orderBy: (field) => ({
          get: async () => {
            const docs = mockDb[name] || [];
            const sorted = [...docs].sort((a, b) => {
              if (a[field] < b[field]) return -1;
              if (a[field] > b[field]) return 1;
              return 0;
            });
            const mapped = sorted.map(doc => ({ id: doc.id, data: () => doc }));
            return { docs: mapped, forEach: (cb) => mapped.forEach(cb) };
          }
        })
      })
    })
  };
}

module.exports = { db, bucket, admin };