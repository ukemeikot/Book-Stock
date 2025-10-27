import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types/Product'; 
import { useTheme } from '../contexts/ThemeContexts'; 


interface ProductCardProps {
  product: Product;
  onTap: () => void;      // To navigate to the Edit screen
  onDelete: () => void;   // To trigger the Delete CRUD operation
}

// Set some constants for stock status
const LOW_STOCK_THRESHOLD = 5;
const WARNING_COLOR = '#D35400'; // Orange
const SUCCESS_COLOR = '#1E8449'; // Green (used for pricing)

// Theme colours for the card.
const DARK_CARD_BG = '#1E1E1E';
const LIGHT_CARD_BG = 'white';
const DARK_TEXT = '#F0F0F0';
const LIGHT_TEXT = '#333';
const LIGHT_SHADOW = '#000';
const DARK_SHADOW = '#999';


// --- Helper Functions ---

//this function formats the value entered for amounts and sert it to 
// the appropriate currency format. it also sets it to two decimal places
const formatCurrency = (amount: number): string => {
  return `₦${amount.toFixed(2)}`;
};

//this function returns stock status text and color based on quantity
const getStockStatus = (quantity: number) => {
  if (quantity === 0) {
    return { text: 'OUT OF STOCK', color: '#B03A2E' }; // Dark Red
  }
  if (quantity <= LOW_STOCK_THRESHOLD) {
    return { text: `Low (${quantity})`, color: WARNING_COLOR };
  }
  return { text: `In Stock (${quantity})`, color: SUCCESS_COLOR };
};


//PRODUCT CARD COMPONENT
const ProductCard: React.FC<ProductCardProps> = ({ product, onTap, onDelete }) => {
  // 🎯 Use the theme hook
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const stock = getStockStatus(product.quantity);
  
  // Conditional Styles based on theme
  const cardStyle = [
      styles.card, 
      { 
          backgroundColor: isDark ? DARK_CARD_BG : LIGHT_CARD_BG,
          shadowColor: isDark ? DARK_SHADOW : LIGHT_SHADOW,
          shadowOpacity: isDark ? 0.4 : 0.1,
          elevation: isDark ? 8 : 4,
      }
  ];
  const textColor = isDark ? DARK_TEXT : LIGHT_TEXT;

  // Use book-open-outline icon as a default placeholder
  const ImageComponent = product.imagePath ? (
    <Image source={{ uri: product.imagePath }} style={styles.image} resizeMode="cover" />
  ) : (
    <View style={[styles.imagePlaceholder, {backgroundColor: isDark ? '#282828' : '#f5f5f5'}]}>
      <Ionicons name="book-open-outline" size={50} color="#666" />
    </View>
  );

  const handleDeletePress = (e: any) => {
    e.stopPropagation(); 
    onDelete();
  };

  return (
    <TouchableOpacity onPress={onTap} style={cardStyle}>
      
      {/* --- Image Area --- */}
      {ImageComponent}
      
      {/* --- Details and Actions --- */}
      <View style={styles.detailsContainer}>
        <Text style={[styles.name, {color: textColor}]} numberOfLines={2}>{product.name}</Text>
        
        {/* Price & Stock Status on the same line */}
        <View style={styles.infoRow}>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
            <Text style={[styles.stockStatus, { color: stock.color, backgroundColor: isDark ? '#333' : '#F3F3F3' }]}>
                {stock.text}
            </Text>
        </View>

        {/* Delete Button (Overlayed/Floating) */}
        <TouchableOpacity 
            onPress={handleDeletePress} 
            style={[styles.deleteButton, {backgroundColor: isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.9)'}]}
        >
          <Ionicons name="trash-outline" size={20} color={isDark ? DARK_TEXT : '#666'} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};


// STYLES (Base Styles remain the same)
const styles = StyleSheet.create({
  card: {
    flexDirection: 'column', 
    borderRadius: 12,
    overflow: 'hidden',
    paddingBottom: 10,
    height: 250, 
    position: 'relative', 
  },
  image: {
    width: '100%',
    height: '60%', 
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  imagePlaceholder: {
    width: '100%',
    height: '60%',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  detailsContainer: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: SUCCESS_COLOR, 
  },
  stockStatus: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  deleteButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    borderRadius: 15,
    padding: 3,
  },
});

export default ProductCard;