import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NewProduct } from '../types/Product';
import { addProduct } from '../services/Database';
import { pickImage } from '../services/imageService';

// set colour constants
const PRIMARY_BLUE = '#007AFF';
const SUCCESS_GREEN = '#4CAF50';
const BORDER_COLOR = '#E0E0E0';
const INPUT_BG = '#FFFFFF';

// Initial state for the new product form
const initialProductState: NewProduct = {
  name: '',
  quantity: 0,
  price: 0.00,
  imagePath: null,
};

// --- Reusable Form Input Component ---
interface FormInputProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    keyboardType?: 'default' | 'numeric' | 'decimal-pad';
    placeholder?: string;
    iconName?: keyof typeof Ionicons.glyphMap;
    style?: object;
    unit?: string; // New prop for units like '$' or 'pcs'
}

const FormInput: React.FC<FormInputProps> = ({ label, value, onChangeText, keyboardType = 'default', placeholder, iconName, unit }) => (
    <View style={styles.inputGroup}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.inputWrapper}>
            {iconName && <Ionicons name={iconName} size={20} color="#888" style={styles.inputIcon} />}
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
                placeholder={placeholder}
                placeholderTextColor="#AAAAAA"
            />
            {unit && <Text style={styles.inputUnit}>{unit}</Text>}
        </View>
    </View>
);



// --- ADD PRODUCT SCREEN ---

export default function AddProductScreen() {
  const [product, setProduct] = useState<NewProduct>(initialProductState);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (key: keyof NewProduct, value: string) => {
    let finalValue: string | number | null = value;

    if (key === 'quantity') {
        finalValue = parseInt(value) || 0;
    }
    if (key === 'price') {
        // Replace non-numeric, non-decimal characters, then parse
        const cleanedValue = value.replace(/[^0-9.]/g, '');
        finalValue = parseFloat(cleanedValue) || 0;
    }

    setProduct(prev => ({ ...prev, [key]: finalValue }));
  };

  // --- Image Handling ---
  const handleImagePick = async (useCamera: boolean) => {
    const uri = await pickImage(useCamera);
    if (uri) {
      setProduct(prev => ({ ...prev, imagePath: uri }));
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      "Add Product Image",
      "Choose how to add an image for this book:",
      [
        { text: "Take Photo", onPress: () => handleImagePick(true) },
        { text: "Select from Gallery", onPress: () => handleImagePick(false) },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  
  // --- Submission Logic (CREATE) ---
  const handleSave = async () => {
    if (!product.name.trim()) {
      Alert.alert("Missing Details", "Book Title is required.");
      return;
    }
    if (product.quantity <= 0) {
      Alert.alert("Missing Details", "Quantity must be greater than zero.");
      return;
    }
    if (product.price <= 0) {
      Alert.alert("Missing Details", "Price must be greater than zero.");
      return;
    }

    setIsSaving(true);
    try {
      await addProduct(product); 
      Alert.alert("Success", `Book "${product.name}" added!`);
      
      // Navigate back to the inventory list
      router.replace('/(tabs)'); 
    } catch (error) {
      console.error("Failed to add product:", error);
      Alert.alert("Error", "Could not save the book inventory item.");
    } finally {
      setIsSaving(false);
    }
  };
  
  //  the save button handler is placed here, to be called from the Stack Header icon (app/_layout.tsx)
  // NOTE: You need to pass this function to the headerRight of the Stack.Screen in app/_layout.tsx

  const ImagePlaceholder = () => (
    <TouchableOpacity onPress={showImageOptions} style={styles.imagePlaceholder} disabled={isSaving}>
      {product.imagePath ? (
        <Image source={{ uri: product.imagePath }} style={styles.productImage} />
      ) : (
        <View style={styles.placeholderIconContainer}>
          <Ionicons name="camera-outline" size={40} color="#999" />
          <Text style={styles.placeholderText}>Tap to Add Image</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* KeyboardAvoidingView handles the input fields being covered by the keyboard */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        <ScrollView contentContainerStyle={styles.contentContainer}>
            
            <ImagePlaceholder />
            
            <FormInput
              label="Book Title"
              value={product.name}
              onChangeText={(text) => handleChange('name', text)}
              placeholder="The Alchemist"
              iconName="book-outline"
            />
            
            <View style={styles.twoColumnContainer}>
              <View style={styles.halfWidth}>
                <FormInput
                  label="Quantity"
                  value={product.quantity === 0 ? '' : product.quantity.toString()}
                  onChangeText={(text) => handleChange('quantity', text)}
                  keyboardType="numeric"
                  placeholder="0"
                  iconName="layers-outline"
                  unit="pcs"
                />
              </View>
              <View style={styles.halfWidth}>
                <FormInput
                  label="Price"
                  value={product.price === 0 ? '' : product.price.toFixed(2)}
                  onChangeText={(text) => handleChange('price', text)}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  iconName="pricetag-outline"
                  unit="$"
                />
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.saveButton, isSaving && { opacity: 0.6 }]}
              onPress={handleSave} 
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.saveButtonText}>Save Product</Text>
              )}
            </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  keyboardContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  // --- Image & Placeholder ---
  imagePlaceholder: {
    height: 220,
    width: '100%',
    backgroundColor: BORDER_COLOR,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    overflow: 'hidden',
  },
  placeholderIconContainer: {
    alignItems: 'center',
    padding: 20,
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 10,
    borderStyle: 'dashed',
  },
  placeholderText: {
    marginTop: 8,
    color: '#666',
    fontWeight: '500',
    fontSize: 14,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  // --- Form Elements ---
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
    color: '#333',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: INPUT_BG,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  inputUnit: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    marginLeft: 5,
  },
  // --- Responsive Layout ---
  twoColumnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -5,
  },
  halfWidth: {
    flex: 1,
    marginHorizontal: 5,
  },
  // --- Button ---
  saveButton: {
    marginTop: 30,
    backgroundColor: SUCCESS_GREEN,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});