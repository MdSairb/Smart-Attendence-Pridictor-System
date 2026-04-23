# 📅 Smart Attendance Predictor — MERN Stack

> Project by **Md Sarib** | Roll: 2024-308-005 | BTCSE Section E

---

## 🏗️ Project Structure

```
smart-attendance/
├── backend/              ← Express + MongoDB API
│   ├── controllers/      ← Business logic
│   ├── middleware/       ← JWT auth middleware
│   ├── models/           ← Mongoose models
│   ├── routes/           ← API routes
│   ├── .env              ← Environment variables
│   ├── package.json
│   └── server.js         ← Entry point
│
├── frontend/             ← React (Vite) app
│   ├── src/
│   │   ├── components/   ← Reusable UI components
│   │   ├── context/      ← AuthContext (global state)
│   │   ├── pages/        ← Dashboard, Subjects, Predictor, Login, Register
│   │   └── utils/        ← API client, attendance calculations
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## ⚙️ Prerequisites

Make sure you have these installed:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| npm | v8+ | comes with Node.js |
| MongoDB | v6+ | https://www.mongodb.com/try/download/community |

---

## 🚀 Setup & Run (Step by Step)

### Step 1 — Install MongoDB
Download and install MongoDB Community Edition from:
https://www.mongodb.com/try/download/community

Start MongoDB service:
```bash
# On Windows (run as Administrator)
net start MongoDB

# On macOS
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

---

### Step 2 — Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# The .env file is already configured. Edit it if needed:
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/smart_attendance
# JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Start backend in development mode (with auto-reload)
npm run dev

# OR start in production mode
npm start
```

✅ Backend will run at: **http://localhost:5000**

---

### Step 3 — Setup Frontend

Open a **new terminal window**:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start frontend dev server
npm run dev
```

✅ Frontend will run at: **http://localhost:5173**

---

### Step 4 — Open the App

Open your browser and go to:
```
http://localhost:5173
```

1. Click **Register** to create your account
2. Fill in your name, email, roll number, section, branch
3. Start adding subjects and tracking attendance!

---

## 🔌 API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/update` | Update profile |

### Subjects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subjects` | Get all subjects |
| POST | `/api/subjects` | Add a subject |
| PUT | `/api/subjects/:id` | Update subject |
| DELETE | `/api/subjects/:id` | Delete subject |
| POST | `/api/subjects/:id/mark` | Mark present/absent |
| GET | `/api/subjects/:id/logs` | Get attendance logs |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance/summary` | Overall + subject summary |
| POST | `/api/attendance/predict` | Predict future attendance |

---

## 🧠 Features

- 🔐 JWT Authentication (Register / Login)
- 📊 Dashboard with overall attendance stats
- 📚 Subject-wise attendance tracking
- ✅ Mark Present / Absent with one click
- 📋 Attendance history logs per subject
- 🔮 Future attendance predictor with sliders
- 📈 Projection chart (Line graph)
- 🟢 Safe / 🟡 At Risk / 🔴 Critical status
- ⚠️ Auto alerts for low attendance
- 📉 Classes needed to recover calculator
- 🛌 "Can bunk" calculator when safe

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6 |
| State | React Context API |
| Charts | Chart.js, react-chartjs-2 |
| HTTP | Axios |
| Notifications | react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |

---

## 🔧 Troubleshooting

**MongoDB not connecting?**
```bash
# Check if MongoDB is running
mongosh
# If it connects, MongoDB is working fine
```

**Port already in use?**
```bash
# Change PORT in backend/.env
PORT=5001
```

**CORS errors?**
Make sure backend is running on port 5000 and frontend on 5173.
The Vite proxy is already configured in `vite.config.js`.

**npm install fails?**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

---

## 📦 Build for Production

```bash
# Build frontend
cd frontend
npm run build
# Output goes to frontend/dist/

# Run backend in production
cd backend
NODE_ENV=production npm start
```

---

## 👤 Author

- **Name:** Md Sarib
- **Roll Number:** 2024-308-005
- **Course:** BTCSE (LE)
- **Section:** E
