import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContexts'; 
import { Product } from '../types/Product';
import { getProductById, updateProduct, deleteProduct } from '../services/Database';
import { pickImage } from '../services/imageService';

// --- CONSTANTS ---
const PRIMARY_BLUE = '#007AFF';
const DELETE_RED = '#DC3545';
const BORDER_COLOR = '#E0E0E0';
const LIGHT_BG = '#F7F7F7';
const DARK_BG = '#121212';
const LIGHT_CARD_BG = '#FFFFFF';
const DARK_CARD_BG = '#1E1E1E';
const LIGHT_TEXT = '#333';
const DARK_TEXT = '#F0F0F0';

// Helper component for styled text input (Updated to use theme)
interface FormInputProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    keyboardType?: 'default' | 'numeric' | 'decimal-pad';
    placeholder?: string;
    iconName?: keyof typeof Ionicons.glyphMap;
    unit?: string;
    isDark: boolean;
}

const FormInput: React.FC<FormInputProps> = ({ label, value, onChangeText, keyboardType = 'default', placeholder, iconName, unit, isDark }) => (
    <View style={styles.inputGroup}>
        <Text style={[styles.label, isDark && styles.darkText]}>{label}</Text>
        <View style={[styles.inputWrapper, {
            backgroundColor: isDark ? DARK_CARD_BG : LIGHT_CARD_BG,
            borderColor: isDark ? '#333' : BORDER_COLOR,
        }]}>
            {iconName && <Ionicons name={iconName} size={20} color={isDark ? '#ccc' : '#888'} style={styles.inputIcon} />}
            <TextInput
                style={[styles.input, isDark && styles.darkText]}
                value={value}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
                placeholder={placeholder}
                placeholderTextColor={isDark ? '#666' : '#AAAAAA'}
            />
            <Text style={[styles.inputUnit, isDark && {color: '#999'}]}>{unit}</Text>
        </View>
    </View>
);

