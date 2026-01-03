# GoldBook

> Professional Gold & Jewellery Accounting System for Indian Manufacturers and Wholesalers

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)

## Overview

GoldBook is a comprehensive, mobile-first accounting and inventory management system designed specifically for the gold and silver jewellery industry in India. It manages party-wise account balances, metal transactions, and bill generation with precision calculations.

### Key Features

- **Party Account Management** - Each dealer/party has independent running balances (fine gold, fine silver, cash)
- **Live Metal Rates** - Daily gold (24K per 10g) and silver (per kg) rate tracking
- **Precise Calculations** - Fine weight, purity, and GST calculations using decimal.js for accuracy
- **Entry Management** - Give/take entries affecting party balances
- **Mobile-First UI** - Elegant dark theme with gold accents, responsive design
- **Reports** - Outstanding balances, stock summary, daily reports

## Tech Stack

### Backend
- **Node.js** with ES Modules
- **Express.js** - REST API
- **MongoDB** with Mongoose 8
- **JWT** Authentication
- **decimal.js** - Precision arithmetic

### Frontend
- **React 18** with Vite 7
- **Tailwind CSS v4** 
- **React Router v6**
- **Recharts** - Charts
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd goldbook
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment**
   ```bash
   # Edit .env file
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/goldbook
   JWT_SECRET=your_secret_key_here
   ```

4. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Seed Sample Data** (optional)
   ```bash
   cd backend
   npm run seed
   ```

3. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

4. **Start Frontend** (in new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

5. **Access the Application**
   - Frontend: http://localhost:5173
   - API: http://localhost:5000

### Demo Credentials
```
Email: rajesh@goldbook.com
Password: password123
```

## Project Structure

```
goldbook/
├── backend/
│   ├── config/          # Database & constants
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helpers
│   ├── seeds/           # Sample data
│   └── server.js        # Entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI
│   │   ├── context/     # React Context
│   │   ├── pages/       # Route pages
│   │   ├── services/    # API client
│   │   ├── utils/       # Helpers
│   │   └── App.jsx      # Main app
│   └── index.html
│
└── README.md
```

## API Endpoints

| Module | Endpoints |
|--------|-----------|
| Auth | `POST /api/auth/login`, `POST /api/auth/register` |
| Shop | `GET /api/shop`, `PUT /api/shop` |
| Rates | `GET /api/rates`, `POST /api/rates` |
| Dealers | `GET /api/dealers`, `POST /api/dealers`, `GET /api/dealers/:id/account` |
| Products | CRUD `/api/products` |
| Entries | `GET /api/entries`, `POST /api/entries`, `POST /api/entries/:id/finalize` |
| Reports | `GET /api/reports/dashboard`, `/outstanding`, `/stock` |

## Fine Weight Calculation

```
Fine Weight = Net Weight × (Purity / 100)

Example (22K Gold):
10g net weight × (91.67 / 100) = 9.167g fine weight
```

## Balance Convention

| Balance | Meaning |
|---------|---------|
| Positive Fine Gold | We owe them gold |
| Negative Fine Gold | They owe us gold |
| Positive Cash | They owe us money |
| Negative Cash | We owe them money |

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

For issues or feature requests, please open a GitHub issue.

---

Built with ❤️ for Indian Jewellers
