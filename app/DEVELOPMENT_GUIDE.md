# Mobile App Development Guide

## 📱 Setup Instructions

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- iOS: Xcode or Expo Go app
- Android: Android Studio or Expo Go app

### Installation

```bash
# Navigate to app directory
cd app

# Install dependencies
npm install

# or with yarn
yarn install
```

### Running the App

```bash
# Start the development server
npm start

# or
expo start

# Then choose:
# - Press 'i' for iOS simulator
# - Press 'a' for Android emulator
# - Press 'w' for web (experimental)
# - Scan QR code with Expo Go app on physical device
```

### Development Workflow

1. **File Structure**
   ```
   app/src/
   ├── screens/        # Screen components for each role
   ├── components/     # Reusable UI components
   ├── navigation/     # Navigation configuration
   ├── services/       # API integration
   ├── context/        # Global state management
   ├── hooks/          # Custom React hooks
   ├── utils/          # Utility functions
   └── styles/         # Theme and styling
   ```

2. **Adding New Screens**
   - Create screen file in `src/screens/{role}/{ScreenName}.jsx`
   - Add to RootNavigator in `src/navigation/RootNavigator.jsx`
   - Import and export in appropriate route section

3. **API Integration**
   - Use services from `src/services/api.js`
   - Handle errors with error utilities
   - Store auth tokens in AsyncStorage

4. **State Management**
   - Use AuthContext for user authentication
   - Create additional contexts for complex state
   - Use custom hooks for state logic

## 🎨 Design System

The app uses a consistent design system with:
- **Colors**: Primary (#3b82f6), Secondary (#06b6d4), Success (#10b981), etc.
- **Spacing**: xs (4px), sm (8px), md (16px), lg (24px), xl (32px), xxl (48px)
- **Typography**: Headings (h1-h4), body, bodySm, bodyXs, caption
- **Components**: Button, Card, Input, Table

See `src/styles/theme.js` for complete theme configuration.

## 🔐 Authentication

- JWT tokens stored in AsyncStorage
- Auto-token refresh on 401 response
- Auth state persisted across app sessions
- Role-based navigation (customer, staff, admin)

## 📡 API Configuration

Update API base URL in `src/services/api.js`:
```javascript
const API_URL = 'http://192.168.1.100:5000/api';
```

Change IP address to match your backend server.

## 🚀 Build for Production

### iOS
```bash
npm run ios -- --release
# or
expo build:ios
```

### Android
```bash
npm run android -- --release
# or
expo build:android
```

## 🧪 Testing

```bash
npm test
```

## 📦 Available Dependencies

- **Navigation**: @react-navigation/native, @react-navigation/bottom-tabs, @react-navigation/native-stack
- **API**: axios
- **Storage**: @react-native-async-storage/async-storage
- **Icons**: @react-native-vector-icons/MaterialCommunityIcons
- **Toast**: react-native-toast-message
- **Animations**: react-native-reanimated

## 🛠️ Troubleshooting

### Port Already in Use
```bash
expo start -c  # Clear cache
```

### Module Not Found
```bash
rm -rf node_modules
npm install
```

### Cache Issues
```bash
npm start -- --clear
```

### API Connection Issues
- Ensure backend is running on `http://192.168.1.100:5000`
- Check firewall settings
- Use physical device IP for testing on mobile

## 📝 Development Notes

- Hot reload enabled - save file to see changes
- Supports iOS, Android, and Web platforms
- Can be ejected to vanilla React Native if needed
- Expo Go app useful for quick testing
- Remember to update API URL for different environments

## 🤝 Contributing

Follow the development workflow from DEVELOPMENT_WORKFLOW.md for consistency.

## 📄 License

MIT
