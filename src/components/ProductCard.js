import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const ProductCard = ({ product }) => {
  const navigation = useNavigation();
  const [productDetails, setProductDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const [productRes, imagesRes] = await Promise.all([
          fetch(`https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app//ecomapp/products/${product.id}/`),
          fetch(`https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app//ecomapp/products/${product.id}/images/`)
        ]);
  
        if (!productRes.ok || !imagesRes.ok) {
          throw new Error('Failed to fetch product data or images');
        }
  
        const productData = await productRes.json();
        const imagesData = await imagesRes.json();
  
        // Assign image to productData if images are available
        if (imagesData.length > 0) {
          productData.image = `https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app/${imagesData[0].image}`;
        }
  
        setProductDetails(productData);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching product details or images:', err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchProductDetails();
  }, [product.id]);
  
  
  const handleProductPress = () => {
    // Navigate to the product variations screen with the product data
    navigation.navigate('ProductVariants', {
      product: productDetails || product
    });
  };
  
  if (loading) {
    return (
      <View style={[styles.productCard, styles.loadingContainer]}>
        <ActivityIndicator size="small" color="#2e8b57" />
      </View>
    );
  }
  
  if (error) {
    return (
      <TouchableOpacity style={styles.productCard} onPress={handleProductPress}>
        <View style={styles.productInfo}>
          <Image 
            source={{ uri: product.image || 'https://via.placeholder.com/60' }} 
            style={styles.productImage} 
          />
          <View style={styles.productDetails}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productBrand}>{product.brand}</Text>
            <Text numberOfLines={2} style={styles.productDescription}>
              {product.description}
            </Text>
            <Text style={styles.errorText}>Could not fetch status</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
  
  const displayProduct = productDetails || product;
  
  return (
    <TouchableOpacity style={styles.productCard} onPress={handleProductPress}>
      <View style={styles.productInfo}>
        <Image 
          source={{ uri: displayProduct.image || 'https://via.placeholder.com/60' }} 
          style={styles.productImage} 
        />
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{displayProduct.name}</Text>
          <Text style={styles.productBrand}>{displayProduct.brand}</Text>
        </View>
      </View>
      <View style={[
        styles.statusBadge, 
        displayProduct.is_active ? styles.activeBadge : styles.inactiveBadge
      ]}>
        <Text style={[
          styles.statusText,
          displayProduct.is_active ? styles.activeStatusText : styles.inactiveStatusText
        ]}>
          {displayProduct.is_active ? 'Active' : 'Inactive'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    position: 'relative',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 120,
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: '#f0f0f0',
  },
  productDetails: {
    flex: 1,
    paddingRight: 60, // Space for the status badge
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  productBrand: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  productDescription: {
    fontSize: 13,
    color: '#777',
    lineHeight: 18,
  },
  errorText: {
    fontSize: 12,
    color: '#f44336',
    marginTop: 4,
  },
  statusBadge: {
    position: 'absolute',
    top: 15,
    right: 15,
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
});

export default ProductCard;