import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Colors } from '../theme/colors';

import HomeScreen from '../screens/HomeScreen';
import FirstAidListScreen from '../screens/FirstAidListScreen';
import FirstAidDetailScreen from '../screens/FirstAidDetailScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import VetContactsScreen from '../screens/VetContactsScreen';
import PetSittingScreen from '../screens/PetSittingScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  FirstAidDetail: { guideId: string };
};

export type TabParamList = {
  Home: undefined;
  FirstAid: undefined;
  Marketplace: undefined;
  Vets: undefined;
  PetSitting: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function TabIcon({ emoji, focused, label }: { emoji: string; focused: boolean; label: string }) {
  return (
    <View style={styles.tabIconContainer}>
      <Text style={[styles.tabEmoji, focused && styles.tabEmojiFocused]}>{emoji}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} label="Home" /> }}
      />
      <Tab.Screen
        name="FirstAid"
        component={FirstAidListScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🩺" focused={focused} label="First Aid" /> }}
      />
      <Tab.Screen
        name="Marketplace"
        component={MarketplaceScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🛒" focused={focused} label="Shop" /> }}
      />
      <Tab.Screen
        name="Vets"
        component={VetContactsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏥" focused={focused} label="Vets" /> }}
      />
      <Tab.Screen
        name="PetSitting"
        component={PetSittingScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🐾" focused={focused} label="Sitters" /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} label="Profile" /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="FirstAidDetail"
          component={FirstAidDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopColor: Colors.gray200,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 85 : 70,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 22 : 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tabIconContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 2 },
  tabEmoji: { fontSize: 20, opacity: 0.45 },
  tabEmojiFocused: { opacity: 1, transform: [{ scale: 1.1 }] },
  tabLabel: { fontSize: 9, color: Colors.gray500, marginTop: 2, fontWeight: '400' },
  tabLabelFocused: { color: Colors.primary, fontWeight: '700' },
});
