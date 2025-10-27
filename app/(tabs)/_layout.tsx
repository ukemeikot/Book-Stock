import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useTheme } from '../contexts/ThemeContexts'; 
import { Platform } from 'react-native';

// Define color constants for better readability and maintainability
const ACTIVE_COLOR = '#007AFF'; 
const DARK_BG = '#1E1E1E';
const LIGHT_INACTIVE = '#999999';
const DARK_INACTIVE = '#666666';
const TAB_BAR_COLOR_LIGHT = '#E8F5E9'; 
const TAB_BAR_COLOR_DARK = DARK_BG;
// TabLayout component to define the tab navigation structure
export default function TabLayout() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: isDark ? TAB_BAR_COLOR_DARK : TAB_BAR_COLOR_LIGHT, 
          borderTopWidth: 0, 
          elevation: 0, 
          
          //FIX: Increase height for visual presence and adjust padding
          height: Platform.OS === 'ios' ? 90 : 100,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: isDark ? DARK_INACTIVE : LIGHT_INACTIVE,

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inventory',
          tabBarIcon: ({ color }) => (
            <Ionicons name="archive-outline" size={24} color={color} />
          ),
          headerShown: false, 
        }}
      />
      
      <Tabs.Screen
        name="Settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <Ionicons name="settings-outline" size={24} color={color} />
          ),
          headerShown: false,
        }}
      />
    </Tabs>
  );
}