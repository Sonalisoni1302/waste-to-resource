# ♻️ Waste-to-Resource Marketplace

**A full-stack circular economy platform connecting households and businesses with recyclers and industries to trade reusable waste materials.**

## 📖 The Problem

Tons of reusable waste — plastics, metals, e-waste, paper, textiles — end up in landfills every year, not because they can't be recycled, but because there's no simple way to connect the people who have it (households, small businesses) with the people who want it (recyclers, industries that rely on recycled raw material). Waste generators don't know who wants what, and recyclers waste time and money sourcing usable material through informal, inefficient channels.

## 💡 The Solution

**Waste-to-Resource** is a marketplace that closes that gap. Sellers list their reusable waste with photos, quantity, and location; buyers search and filter listings by material type and proximity; and the platform manages the entire transaction — from purchase request to completion — so both sides can trade with confidence instead of relying on word-of-mouth or informal deals.

## ⚙️ How It Works

```
   1. LIST                    2. MATCH                   3. TRADE
┌───────────────┐       ┌───────────────┐        ┌───────────────────┐
│ Seller uploads│       │ Buyer searches │        │ Buyer sends request│
│ waste photo + │  ───▶ │ & filters by   │  ───▶  │ → Seller accepts   │
│ details       │       │ type/location  │        │ → transaction done │
└───────────────┘       └───────────────┘        └───────────────────┘
```

1. **List** — A seller creates a listing with photos, waste type, quantity, price, and location.
2. **Match** — A buyer browses or filters listings by material type, price, or proximity to find what they need.
3. **Trade** — The buyer sends a purchase request; the seller accepts or rejects it; the platform tracks the transaction through to completion.

## 🚀 Features

### 🔐 Authentication & Access Control
- Secure registration and login with JWT-based authentication
- Role-based access control across three roles: **Seller**, **Buyer**, **Admin**
- Password hashing with bcrypt

### 📦 Seller Tools
- Create waste listings with image upload (Cloudinary)
- Edit and delete own listings
- Track transaction status per listing
- View listing performance analytics

### 🛒 Buyer Tools
- Browse and search available listings
- Advanced filtering by waste type, price, and location
- Send purchase requests to sellers
- View full transaction history

### 🛠️ Admin Panel
- Manage users across all roles
- Moderate and remove inappropriate listings
- View platform-wide statistics and analytics

### 🔄 Transaction Lifecycle
Every purchase moves through a clear state machine:

```
Buyer sends request → pending → Seller accepts/rejects → accepted → completed
```

## 🧠 AI-Powered Waste Classification *(in progress)*

An `ai-service` module is being built to automatically classify a waste listing's material type (plastic, metal, e-waste, paper, organic, etc.) from an uploaded photo, so sellers get an instant, accurate category suggestion instead of manually tagging listings.

- **Planned approach**: FastAPI service exposing a `/classify` endpoint, backed by a pretrained image classification model
- **Integration**: The Express backend will call this service when a listing image is uploaded and pre-fill the suggested category
- **Status**: 🚧 Not yet integrated into the main app flow — actively in development

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React.js, React Router, Axios, Context API, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose |
| **AI Service** | Python, FastAPI *(in progress)* |
| **Auth** | JWT, bcrypt |
| **File Uploads** | Multer, Cloudinary |
| **Validation** | Express Validator |

## 📁 Project Structure

```
waste-to-resource/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── ai-service/              # Waste image classification (in progress)
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js v16+
- MongoDB (local instance or Atlas)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/Sonalisoni1302/waste-to-resource.git
cd waste-to-resource
```

### 2. Set up the backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in your environment variables (see below)
npm run dev
```

### 3. Set up the frontend
```bash
cd frontend
npm install
cp .env.example .env
# Fill in your environment variables (see below)
npm start
```

### 4. Set up MongoDB
- Ensure MongoDB is running locally, or use a MongoDB Atlas connection string
- The app will create a `waste2resource` database automatically on first run

### Environment Variables

**Backend (`.env`)**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/waste2resource
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

**Frontend (`.env`)**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

> **Note:** A default admin account is created via the backend seed script (`npm run seed`, if configured) rather than hardcoded credentials — check `backend/utils/` for the seeding logic before running in any shared environment.

## 📊 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in a user |
| GET | `/api/auth/me` | Get current authenticated user |

### Listings
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/listings` | Get all listings |
| POST | `/api/listings` | Create a new listing *(Seller)* |
| GET | `/api/listings/:id` | Get a single listing's details |
| PUT | `/api/listings/:id` | Update a listing *(Seller)* |
| DELETE | `/api/listings/:id` | Delete a listing *(Seller/Admin)* |

### Transactions
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/transactions` | Create a purchase request *(Buyer)* |
| GET | `/api/transactions` | Get the current user's transactions |
| PUT | `/api/transactions/:id` | Update a transaction's status |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/stats` | Get platform-wide statistics |
| DELETE | `/api/admin/listings/:id` | Remove a listing |

A full Postman collection is available in [`POSTMAN_COLLECTION.json`](./POSTMAN_COLLECTION.json).

## 🧪 Development

**Run tests**
```bash
cd backend && npm test
cd frontend && npm test
```

**Build for production**
```bash
cd frontend && npm run build
```

## 🗺️ Roadmap

- [ ] Integrate AI-based waste image classification into the listing flow
- [ ] Add price suggestion based on historical listing data
- [ ] Location-based buyer-seller matching
- [ ] Email/push notifications on transaction status changes
- [ ] Deploy live demo (frontend + backend)

## 🤝 Contributing

Contributions are welcome!
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Open a pull request

## 📝 License

This project is licensed under the [MIT License](./LICENSE).

## 📞 Contact

Built by [Sonali Soni](https://github.com/Sonalisoni1302) — feel free to open an issue or reach out for questions or collaboration.
