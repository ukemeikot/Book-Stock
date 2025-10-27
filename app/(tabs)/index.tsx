import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

// 🎯 NEW IMPORT: Theme hook
import { useTheme } from '../contexts/ThemeContexts'; 
import { Product } from '../types/Product';
import ProductCard from '../components/ProductCard'; 
import { getProducts, deleteProduct } from '../services/Database'; 

// --- CONSTANTS ---
const LOW_STOCK_THRESHOLD = 5;
const PRIMARY_COLOR = '#007AFF'; 
const SUCCESS_COLOR = '#4CAF50'; 
const WARNING_COLOR = '#FF9800'; 
const ITEM_MARGIN = 5;

// --- THEME COLORS ---
const LIGHT_BG = '#f9f9f9';
const DARK_BG = '#121212';
const LIGHT_CARD_BG = 'white';
const DARK_CARD_BG = '#1E1E1E';
const LIGHT_TEXT = '#333';
const DARK_TEXT = '#F0F0F0';

export default function InventoryListScreen() {
  // 🎯 THEME INTEGRATION
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- Data Fetching Logic ---
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      Alert.alert("Error", "Could not load inventory data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDelete = async (id: number) => {
    Alert.alert(
      "Confirm Deletion",
      "Are you sure you want to delete this book from inventory?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const rowsAffected = await deleteProduct(id);
              if (rowsAffected > 0) {
                fetchProducts();
              } else {
                Alert.alert("Error", "Book not found.");
              }
            } catch (error) {
              Alert.alert("Error", "Failed to delete the product.");
            }
          }
        }
      ]
    );
  };
  
  useFocusEffect(
    useCallback(() => {
      fetchProducts();
      return () => {};
    }, [])
  );
  
  const totalStock = products.reduce((sum, p) => sum + p.quantity, 0);
  const lowStockCount = products.filter(p => p.quantity < LOW_STOCK_THRESHOLD).length;

  // --- Dynamic Style Calculation ---
  const headerBg = isDark ? DARK_CARD_BG : LIGHT_CARD_BG;
  const cardBg = isDark ? DARK_CARD_BG : LIGHT_CARD_BG;
  const textColor = isDark ? DARK_TEXT : LIGHT_TEXT;
  const secondaryTextColor = isDark ? '#A0A0A0' : '#666';
  
  // --- Grid Item Renderer ---
  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.gridItemWrapper}>
      <ProductCard 
        product={item} 
        onTap={() => router.push({ pathname: "/edits/[id]", params: { id: item.id } })} 
        onDelete={() => handleDelete(item.id)}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: isDark ? DARK_BG : LIGHT_BG}]}>
      
      {/* --- HEADER --- */}
      <View style={[styles.header, {backgroundColor: headerBg}]}>
        <Text style={[styles.headerTitle, {color: textColor}]}>Book Stock</Text>
        <Ionicons name="search-outline" size={24} color={textColor} />
      </View>

      {/* --- MODERN SUMMARY CARD --- */}
      <View style={styles.summaryContainer}>
        {/* Card 1: Total Titles */}
        <View style={[styles.summaryCard, {backgroundColor: cardBg}]}>
            <Text style={[styles.summaryLabel, {color: secondaryTextColor}]}>Total Titles</Text>
            <Text style={[styles.summaryValue, {color: textColor}]}>{products.length}</Text>
        </View>
        
        {/* Card 2: Total Stock */}
        <View style={[styles.summaryCard, {backgroundColor: cardBg}, lowStockCount > 0 && styles.lowStockAlertCard]}>
            <Text style={[styles.summaryLabel, {color: secondaryTextColor}]}>Total Stock</Text>
            <Text style={[styles.summaryValue, {color: textColor}]}>{totalStock}</Text>
        </View>
        
        {/* Card 3: Low Stock Items */}
        <View style={[styles.summaryCard, {backgroundColor: cardBg}]}>
            <Text style={[styles.summaryLabel, {color: secondaryTextColor}]}>Low Stock Items</Text>
            <Text style={[styles.summaryValue, {color: WARNING_COLOR}]}>
                {lowStockCount}
            </Text>
        </View>
      </View>
      {/* --------------------------- */}

      {/* --- PRODUCT LIST (GRID) --- */}
      {isLoading ? (
        <ActivityIndicator style={styles.loading} size="large" color={PRIMARY_COLOR} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={() => (
            <Text style={[styles.emptyText, {color: secondaryTextColor}]}>No books in inventory. Tap '+' to add one!</Text>
          )}
        />
      )}

      {/* --- FLOATING ACTION BUTTON (FAB) --- */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => router.push('/AddProduct')} 
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

    </SafeAreaView>
  );
}

// ----------------------------------------------------------------
// --- STYLES (Kept separate for readability) ---
// ----------------------------------------------------------------
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
  },
  loading: { 
    marginTop: 50 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  // --- Summary Card Styles (Responsive) ---
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
  },
  summaryCard: {
    flex: 1, 
    borderRadius: 12, 
    padding: 15,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 80,
    justifyContent: 'space-between'
  },
  lowStockAlertCard: {
      borderLeftWidth: 4,
      borderLeftColor: WARNING_COLOR, 
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '800', 
    color: PRIMARY_COLOR,
    marginTop: 5,
  },
  // --- Grid & List Styles ---
  listContent: { 
    paddingBottom: 80, 
    paddingHorizontal: ITEM_MARGIN, 
  },
  row: {
    justifyContent: 'space-between', 
  },
  gridItemWrapper: {
    // Calculates width for 2 columns, subtracting margins
    width: (Dimensions.get('window').width / 2) - (ITEM_MARGIN * 2) - 5, 
    margin: ITEM_MARGIN,
  },
  emptyText: { 
    textAlign: 'center', 
    marginTop: 50, 
    fontSize: 16 
  },
  // --- FAB Styles ---
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 25,
    bottom: 25,
    backgroundColor: SUCCESS_COLOR, 
    borderRadius: 30,
    elevation: 8,
    shadowColor: SUCCESS_COLOR, 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
  },
});