// function to edit product screen
export default function EditProductScreen() {
    const { theme } = useTheme(); 
    const isDark = theme === 'dark';

    const { id } = useLocalSearchParams();
    const navigation = useNavigation(); 
    const productId = typeof id === 'string' ? parseInt(id) : undefined;

    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // --- 1. Data Fetching (Read Single) ---
    useEffect(() => {
        if (productId) {
            const fetchBook = async () => {
                try {
                    const book = await getProductById(productId);
                    if (book) {
                        setProduct(book);
                    } else {
                        Alert.alert("Error", "Book not found.");
                        router.back();
                    }
                } catch (error) {
                    Alert.alert("Error", "Failed to load book data.");
                    router.back();
                } finally {
                    setIsLoading(false);
                }
            };
            fetchBook();
        } else {
            router.back();
        }
    }, [productId]);

    // --- 2. Change Handler ---
    const handleChange = (key: keyof Product, value: string) => {
        if (!product) return;
        let finalValue: string | number | null = value;

        if (key === 'quantity') {
            finalValue = parseInt(value) || 0;
        }
        if (key === 'price') {
            const cleanedValue = value.replace(/[^0-9.]/g, '');
            finalValue = parseFloat(cleanedValue) || 0;
        }

        setProduct(prev => ({ ...prev!, [key]: finalValue } as Product));
    };

    // --- 3. Image Handling ---
    const showImageOptions = () => {
        Alert.alert(
            "Update Product Image",
            "Choose how to update the image:",
            [
                { text: "Take Photo", onPress: async () => {
                    const uri = await pickImage(true);
                    if (uri && product) setProduct(prev => ({ ...prev!, imagePath: uri } as Product));
                }},
                { text: "Select from Gallery", onPress: async () => {
                    const uri = await pickImage(false);
                    if (uri && product) setProduct(prev => ({ ...prev!, imagePath: uri } as Product));
                }},
                { text: "Remove Image", style: 'destructive', onPress: () => setProduct(prev => ({ ...prev!, imagePath: null })) },
                { text: "Cancel", style: "cancel" },
            ]
        );
    };
    
    // --- 4. Submission Logic (Update) ---
    const handleUpdate = async () => {
        if (!product || !product.name.trim() || product.quantity <= 0 || product.price <= 0) {
            Alert.alert("Validation Error", "Please ensure all fields are valid.");
            return;
        }

        setIsSaving(true);
        try {
            await updateProduct(product); 
            Alert.alert("Success", `Book "${product.name}" updated successfully!`);
            router.replace('/(tabs)'); 
        } catch (error) {
            console.error("Failed to update product:", error);
            Alert.alert("Error", "Could not save changes to inventory.");
        } finally {
            setIsSaving(false);
        }
    };

    // --- 5. Deletion Logic (Delete) ---
    const handleDelete = () => {
        Alert.alert(
            "Permanently Delete Book?",
            `Are you sure you want to delete "${product?.name}"? This cannot be undone.`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        if (!product) return;
                        try {
                            await deleteProduct(product.id);
                            Alert.alert("Deleted", "Book successfully removed.");
                            router.replace('/(tabs)');
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete the book.");
                        }
                    }
                }
            ]
        );
    };

    // --- 6. Dynamic Header Integration (CRITICAL FOR U) ---
    useLayoutEffect(() => {
        if (product) {
            navigation.setOptions({
                // Set header title dynamically
                title: isSaving ? 'Saving...' : product.name, 
                // Header Save Button
                headerRight: () => (
                    <TouchableOpacity onPress={handleUpdate} disabled={isSaving}>
                        <Ionicons 
                            name="save-outline" 
                            size={24} 
                            color={isSaving ? '#999' : PRIMARY_BLUE} 
                            style={{marginRight: 10}}
                        />
                    </TouchableOpacity>
                ),
                // Theme application to header bar
                headerTintColor: isDark ? DARK_TEXT : LIGHT_TEXT,
                headerStyle: { backgroundColor: isDark ? DARK_BG : LIGHT_CARD_BG },
            });
        }
    }, [navigation, product, isSaving, isDark]);

    // --- Loading State ---
    if (isLoading || !product) {
        return (
            <View style={[styles.loadingContainer, isDark && {backgroundColor: DARK_BG}]}>
                <ActivityIndicator size="large" color={PRIMARY_BLUE} />
                <Text style={[styles.loadingText, isDark && styles.darkText]}>Loading Book Details...</Text>
            </View>
        );
    }

    // --- UI Components ---
    const ImageComponent = () => (
        <TouchableOpacity onPress={showImageOptions} style={[styles.imagePlaceholder, isDark && {backgroundColor: '#282828'}]} disabled={isSaving}>
            {product.imagePath ? (
                <Image source={{ uri: product.imagePath }} style={styles.productImage} />
            ) : (
                <View style={[styles.placeholderIconContainer, isDark && {borderColor: '#555'}]}>
                    <Ionicons name="camera-outline" size={40} color="#999" />
                    <Text style={[styles.placeholderText, isDark && {color: '#ccc'}]}>Tap to Change Image</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.safeArea, isDark && {backgroundColor: DARK_BG}]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardContainer}
            >
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    
                    <ImageComponent />
                    
                    <FormInput
                        label="Book Title"
                        value={product.name}
                        onChangeText={(text) => handleChange('name', text)}
                        iconName="book-outline"
                        isDark={isDark}
                    />
                    
                    <View style={styles.twoColumnContainer}>
                        <View style={styles.halfWidth}>
                            <FormInput
                                label="Quantity"
                                value={product.quantity.toString()}
                                onChangeText={(text) => handleChange('quantity', text)}
                                keyboardType="numeric"
                                iconName="layers-outline"
                                unit="pcs"
                                isDark={isDark}
                            />
                        </View>
                        <View style={styles.halfWidth}>
                            <FormInput
                                label="Price"
                                value={product.price.toFixed(2)}
                                onChangeText={(text) => handleChange('price', text)}
                                keyboardType="decimal-pad"
                                iconName="pricetag-outline"
                                unit="$"
                                isDark={isDark}
                            />
                        </View>
                    </View>
                    
                    {/* 🎯 NEW SAVE BUTTON ON THE PAGE */}
                    <TouchableOpacity 
                        style={[styles.saveButton, isSaving && { opacity: 0.6 }]}
                        onPress={handleUpdate} 
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.saveButtonText}>Update Product</Text>
                        )}
                    </TouchableOpacity>

                    {/* Delete Button */}
                    <TouchableOpacity 
                        style={styles.deleteButton}
                        onPress={handleDelete}
                        disabled={isSaving}
                    >
                        <Ionicons name="trash-outline" size={20} color="#FFF" style={{marginRight: 8}} />
                        <Text style={styles.deleteButtonText}>Delete This Book</Text>
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// --- STYLES ---

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: LIGHT_BG },
    darkText: { color: DARK_TEXT },
    keyboardContainer: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 10, fontSize: 16 },
    contentContainer: { padding: 20, paddingBottom: 40 },
    // Form Inputs
    inputGroup: { marginBottom: 15 },
    label: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        paddingHorizontal: 15,
        // Theming handled inline
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, paddingVertical: 12, fontSize: 16 },
    inputUnit: { fontSize: 16, fontWeight: '600', marginLeft: 5 },
    // Image & Placeholder
    imagePlaceholder: {
        height: 220,
        width: '100%',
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
        borderRadius: 10,
        borderStyle: 'dashed',
        borderColor: '#ccc',
    },
    placeholderText: { marginTop: 8, fontWeight: '500', fontSize: 14 },
    productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    // Responsive Layout
    twoColumnContainer: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -5, },
    halfWidth: { flex: 1, marginHorizontal: 5 },
    // Buttons
    saveButton: { // 🎯 NEW SAVE BUTTON STYLE
        marginTop: 30,
        backgroundColor: PRIMARY_BLUE,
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
    deleteButton: {
        marginTop: 15,
        backgroundColor: DELETE_RED,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        flexDirection: 'row',
    },
    deleteButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});