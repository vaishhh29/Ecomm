// screens/ProductVariant.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import Header from '../components/Header';
import AddVariationModal from '../models/AddVariationModal';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';


// API URL constant
const API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp';

const ProductVariant = ({ route }) => {
  const navigation = useNavigation();
  const { product: initialProduct } = route.params || {};
  
  const [product, setProduct] = useState(initialProduct || {});
  const [variations, setVariations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadingProductDetails, setLoadingProductDetails] = useState(false);
  
  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState(null);
  // Auth context for authenticated fetches
  const { authFetch } = useAuth();


  useEffect(() => {
    // Fetch full product details first
    const fetchProductDetails = async () => {
      if (!initialProduct || !initialProduct.id) {
        setLoading(false);
        return;
      }

      try {
        setLoadingProductDetails(true);
        const response = await fetch(`${API_URL}/products/${initialProduct.id}/`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log(`Fetched product details for ${initialProduct.id}:`, data);
        
        setProduct({...data, isActive: data.is_active});

      } catch (err) {
        console.error('Error fetching product details:', err);
        // If we can't fetch details, use the initial product data
        setProduct({...initialProduct, isActive: initialProduct.is_active});
      } finally {
        setLoadingProductDetails(false);
        // After product details are fetched, get variations
        fetchVariations(initialProduct.id);
      }
    };

    // Fetch variations for the product
    const fetchVariations = async (productId) => {
      if (!productId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Construct the URL for fetching variations
        const response = await fetch(`${API_URL}/products/${productId}/variations/`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log(`Fetched variations for product ${productId}:`, data);
        
        setVariations(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching variations:', err);
        setError('Failed to load product variations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    if (initialProduct && initialProduct.id) {
      fetchProductDetails();
    } else {
      setLoading(false);
    }
  }, [initialProduct]);

//   const toggleActiveStatus = async () => {
//   try {
//     const newStatus = !product.isActive;

//     setProduct(prev => ({ ...prev, isActive: newStatus }));

//     const response = await fetch(`${API_URL}/products/${product.id}/`, {
//       method: 'PATCH',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         is_active: newStatus
//       })
//     });

//     if (!response.ok) {
//       const text = await response.text();
//       throw new Error(text);
//     }

//   } catch (err) {
//     console.error(err);
//     Alert.alert('Error', 'Failed to update status');

//     setProduct(prev => ({ ...prev, isActive: !prev.isActive }));
//   }
// };

   const toggleActiveStatus = async () => {
    try {
      const newStatus = !product.isActive;
  
      setProduct(prev => ({
        ...prev,
        isActive: newStatus
      }));
  
      const response = await authFetch(`${API_URL}/products/${product.id}/`, {
        method: 'PATCH',
        body: JSON.stringify({
          is_active: newStatus
        })
      });
  
      if (!response || !response.ok) {
        const text = await response.text();
        throw new Error(text);
      }
  
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to update status');
  
      setProduct(prev => ({
        ...prev,
        isActive: !prev.isActive
      }));
    }
  };


   
  // Handle variation selection - now opens edit modal
  const handleVariationSelect = (variation) => {
    setSelectedVariation(variation);
    setModalVisible(true);
  };

  // Handle add variation
  const handleAddVariation = () => {
    setSelectedVariation(null); // Ensure we're in "add" mode, not "edit"
    setModalVisible(true);
  };

  // Handle successful save/update in modal
  const handleModalSuccess = (updatedVariation) => {
    if (selectedVariation) {
      // Update existing variation in list
      setVariations(prevVariations => 
        prevVariations.map(item => 
          item.id === updatedVariation.id ? updatedVariation : item
        )
      );
    } else {
      // Add new variation to list
      setVariations(prevVariations => [...prevVariations, updatedVariation]);
    }
  };

  if (!initialProduct) {
    return (
      <View style={styles.container}>
        <Header 
          title="Product Variations"
          onMenuPress={() => navigation.openDrawer()}
          onBackPress={() => navigation.goBack()}
          showBackButton={true}
        />
        <View style={styles.emptyStateContainer}>
          <Text style={styles.errorText}>Product information missing</Text>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loadingProductDetails) {
    return (
      <View style={styles.container}>
        <Header 
          title="Product Variations"
          onMenuPress={() => navigation.openDrawer()}
          onBackPress={() => navigation.goBack()}
          showBackButton={true}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e8b57" />
          <Text style={styles.loadingText}>Loading product details...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Product Variations"
        onMenuPress={() => navigation.openDrawer()}
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
      />
      
      {/* Product Information */}
      <View style={styles.productInfoContainer}>
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productBrand}>{product.brand}</Text>
          <Text style={styles.productCategory}>
            {product.category} {product.subcategory ? `› ${product.subcategory}` : ''}
          </Text>
          
          <TouchableOpacity
            onPress={toggleActiveStatus}
            style={[
              styles.statusBadge,
              product.isActive? styles.activeBadge : styles.inactiveBadge
            ]}
          >
            <Text
              style={[
                styles.statusText,
                product.isActive? styles.activeStatusText : styles.inactiveStatusText
              ]}
            >
              {product.isActive? 'Active' : 'Inactive'}
            </Text>
          </TouchableOpacity>
          
        </View>
      </View>
      
      <View style={styles.descriptionContainer}>
        <Text style={styles.descriptionTitle}>Description</Text>
        <Text style={styles.descriptionText}>{product.description}</Text>
        
        {product.warranty && (
          <View style={styles.additionalInfo}>
            <Text style={styles.additionalInfoTitle}>Warranty</Text>
            <Text style={styles.additionalInfoText}>{product.warranty}</Text>
          </View>
        )}
        
        {product.return_policy && (
          <View style={styles.additionalInfo}>
            <Text style={styles.additionalInfoTitle}>Return Policy</Text>
            <Text style={styles.additionalInfoText}>{product.return_policy}</Text>
          </View>
        )}
      </View>
      
      {/* Variations Section */}
      <View style={styles.variationsContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Variations</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={handleAddVariation}
          >
            <Text style={styles.addButtonText}>+ Add Variation</Text>
          </TouchableOpacity>
        </View>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2e8b57" />
            <Text style={styles.loadingText}>Loading variations...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : variations.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>No variations available for this product</Text>
            <TouchableOpacity 
              style={styles.createButton} 
              onPress={handleAddVariation}
            >
              <Text style={styles.createButtonText}>Create Variation</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView style={styles.variationsList}>
            {variations.map((variation) => (
              <TouchableOpacity 
                key={variation.id}
                style={styles.variationItem}
                onPress={() => handleVariationSelect(variation)}
              >
                <View style={styles.variationContent}>
                  <View style={styles.variationInfo}>
                    <Text style={styles.variationType}>
                      {variation.variation_type.charAt(0).toUpperCase() + variation.variation_type.slice(1)}
                    </Text>
                    <Text style={styles.variationValue}>{variation.value}</Text>
                    <View style={styles.priceContainer}>
                      <Text style={styles.offerPrice}>₹{variation.offer_price}</Text>
                      {variation.offer_price !== variation.price && (
                        <Text style={styles.regularPrice}>₹{variation.price}</Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.stockContainer}>
                    <Text style={[
                      styles.stockText,
                      variation.stock > 0 ? styles.inStockText : styles.outOfStockText
                    ]}>
                      {variation.stock > 0 
                        ? `In Stock (${variation.stock})` 
                        : 'Out of Stock'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
      
      {/* Floating Add Button */}
      <TouchableOpacity 
        style={styles.floatingAddButton} 
        onPress={handleAddVariation}
      >
        <Text style={styles.floatingAddButtonText}>+</Text>
      </TouchableOpacity>
      
      {/* Add/Edit Variation Modal */}
      <AddVariationModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        productId={product.id}
        productName={product.name}
        existingVariation={selectedVariation}
        onSuccess={handleModalSuccess}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  productInfoContainer: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  productInfo: {
    position: 'relative',
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    paddingRight: 80, // Space for the status badge
  },
  productBrand: {
    fontSize: 15,
    color: '#555',
    marginBottom: 6,
  },
  productCategory: {
    fontSize: 13,
    color: '#777',
  },
  statusBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: '#e6f7ef',
  },
  inactiveBadge: {
    backgroundColor: '#f0f0f0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeStatusText: {
    color: '#2e8b57',
  },
  inactiveStatusText: {
    color: '#999',
  },
  descriptionContainer: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
  },
  descriptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 6,
  },
  descriptionText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 10,
  },
  additionalInfo: {
    marginTop: 8,
  },
  additionalInfoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
  },
  additionalInfoText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  variationsContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
  },
  addButtonText: {
    fontSize: 12,
    color: '#2e8b57',
    fontWeight: '500',
  },
  variationsList: {
    flex: 1,
  },
  variationItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  variationContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  variationInfo: {
    flex: 1,
  },
  variationType: {
    fontSize: 12,
    color: '#777',
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  variationValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2e8b57',
    marginRight: 8,
  },
  regularPrice: {
    fontSize: 13,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  stockContainer: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inStockText: {
    color: '#2e8b57',
  },
  outOfStockText: {
    color: '#d9534f',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#d9534f',
    textAlign: 'center',
  },
  emptyStateContainer: {
    flex: 1,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#2e8b57',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 15,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#2e8b57',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  floatingAddButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default ProductVariant;