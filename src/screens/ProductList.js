// screens/ProductList.js - Updated handleProductSelect function
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Alert
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const ProductCard = ({ product, onPress, onToggleStatus }) => {
  return (
    <TouchableOpacity style={styles.productCard} onPress={() => onPress(product)}>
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

const ProductList = ({ route }) => {
  const navigation = useNavigation();
  const { category } = route.params;
  const [products, setProducts] = useState(category.products || []);
  
  const handleProductSelect = (product) => {
    // Navigate to edit product screen instead of product detail
    navigation.navigate('EditProduct', { product, categoryId: category.id });
  };

  const handleToggleStatus = (productId) => {
    setProducts(products.map(product => 
      product.id === productId 
        ? { ...product, isActive: !product.isActive } 
        : product
    ));
  };

  const handleAddProduct = () => {
    navigation.navigate('AddProduct', { categoryId: category.id });
  };

  return (
    <View style={styles.container}>
      <Header 
        title={category.name}
        onMenuPress={() => navigation.goBack()}
        backButton={true}
      />
      
      <ScrollView style={styles.content}>
        {products.length > 0 ? (
          products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onPress={handleProductSelect}
              onToggleStatus={handleToggleStatus}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No products in this category</Text>
          </View>
        )}
      </ScrollView>
      
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={handleAddProduct}
      >
        <Text style={styles.emojiIcon}>➕</Text>
        <Text style={styles.addButtonText}>Add Product</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 15,
  },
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
    width: 50,
    height: 50,
    borderRadius: 8,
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
    fontSize: 16,
    fontWeight: '700',
    color: '#2e8b57',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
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
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#2e8b57',
    borderRadius: 30,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  emojiIcon: {
    fontSize: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default ProductList;