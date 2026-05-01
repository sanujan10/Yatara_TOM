# Yatara Mobile App

Mobile application for Yatara Tour Operator Management System built with React Native and Expo.

## 📱 Features

- User authentication (Customer, Staff, Admin)
- Vehicle management
- Booking management
- Package browsing
- Profit tracking
- Real-time notifications
- Offline support

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI

### Installation

```bash
# Install dependencies
npm install

# Start the app
npm start
```

### Running on Devices

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## 📁 Project Structure

```
app/
├── src/
│   ├── screens/          # App screens (Auth, Dashboard, etc.)
│   ├── components/       # Reusable components
│   ├── navigation/       # Navigation configuration
│   ├── services/         # API services
│   ├── context/          # React Context for state management
│   ├── utils/            # Utility functions
│   ├── hooks/            # Custom React hooks
│   └── styles/           # Global styles and theme
├── assets/               # Images, icons, fonts
├── app.json              # Expo configuration
├── App.jsx               # Root component
├── index.js              # Entry point
└── package.json
```

## 🔌 API Integration

The app connects to the backend API running at:
```
http://localhost:5000/api
```

Configure the API URL in `src/services/api.js`

## 🎨 Design System

The mobile app follows the same design system as the website:
- **Color Scheme**: Consistent with web version
- **Typography**: Responsive text sizing
- **Components**: Reusable across screens
- **Navigation**: Tab-based + Stack navigation

## 👥 User Roles

1. **Customer** - Book packages, view bookings, manage profile
2. **Staff** - Manage bookings, view customers, manage vehicles
3. **Admin** - Full system management, analytics, user management

## 🔐 Authentication

JWT-based authentication shared with backend:
- Login credentials validated against backend
- Tokens stored securely in AsyncStorage
- Auto-refresh token handling

## 📦 Build for Production

```bash
# Build for iOS
expo build:ios

# Build for Android
expo build:android
```

## 🧪 Testing

```bash
npm test
```

## 📝 Development Notes

- Uses Expo for easy development and testing
- Can be ejected to use vanilla React Native
- Supports web, iOS, and Android platforms
- Dark mode support included
- Responsive design for various screen sizes

## 🤝 Contributing

Follow the development workflow from DEVELOPMENT_WORKFLOW.md

## 📄 License

MIT
