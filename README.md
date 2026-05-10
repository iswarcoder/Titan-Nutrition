# Supplement eCommerce Website

A full-stack eCommerce website for supplements built with HTML, CSS, JavaScript, Node.js, Express, and Firebase.

## Features

- Modern responsive UI inspired by Amazon/Flipkart
- User authentication with Firebase
- Product catalog with categories
- Shopping cart and wishlist
- Admin panel for product management
- Firebase Firestore for database
- Firebase Storage for images

## Setup Instructions

### 1. Firebase Setup

1. Create a new Firebase project at https://console.firebase.google.com/
2. Enable the following services:
   - Authentication (Email/Password and Google Sign-in)
   - Firestore Database
   - Storage
3. Go to Project Settings > Service Accounts
4. Generate a new private key and download the JSON file
5. Rename the downloaded file to `firebase-key.json` and place it in `backend/config/`
6. Copy `.env.example` to `.env` and fill in your Firebase credentials
7. Update `firebase/firebase-config.js` with your Firebase config from Project Settings > General

### 2. Backend Setup

```bash
cd backend
npm install
npm start
```

The server will run on http://localhost:5000

### 3. Frontend Setup

Open `frontend/index.html` in your browser or serve it with a local server.

### 4. Admin Setup

1. Create an admin user in Firebase Authentication
2. In Firestore, update the user's document to include `role: 'admin'`
3. Access the admin panel at `admin/index.html`

## Project Structure

```
├── frontend/           # Client-side code
│   ├── index.html      # Main page
│   ├── css/           # Stylesheets
│   ├── js/            # JavaScript files
│   └── images/        # Static images
├── backend/           # Server-side code
│   ├── server.js      # Express server
│   ├── routes/        # API routes
│   ├── config/        # Firebase config
│   └── middleware/    # Auth middleware
├── firebase/          # Firebase config
├── admin/            # Admin panel
└── README.md         # Documentation
```

## API Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Add new product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)
- `GET /api/users/:uid` - Get user profile
- `PUT /api/users/:uid` - Update user profile
- `GET /api/orders/:uid` - Get user orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order status
- `GET /api/cart/:uid` - Get user cart
- `PUT /api/cart/:uid` - Update user cart
- `DELETE /api/cart/:uid` - Clear user cart

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage
- **Styling**: Custom CSS with responsive design

## Features

### User Features
- Browse products by category
- Search and filter products
- Add products to cart and wishlist
- User authentication (login/register)
- Google Sign-in
- View order history
- Responsive design for all devices

### Admin Features
- Add, edit, delete products
- Upload product images
- Manage orders and order status
- View dashboard analytics
- Manage user roles

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.