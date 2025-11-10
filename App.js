// App.js
import 'react-native-gesture-handler';
import React, { useEffect, useMemo, useState } from 'react';
import { Appearance, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import Home from './screens/Home';
import Training from './screens/Training';
import Beginner from './screens/Beginner';
import Intermediate from './screens/Intermediate';
import Advanced from './screens/Advanced';
import CustomPlan from './screens/CustomPlan';
import Profile from './screens/Profile';
import Login from './screens/Login';
import Learn from './screens/Learn';
import Settings from './screens/Settings';
import AICoach from './screens/AICoach';
import Onboarding from './screens/Onboarding';

import './i18n';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import { migrateStorageOnce, getLanguage } from './utils/storage';
import { initAudio } from './utils/sound';
import colors from './theme/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* -------------------- Bildirim handler & Android kanalı -------------------- */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync('daily', {
      name: 'Daily Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: undefined,
      vibrationPattern: [0, 200, 100, 200],
      lightColor: '#1ec8ff',
    });
  } catch {}
}

/* --------------------------------- Tabs ---------------------------------- */
function AppTabs() {
  const { t } = useTranslation();

  // icon mapping
  const iconFor = (routeName, focused) => {
    const variant = focused ? '' : '-outline';
    switch (routeName) {
      case 'Home': return `home${variant}`;
      case 'Training': return `timer${variant}`;
      case 'Learn': return `book${variant}`;
      case 'AICoach': return `bulb${variant}`;
      case 'Profile': return `person${variant}`;
      case 'Settings': return `settings${variant}`;
      default: return `ellipse${variant}`;
    }
  };

  return (
    <Tab.Navigator
      initialRouteName="Home"
      detachInactiveScreens
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.turquoise,
        tabBarInactiveTintColor: '#9aa',
        tabBarStyle: { backgroundColor: 'rgba(0,0,0,0.15)', borderTopWidth: 0 },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={iconFor(route.name, focused)} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{ title: t('home_title'), tabBarLabel: t('home_title') }}
      />
      <Tab.Screen
        name="Training"
        component={Training}
        options={{ title: t('training'), tabBarLabel: t('training') }}
      />
      <Tab.Screen
        name="Learn"
        component={Learn}
        options={{ title: t('learn'), tabBarLabel: t('learn') }}
      />
      <Tab.Screen
        name="AICoach"
        component={AICoach}
        options={{ title: t('ai_coach'), tabBarLabel: t('ai_coach') }}
      />
      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{ title: t('profile'), tabBarLabel: t('profile') }}
      />
      <Tab.Screen
        name="Settings"
        component={Settings}
        options={{ title: t('settings'), tabBarLabel: t('settings') }}
      />
    </Tab.Navigator>
  );
}

/* --------------------------------- Root ---------------------------------- */
function RootNavigator() {
  const { user, showOnboarding } = useAuth();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Login" component={Login} />
      ) : showOnboarding ? (
        <Stack.Screen name="Onboarding" component={Onboarding} />
      ) : (
        <>
          <Stack.Screen name="AppTabs" component={AppTabs} />
          <Stack.Screen name="Beginner" component={Beginner} />
          <Stack.Screen name="Intermediate" component={Intermediate} />
          <Stack.Screen name="Advanced" component={Advanced} />
          <Stack.Screen name="CustomPlan" component={CustomPlan} />
        </>
      )}
    </Stack.Navigator>
  );
}

/* ---------------------------------- App ---------------------------------- */
export default function App() {
  const systemScheme = Appearance.getColorScheme();
  const [scheme, setScheme] = useState(systemScheme || 'light');

  const navTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const paperTheme = scheme === 'dark' ? MD3DarkTheme : MD3LightTheme;

  // Sistem teması değişince yakala
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => setScheme(colorScheme || 'light'));
    return () => sub.remove();
  }, []);

  // Boot: storage migrasyonu, ses sistemi, kayıtlı dil, Android kanalı
  useEffect(() => {
    (async () => {
      await migrateStorageOnce();
      await initAudio();
      await ensureAndroidChannel();
      const savedLang = await getLanguage();
      if (savedLang && savedLang !== i18n.language) {
        await i18n.changeLanguage(savedLang);
      }
    })();
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        {/* expo-status-bar: iOS/Android'ta daha tutarlı */}
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <AuthProvider setColorScheme={setScheme}>
          <UserProvider>
            <NavigationContainer theme={navTheme}>
              <RootNavigator />
            </NavigationContainer>
          </UserProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
