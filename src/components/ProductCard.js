// components/ProductCard.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const ProductCard = ({ product, onToggleStatus, categoryId }) => {
  const navigation = useNavigation();
  
  const handleProductPress = () => {
    navigation.navigate('EditProduct', {
      product,
      categoryId
    });
  };
  
  return (
    <TouchableOpacity style={styles.productCard} onPress={handleProductPress}>
      <View style={styles.productInfo}>
        <Image 
          source={{ uri: product.image || 'https://via.placeholder.com/50' }} 
          style={styles.productImage} 
        />
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.discountPrice}>₹{product.discountPrice}</Text>
            <Text style={styles.originalPrice}>₹{product.price}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.productStatus}
        onPress={(e) => {
          e.stopPropagation(); // Prevent triggering the card's onPress
          onToggleStatus(product.id);
        }}
      >
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: product.isActive ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {product.isActive ? 'Active' : 'Inactive'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  productCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 15,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  discountPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2e8b57',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  productStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 15,
    backgroundColor: '#f5f5f5',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  }
});

export default ProductCard;