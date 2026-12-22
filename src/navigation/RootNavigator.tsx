import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';

import { useAuth } from '@/data/auth';
import { useBookingsQuery } from '@/hooks/useBookings';
import type { MainTabsParamList, RootStackParamList } from '@/navigation/types';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { MyBookingsScreen } from '@/screens/MyBookingsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { colors, typography } from '@/utils/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabsParamList>();

type IoniconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(focusedName: IoniconName, idleName: IoniconName) {
  return ({ color, size, focused }: { color: string; size: number; focused: boolean }) => (
    <Ionicons name={focused ? focusedName : idleName} size={size} color={color} />
  );
}

function MainTabs() {
  const { data } = useBookingsQuery();
  const confirmedCount = (data ?? []).filter((booking) => booking.status === 'confirmed').length;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: typography.tiny, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
        },
        tabBarBadgeStyle: {
          backgroundColor: colors.danger,
          fontSize: 10,
          fontWeight: '700',
          color: colors.textOnNavy,
        },
      }}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{
          tabBarLabel: 'Sessions',
          tabBarIcon: tabIcon('book', 'book-outline'),
        }}
      />
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          tabBarLabel: 'My Bookings',
          tabBarIcon: tabIcon('calendar', 'calendar-outline'),
          // The badge hides itself when the count is zero or undefined.
          tabBarBadge: confirmedCount > 0 ? confirmedCount : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: tabIcon('person', 'person-outline'),
        }}
      />
    </Tab.Navigator>
  );
}

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.navy,
    background: colors.background,
    card: colors.navy,
    text: colors.text,
    border: colors.border,
  },
};

/**
 * Root navigation. The signed in state decides which screens exist, so the app
 * never switches navigators by hand and there is no way back to Login with a
 * system back press.
 */
export function RootNavigator() {
  const { user, isRestoring } = useAuth();

  if (isRestoring) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.navy },
          headerTintColor: colors.textOnNavy,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {user === null ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Create Account' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SessionDetails"
              component={SessionDetailsScreen}
              options={{ title: 'Session Details' }}
            />
            <Stack.Screen
              name="BookSession"
              component={BookSessionScreen}
              options={{ title: 'Book Session', presentation: 'modal' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
