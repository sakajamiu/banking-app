# InterSwitch - React Native Banking App

A modern, secure banking application built with React Native, Expo, TypeScript, and Redux Toolkit. Features biometric authentication, swipeable account cards, animated drawer navigation, and mock API integration.

## ✨ Features

- **User Authentication**: Secure login with username/password and optional biometric authentication
- **Biometric Authentication**: Login with fingerprint or face recognition (iOS TouchID/FaceID, Android Fingerprint)
- **Personalized Greetings**: Welcome users by name with time-based greetings
- **Profile Images**: Dynamic user avatars from API with fallback to initials
- **Redux State Management**: Centralized state management with Redux Toolkit
- **Swipeable Account Cards**: Horizontal scrolling through bank accounts on dashboard
- **Animated Drawer Navigation**: Smooth slide-out menu with animated transitions
- **Profile in Drawer**: User profile accessible via drawer menu instead of tabs
- **Mock API Integration**: Simulated backend using MockAPI.io with realistic banking data
- **TypeScript**: Full type safety throughout the application
- **Form Validation**: Comprehensive validation using react-hook-form and yup
- **Responsive Design**: Optimized for both iOS and Android
- **Accessibility**: Following best practices for screen readers and navigation
- **Secure Storage**: Credentials and user data stored securely using Expo SecureStore

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Expo Go](https://expo.dev/client) app on your mobile device

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd banking-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go app (Android) or Camera app (iOS)
   - Or use the development build options for iOS Simulator/Android Emulator

## 📱 Testing on Mobile Devices

### Using Expo Go (Recommended for Development)

1. Install Expo Go from the App Store (iOS) or Google Play Store (Android)
2. Scan the QR code displayed in your terminal or browser
3. The app will load automatically on your device

### Using Development Build

For testing biometric features and production-like experience:

```bash
# For iOS (requires macOS)
npm run ios

# For Android
npm run android

# For Web
npm run web
```

## 🔐 Demo Credentials

Use these credentials to test the application:

**User 1:**
- Username: `jamiu`
- Password: `Password@1234`
- Profile: Has profile image





**Note:** When user sign up, the mock api auto generate profile image but there is a fall back avatar incase it doesn't.

**Note:** Click on each account cards to view their transaction history. aside from the dashboard, the profile screen is also fully designed. the remaining screen just have test.
## 🏗️ Project Structure

```
banking-app/
├── src/
│   ├── components/
│   │   └── ui/                 # Reusable UI components
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── card.tsx
│   │       ├── account-card.tsx
│   │       └── index.ts
│   ├── screens/
│   │   ├── login-screen.tsx
│   │   └── dashboard-screen.tsx
│   ├── navigation/
│   │   ├── app-navigator.tsx
│   │   └── drawer-content.tsx  # Custom drawer with user profile
│   ├── store/
│   │   ├── index.ts            # Store configuration
│   │   ├── auth-slice.ts       # Authentication state
│   │   └── accounts-slice.ts   # Accounts state
│   ├── services/
│   │   └── api.ts              # Mock API services
│   ├── utils/
│   │   └── index.ts            # Utility functions
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   └── constants/
│       └── index.ts            # App constants and theme
├── app/
│   ├── (auth)/                 # Authentication screens
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (app)/                  # Main app with drawer navigation
│   │   ├── _layout.tsx         # Drawer layout
│   │   ├── dashboard.tsx       # Main dashboard
│   │   ├── accounts.tsx        # Account management
│   │   ├── transfer.tsx        # Money transfer
│   │   └── profile.tsx         # User profile (in drawer)
│   └── _layout.tsx             # Root layout with providers
├── assets/                     # Images, fonts, etc.
├── package.json
├── tsconfig.json
└── README.md
```

## 🧭 Navigation Structure

The app uses **Drawer Navigation** as the primary navigation pattern:

### Drawer Menu Items:
- **Dashboard**: Main screen with account overview and quick actions
- **My Accounts**: Detailed account management
- **Transfer Money**: Money transfer functionality  
- **Profile**: User profile and settings (moved from tabs to drawer)

### Key Navigation Features:
- **Smooth Animations**: Drawer slides in/out with smooth transitions
- **User Profile in Drawer**: Profile section integrated into drawer header
- **Personalized Greeting**: Time-based greeting using user's actual name
- **Active State Indicators**: Visual feedback for current screen
- **Gesture Support**: Swipe to open/close drawer

## 🎨 Design System

The app follows a consistent design system with:

- **Colors**: Primary blue theme with semantic color naming
- **Typography**: Consistent font sizes and weights
- **Spacing**: Standardized spacing units (4, 8, 16, 24, 32, 48px)
- **Components**: Reusable, accessible UI components
- **Animations**: Smooth transitions and micro-interactions

## 🔧 Development Guidelines

### Component Best Practices

1. **Keep components under 300 lines**
2. **Use TypeScript interfaces for props**
3. **Follow kebab-case for file naming**
4. **Implement proper accessibility props**
5. **Use the design system constants**

### State Management

- Use Redux Toolkit for global state
- Keep local state minimal with useState
- Use proper TypeScript typing for actions and state

### Code Style

- Follow ESLint and TypeScript recommendations
- Use consistent naming conventions
- Add proper error handling
- Include accessibility labels

## 🔒 Security Features

- **Secure Storage**: Credentials encrypted using Expo SecureStore
- **Biometric Authentication**: Optional fingerprint/face recognition
- **Token Management**: Automatic token refresh and validation
- **Session Management**: Proper logout and session cleanup

## 🧪 Testing

The app includes mock data for testing:

- **4 Bank Accounts**: Checking, Savings, Credit Card, Investment
- **User Profiles**: Pre-configured demo users
- **Transaction History**: Sample transaction data
- **API Simulation**: Realistic loading states and responses

## 📊 Mock API Structure

The app uses a mock API that simulates:

```typescript
// User Authentication
POST /auth/login
GET /auth/verify-token
POST /auth/refresh-token

// Bank Accounts
GET /accounts/user/:userId
GET /accounts/:accountId
PUT /accounts/:accountId/balance
```

## 🚀 Deployment

### Building for Production

```bash
# Build for all platforms
npm run build

# Build for specific platform
expo build:ios
expo build:android
```

### Environment Configuration

Create environment-specific configurations:

```bash
# Development
expo start --dev-client

# Staging
expo start --release-channel staging

# Production
expo start --release-channel production
```

## 📱 Platform-Specific Features

### iOS
- Face ID/Touch ID integration
- iOS-specific navigation patterns
- Native iOS styling

### Android
- Fingerprint authentication
- Android navigation gestures
- Material Design components

## 🔧 Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npm start -- --reset-cache
   ```

2. **iOS simulator not working**
   ```bash
   npx expo run:ios
   ```

3. **Android build failures**
   ```bash
   npx expo run:android
   ```

4. **Dependencies conflicts**
   ```bash
   rm -rf node_modules
   npm install
   ```

### Debugging

- Use Flipper for advanced debugging
- Enable remote debugging in Expo Dev Tools
- Use React Native Debugger for Redux inspection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Follow the coding guidelines
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Check the troubleshooting section
- Review Expo documentation
- Check React Navigation docs
- Open an issue on GitHub

## 🎯 Future Enhancements

- [ ] Push notifications
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Enhanced animations
- [ ] Offline support
- [ ] Real API integration
- [ ] Advanced security features
- [ ] Comprehensive testing suite

---

Built with ❤️ using React Native, Expo, and TypeScript @ jamiu saka