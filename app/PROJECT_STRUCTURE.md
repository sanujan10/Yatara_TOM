# Project Structure

```
yatara/
├── backend/                 # Node.js/Express API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeder/
│   ├── tests/
│   ├── utils/
│   ├── package.json
│   └── server.js
│
├── frontend/                # React Web Application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── app/                     # React Native Mobile Application
│   ├── src/
│   │   ├── screens/         # Screen components by role
│   │   │   ├── auth/        # SignIn, SignUp
│   │   │   ├── customer/    # Customer screens
│   │   │   ├── staff/       # Staff screens
│   │   │   └── admin/       # Admin screens
│   │   ├── components/      # Reusable UI components
│   │   │   └── ui/          # Button, Card, Input, Table
│   │   ├── navigation/      # Navigation setup
│   │   ├── services/        # API integration
│   │   ├── context/         # Global state (Auth)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── utils/           # Utility functions
│   │   └── styles/          # Theme and constants
│   ├── assets/              # Images, icons, fonts
│   ├── App.jsx              # Root component
│   ├── index.js             # Entry point
│   ├── app.json             # Expo configuration
│   ├── package.json
│   ├── README.md
│   ├── API_GUIDE.md
│   └── DEVELOPMENT_GUIDE.md
│
├── data/                    # Sample data
│   ├── packages.json
│   └── vehicles.json
│
├── DESIGN_SYSTEM.md         # Design guidelines
├── DEVELOPMENT_WORKFLOW.md  # Development process
├── MASTER_PROMPT_AND_WORKFLOW.md
└── README.md
```

## 📦 Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT + bcryptjs
- **Testing**: Jest

### Frontend (Web)
- **Framework**: React 19.2.4
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

### Mobile App
- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Bottom Tabs + Stack)
- **State Management**: Context API
- **HTTP Client**: Axios
- **Storage**: AsyncStorage
- **UI Components**: Custom components + Vector Icons
- **Toast Notifications**: react-native-toast-message

## 🔄 Data Flow

```
Backend API (Node.js + MongoDB)
        ↓
├── Frontend Web (React + Vite)
│
└── Mobile App (React Native + Expo)
```

Both frontend and mobile app connect to the same backend API using HTTP/REST.

## 👥 User Roles

1. **Customer**
   - Browse packages
   - Make bookings
   - View my bookings
   - Manage profile

2. **Staff**
   - View all bookings
   - Manage bookings
   - View customers
   - Manage vehicles

3. **Admin**
   - Full system management
   - User management
   - View analytics/profit
   - All staff functions

## 📱 Platform Availability

| Feature | Web | Mobile |
|---------|-----|--------|
| Authentication | ✅ | ✅ |
| Bookings | ✅ | ✅ |
| Packages | ✅ | ✅ |
| Vehicles | ✅ | ⏳ |
| Users | ✅ | ⏳ |
| Reports | ✅ | ⏳ |
| Admin Panel | ✅ | ⏳ |

✅ = Available | ⏳ = Coming Soon

## 🚀 Getting Started

### Quick Setup

```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev

# Terminal 2: Frontend Web
cd frontend
npm install
npm run dev

# Terminal 3: Mobile App
cd app
npm install
npm start
```

Access:
- **Web**: http://localhost:5173
- **API**: http://localhost:5000/api
- **Mobile**: Scan QR code with Expo Go

## 📖 Documentation

- [API Integration Guide](app/API_GUIDE.md)
- [Development Guide](app/DEVELOPMENT_GUIDE.md)
- [Development Workflow](DEVELOPMENT_WORKFLOW.md)
- [Design System](DESIGN_SYSTEM.md)

## 🤝 Contributing

All platforms follow the same development workflow and coding standards.
