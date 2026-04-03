# ExpenseApp Setup & Development Guide

## 🚀 Quick Start

### Prerequisites
- Node.js >= 22.11.0
- React Native CLI
- Android Studio (for Android development) or Xcode (for iOS development)
- Git

### Installation & Setup

```bash
# Clone or navigate to the project directory
cd ExpenseApp

# Install dependencies
npm install

# Install Pods (iOS only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# In another terminal, run on Android
npm run android

# Or run on iOS
npm run ios
```

---

## 📁 Project Structure

```
ExpenseApp/
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── AnimatedScreen.tsx
│   │   ├── AppCard.tsx
│   │   ├── BalanceCard.tsx
│   │   ├── BarChart.tsx
│   │   ├── CategoryCard.tsx
│   │   ├── CategoryChip.tsx
│   │   ├── DonutChart.tsx
│   │   ├── GroupCard.tsx
│   │   ├── PressableScale.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── QuickActionButton.tsx
│   │   ├── ScreenContainer.tsx
│   │   ├── SectionHeader.tsx
│   │   ├── StatCard.tsx
│   │   ├── TransactionItem.tsx
│   │   └── icons/
│   │       └── AppIcons.tsx
│   │
│   ├── screens/                 # Screen components
│   │   ├── auth/
│   │   │   ├── PhoneAuthScreen.tsx
│   │   │   └── OTPScreen.tsx
│   │   ├── onboarding/
│   │   │   └── OnboardingScreen.tsx
│   │   ├── SplashScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── AddExpenseScreen.tsx
│   │   ├── GroupsScreen.tsx
│   │   ├── InsightsScreen.tsx
│   │   └── ProfileScreen.tsx
│   │
│   ├── navigation/              # Navigation logic
│   │   ├── RootNavigator.tsx    # Main entry point
│   │   ├── AppNavigator.tsx     # Bottom tab navigation
│   │   └── CustomTabBar.tsx
│   │
│   ├── theme/                   # Design system
│   │   ├── colors.ts            # Color palette
│   │   └── theme.ts             # Spacing, radius, shadows, typography
│   │
│   ├── data/
│   │   └── mockData.ts          # Mock data for development
│   │
│   └── utils/
│       └── currency.ts          # Utility functions
│
├── android/                     # Android-specific code
├── ios/                         # iOS-specific code
├── __tests__/                   # Test files
├── App.js                       # Root component
├── app.json                     # App configuration
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript configuration
└── metro.config.js              # Metro bundler configuration
```

---

## 🎨 Design System

### Using the Theme System

#### Colors
```typescript
import { colors } from './src/theme/colors';

// Light mode
colors.primary        // #1C6CFF
colors.background     // #F7F7FB
colors.text          // #101828
colors.success       // #12B76A
colors.danger        // #F04438

// Dark mode variants available
colors.primaryDark
colors.backgroundDark
colors.textDark
```

#### Spacing
```typescript
import { spacing } from './src/theme/theme';

spacing.xs      // 4px
spacing.sm      // 8px
spacing.md      // 12px
spacing.lg      // 16px
spacing.xl      // 20px
spacing.xxl     // 24px
spacing.xxxl    // 32px
```

#### Border Radius
```typescript
import { radius } from './src/theme/theme';

radius.sm       // 8px
radius.md       // 12px
radius.lg       // 16px
radius.xl       // 20px
radius.xxl      // 24px
radius.pill     // 999px
```

#### Shadows
```typescript
import { shadows } from './src/theme/theme';

shadows.card        // Soft shadow for cards
shadows.floating    // Elevated shadow
shadows.medium      // Medium elevation
```

#### Typography
```typescript
import { typography } from './src/theme/theme';

typography.h1       // 32px, bold
typography.h2       // 28px, bold
typography.h3       // 24px, semi-bold
typography.body1    // 16px, regular
typography.body2    // 14px, regular
typography.caption  // 12px, regular
```

---

## 🔄 Navigation Flow

### App State Machine
The app uses a state-based navigation system managed by `RootNavigator.tsx`:

```
Initial State: 'splash'
  ↓
User sees splash screen for 3 seconds
  ↓
State: 'auth'
  ├─ PhoneAuthScreen (enter phone)
  │  ↓
  └─ OTPScreen (verify with OTP)
    ↓
State: 'onboarding'
  └─ OnboardingScreen (3 slides)
    ↓
State: 'app'
  └─ AppNavigator (Bottom tab navigation)
     ├─ Home
     ├─ Groups
     ├─ Add Expense
     ├─ Insights
     └─ Profile
```

### Creating a New Screen

```typescript
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { colors } from '../theme/colors';
import { spacing } from '../theme/theme';

export function MyNewScreen() {
  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Text style={styles.title}>My Screen</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
});
```

### Adding a Tab
1. Create screen component in `src/screens/`
2. Add to `RootTabParamList` in `src/navigation/AppNavigator.tsx`
3. Add icon to `AppIcons.tsx` if needed
4. Add to `icons` object in `CustomTabBar.tsx`
5. Add `Tab.Screen` in `AppNavigator`

---

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Run Linter
```bash
npm run lint
```

### Type Check
```bash
npx tsc --noEmit
```

---

## 📝 Development Workflow

### Creating Components
1. Use functional components with TypeScript
2. Define prop types explicitly
3. Use design system tokens (colors, spacing, radius)
4. Add styles using StyleSheet.create()
5. Keep components focused and reusable

### Naming Conventions
- **Components**: PascalCase (e.g., `MyComponent.tsx`)
- **Screens**: PascalCase ending with "Screen" (e.g., `HomeScreen.tsx`)
- **Hooks**: camelCase starting with "use" (e.g., `useNavigation`)
- **Utilities**: camelCase (e.g., `formatCurrency`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_ATTEMPTS`)

### Code Style
- Use TypeScript strict mode
- Prefer functional components
- Use React hooks
- Add proper error handling
- Use proper type annotations

---

## 🐛 Debugging

### Enable React Native Debugger
```bash
# During development
npm start
```

Then open React Native Debugger:
- Android: `Ctrl+M` (or `Cmd+M` on Mac)
- iOS: `Cmd+D`

### View Logs
```bash
# Watch logs from device/emulator
npx react-native log-android
# or
npx react-native log-ios
```

---

## 📱 Building for Release

### Android Release Build
```bash
# Build APK
./gradlew assembleRelease

# Build AAB for Google Play
./gradlew bundleRelease
```

### iOS Release Build
```bash
# Build using Xcode or
xcodebuild -workspace ios/ExpenseApp.xcworkspace \
           -scheme ExpenseApp \
           -configuration Release
```

---

## 🔐 Environment Variables

Create a `.env` file in the root directory (not tracked by git):
```
API_BASE_URL=https://api.example.com
GOOGLE_CLIENT_ID=your-google-client-id
```

---

## 📚 Resources

- [React Native Documentation](https://reactnative.dev)
- [React Navigation](https://reactnavigation.org)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Jest Testing](https://jestjs.io)

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make changes following the code style
3. Run linter: `npm run lint`
4. Commit: `git commit -m "feat: Add my feature"`
5. Push: `git push origin feature/my-feature`
6. Create a pull request

---

## 📞 Support

For issues or questions:
1. Check existing issues on GitHub
2. Search the React Native documentation
3. Post in React Native community forums
4. Contact the development team

---

**Happy Coding! 🚀**
