// app/(tabs)/settings.tsx

import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContexts';
import { SafeAreaView } from 'react-native-safe-area-context'

// --- CONSTANTS for theming ---
const LIGHT_BG = '#F0F0F0';
const DARK_BG = '#121212';
const LIGHT_CARD = '#FFFFFF';
const DARK_CARD = '#1E1E1E';
const ACCENT_COLOR = '#007AFF';
const YELLOW_SUN = '#FDC000';

export default function SettingsScreen() {
  const { theme, toggleTheme } = useTheme();
  
  const isDark = theme === 'dark';
  
  // Conditional Styles based on current theme
  const containerStyle = isDark ? styles.darkBackground : styles.lightBackground;
  const cardStyle = isDark ? styles.darkCard : styles.lightCard;
  const textStyle = isDark ? styles.darkText : styles.lightText;

  return (
    <SafeAreaView style={[styles.safeArea, containerStyle]}>
      <View style={styles.contentContainer}>
        
        <Text style={[styles.header, textStyle]}>Settings</Text>
        
        {/* --- THEME TOGGLE ROW --- */}
        <View style={[styles.settingRow, cardStyle]}>
          <View style={styles.iconTextGroup}>
            <Ionicons 
              name={isDark ? "moon" : "sunny"} 
              size={24} 
              // Set icon color based on theme for visual pop
              color={isDark ? YELLOW_SUN : ACCENT_COLOR} 
            />
            <Text style={[styles.settingText, textStyle]}>
              Appearance: {isDark ? "Dark" : "Light"}
            </Text>
          </View>
          
          {/* The Switch component uses the toggleTheme function */}
          <Switch
            onValueChange={toggleTheme}
            value={isDark}
            trackColor={{ false: "#ccc", true: ACCENT_COLOR }}
            thumbColor="#f4f3f4"
          />
        </View>
        
        <View style={styles.footer}>
            <Text style={[styles.footerText, isDark && styles.darkText]}>
                Version 1.0.0 (Local Database)
            </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  // Backgrounds
  lightBackground: { backgroundColor: LIGHT_BG },
  darkBackground: { backgroundColor: DARK_BG },
  
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  // Text Colors
  lightText: { color: '#333' },
  darkText: { color: '#E0E0E0' },

  // Card Styles
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderRadius: 12,
    marginBottom: 10,
    // Shadows are generally lighter on dark backgrounds
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  lightCard: {
    backgroundColor: LIGHT_CARD,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  darkCard: {
    backgroundColor: DARK_CARD,
    borderWidth: 1,
    borderColor: '#333333',
  },
  
  iconTextGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 17,
    marginLeft: 15,
  },
  
  // Footer
  footer: {
      marginTop: 40,
      alignItems: 'center',
  },
  footerText: {
      fontSize: 12,
      color: '#999',
  }
});