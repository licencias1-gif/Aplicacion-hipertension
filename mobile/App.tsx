import { NavigationContainer, DefaultTheme, type Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { LoginScreen } from './src/screens/LoginScreen';
import { StaffPlaceholderScreen } from './src/screens/StaffPlaceholderScreen';
import { elegant } from './src/theme/elegant';

const navigationTheme: Theme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: elegant.gold,
    background: elegant.bg,
    card: elegant.bg,
    text: elegant.text,
    border: elegant.cardBorder,
    notification: elegant.gold,
  },
};

function AppShell() {
  const { session, ready } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: elegant.bg }}>
        <ActivityIndicator size="large" color={elegant.gold} />
      </View>
    );
  }

  if (!session) {
    return <LoginScreen />;
  }

  if (session.role === 'patient') {
    return <RootNavigator />;
  }

  return <StaffPlaceholderScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar style="light" />
          <AppShell />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
