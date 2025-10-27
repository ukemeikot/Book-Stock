import React, { useEffect, useState } from 'react';
import { Stack, router } from 'expo-router';
import { Text, View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './contexts/ThemeContexts'; 
import { initDB } from './services/Database'; 

// setup color constants
const DARK_BG = '#121212';
const LIGHT_CARD_BG = '#FFFFFF';
const DARK_TEXT = '#F0F0F0';
const LIGHT_TEXT = '#000';
const PRIMARY_BLUE = '#007AFF';
const SUCCESS_GREEN = '#4CAF50';

// Component that handles initialization
function InitializedRootLayout() {
  const { theme } = useTheme(); 
  const isDark = theme === 'dark';

  const [dbInitialized, setDbInitialized] = useState(false);
  const [dbError, setDbError] = useState<Error | null>(null);

 
  useEffect(() => {
    const initialize = async () => {
      try { 
          // NOTE: Assuming your services file is named 'Database.ts'
          await initDB(); 
          setDbInitialized(true); 
      } 
      catch (e) { 
          console.error("Failed to initialize database:", e); 
          setDbError(e as Error); 
      }
    };
    initialize();
  }, []);

 
  // 1. Loading/Error State 
  if (!dbInitialized) {
    //We statically style the loading screen background for simplicity
    return (
      <View style={styles.loadingContainer}>
        {dbError ? (
          <Text style={styles.errorText}> Database Error: {dbError.message} </Text>
        ) : (
          <>
            <ActivityIndicator size="large" color={SUCCESS_GREEN} />
            <Text style={styles.loadingText}>Loading Book Stock...</Text>
          </>
        )}
      </View>
    );
  }


  // 2. Navigation Stack 
  
  return (
    <Stack>
      <Stack.Screen 
        name="(tabs)" 
        options={{ headerShown: false }}
      />
      
      <Stack.Screen 
        name="AddProduct" 
        options={{ 
          title: 'Add New Book',
          presentation: 'modal', 
          headerStyle: { backgroundColor: isDark ? DARK_BG : LIGHT_CARD_BG },
          headerTintColor: isDark ? DARK_TEXT : LIGHT_TEXT,
          
          headerLeft: () => (
            <View>
              <Ionicons 
                name="close-outline" 
                size={30} 
                color={isDark ? DARK_TEXT : LIGHT_TEXT} 
                onPress={() => router.back()}
                style={{marginLeft: Platform.OS === 'ios' ? 10 : 0}}
              />
            </View>
          ),
          headerRight: () => (
             <View>
                <Ionicons 
                  name="save-outline" 
                  size={24} 
                  color={PRIMARY_BLUE} 
                  style={{marginRight: Platform.OS === 'ios' ? 10 : 0}}
                />
             </View>
          )
        }} 
      />
      
      <Stack.Screen 
        name="edits/[id]" 
        options={{ 
             title: 'Edit Book',
             // DYNAMIC HEADER STYLES
             headerStyle: { backgroundColor: isDark ? DARK_BG : LIGHT_CARD_BG },
             headerTintColor: isDark ? DARK_TEXT : LIGHT_TEXT,
        }} 
      />
    </Stack>
  );
}


// 3. Root Wrapper and Export
export default function RootLayoutWrapper() {
  return (
    <ThemeProvider>
      <InitializedRootLayout />
    </ThemeProvider>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff', 
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    padding: 20,
  }
});