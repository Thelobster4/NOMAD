import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ExploreScreen from '../screens/ExploreScreen';
import WalletScreen from '../screens/WalletScreen';
import JourneyScreen from '../screens/JourneyScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { COLORS } from '../theme/colors';
import { navigationTheme } from '../theme/navigationTheme';

const Tab = createBottomTabNavigator();

const tabIcons = {
  Discover: '✳',
  Wallet: '◫',
  Journey: '⌖',
  Profile: '◉',
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        initialRouteName="Discover"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.muted,
          tabBarStyle: {
            height: 68,
            paddingTop: 8,
            paddingBottom: 9,
            backgroundColor: COLORS.surface,
            borderTopColor: COLORS.border,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 2 },
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 19, fontWeight: '700' }}>{tabIcons[route.name]}</Text>
          ),
        })}
      >
        <Tab.Screen name="Discover" component={ExploreScreen} options={{ tabBarLabel: 'Discover' }} />
        <Tab.Screen name="Wallet" component={WalletScreen} options={{ tabBarLabel: 'Wallet' }} />
        <Tab.Screen name="Journey" component={JourneyScreen} options={{ tabBarLabel: 'Journey' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
