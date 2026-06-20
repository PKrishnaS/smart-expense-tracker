# Smart Expense Tracker

A full-stack MERN application for tracking personal income and expenses, with budget alerts, category breakdowns, and a monthly spending dashboard.

**Stack:** React (Vite) + Tailwind CSS · Node.js + Express · MongoDB + Mongoose · JWT Auth · Chart.js

---

## Folder Structure

```
smart-expense-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # register, login
│   │   ├── transactionController.js
│   │   ├── budgetController.js
│   │   └── profileController.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   └── errorMiddleware.js     # centralized error handling
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Budget.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── budgetRoutes.js
│   │   └── profileRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── BudgetAlert.jsx
│   │   │   ├── TransactionModal.jsx
│   │   │   └── ConfirmDialog.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── Budget.jsx
│   │   │   └── Profile.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── utils/
│   │   │   ├── api.js             # axios instance + interceptors
│   │   │   └── helpers.js         # formatting, categories, colors
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Features

- JWT-based register/login with hashed passwords (bcrypt)
- Add, edit, delete income and expense transactions
- Dashboard with total balance, monthly income/expense, budget status
- Category-wise pie chart (Chart.js) for the current month's expenses
- 6-month income vs. expense trend bar chart
- Monthly budget setting with live progress bar
- Budget alerts (near-limit and over-budget banners)
- Editable user profile (name, email, currency, password change)
- Dark mode with persisted preference
- Fully responsive (mobile drawer navigation, adaptive grids)
- Toast notifications for every action (success and error states)
- Loading states on every async view

---

## Backend APIs

| Method | Endpoint                  | Description                          | Protected |
|--------|----------------------------|---------------------------------------|-----------|
| POST   | `/api/auth/register`       | Create a new user                     | No        |
| POST   | `/api/auth/login`          | Authenticate and receive JWT          | No        |
| GET    | `/api/transactions`        | List transactions (supports filters)  | Yes       |
| GET    | `/api/transactions/summary`| Aggregated totals for dashboard/charts| Yes       |
| POST   | `/api/transactions`        | Create a transaction                  | Yes       |
| PUT    | `/api/transactions/:id`    | Update a transaction                  | Yes       |
| DELETE | `/api/transactions/:id`    | Delete a transaction                  | Yes       |
| GET    | `/api/budget`               | Get budget + current spending status  | Yes       |
| POST   | `/api/budget`               | Set/update monthly budget             | Yes       |
| GET    | `/api/profile`              | Get current user's profile            | Yes       |
| PUT    | `/api/profile`              | Update profile / change password      | Yes       |

> `GET /api/transactions/summary` was added beyond the original spec — it powers the dashboard charts with server-side aggregation instead of shipping every transaction to the browser.

All protected routes require an `Authorization: Bearer <token>` header.

---

## Database Models

**User**
```js
{ name: String, email: String (unique), password: String (hashed), currency: String }
```

**Transaction**
```js
{ userId: ObjectId, type: "income" | "expense", amount: Number, category: String, description: String, date: Date }
```

**Budget**
```js
{ userId: ObjectId (unique), monthlyBudget: Number }
```

> Budget is one record per user (current month's budget), not a per-month history. If you need historical budgets per month, add a `month`/`year` field to the schema.

---

## Installation & Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart-expense-tracker
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=30d
CLIENT_URL=http://localhost:5173
```

Run the backend:
```bash
npm run dev      # development with nodemon
npm start        # production
```
Server runs on `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Run the frontend:
```bash
npm run dev
```
App runs on `http://localhost:5173`.

### 3. Open the app
Visit `http://localhost:5173`, register a new account, and start adding transactions.

---

## Production Build

```bash
# Frontend
cd frontend
npm run build       # outputs to frontend/dist
npm run preview     # preview the production build locally

# Backend
cd backend
npm start
```

Deploy `frontend/dist` to any static host (Vercel, Netlify) and the backend to any Node host (Render, Railway, EC2). Set `CLIENT_URL` on the backend to your deployed frontend URL, and `VITE_API_URL` on the frontend to your deployed backend's `/api` URL.

---

## Notes on Design Choices

- **Password security:** passwords are hashed with bcrypt before saving; the password field is excluded from queries by default (`select: false`) and only pulled in explicitly during login/password-change.
- **Auth flow:** JWT is stored in `localStorage` and attached via an axios request interceptor. A response interceptor auto-logs-out the user on a 401 (expired/invalid token).
- **Budget alerts:** computed server-side in `GET /api/budget` — `isNearLimit` (80–99% of budget used) and `isExceeded` (over 100%) flags are returned alongside the numbers, and the frontend renders a banner accordingly.
- **One quote, one currency:** the user's preferred currency (set in Profile) is used for all formatted amounts across the app.
