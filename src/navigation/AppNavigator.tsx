import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, type NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { Icon } from '../components/ui';
import type { IconName } from '../data/types';
import GuideScreen from '../screens/GuideScreen';
import HelpScreen from '../screens/HelpScreen';
import HomeScreen from '../screens/HomeScreen';
import PetsScreen from '../screens/PetsScreen';
import KitScreen from '../screens/KitScreen';
import VetScreen from '../screens/VetScreen';
import { FONT, useTheme } from '../theme/theme';

export type TabParamList = { Home: undefined; Kit: undefined; Vet: undefined };
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Guide: { id: string };
  Pets: undefined;
  Help: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const tabIcon = (name: IconName) =>
  function TabIcon({ color, size }: { color: string; size: number }) {
    return <Icon name={name} color={color} size={size} />;
  };

function Tabs() {
  const t = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.textSoft,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.line },
        tabBarLabelStyle: { fontFamily: FONT.semibold, fontSize: 12 },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'First aid', tabBarIcon: tabIcon('paw') }} />
      <Tab.Screen name="Kit" component={KitScreen} options={{ title: 'Kit', tabBarIcon: tabIcon('medical-bag') }} />
      <Tab.Screen name="Vet" component={VetScreen} options={{ title: 'Call a vet', tabBarIcon: tabIcon('phone') }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const t = useTheme();
  const theme = useMemo(() => {
    const base = t.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: { ...base.colors, primary: t.accent, background: t.background, card: t.surface, text: t.text, border: t.line },
    };
  }, [t]);
  return (
    <NavigationContainer theme={theme} documentTitle={{ formatter: () => 'PetAid' }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="Guide" component={GuideScreen} />
        <Stack.Screen name="Pets" component={PetsScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Help" component={HelpScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
