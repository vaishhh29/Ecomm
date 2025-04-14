// screens/AddStock.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList,
  Image
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const ProductStockItem = ({ product, onAddStock }) => {
  const [quantity, setQuantity] = useState('');

  const handleAddStock = () => {
    if (quantity && parseInt(quantity) > 0) {
      onAddStock(product.id, parseInt(quantity));
      setQuantity('');
    }
  };

  return (
    <View style={styles.productItem}>
      <View style={styles.productInfo}>
        <Image 
          source={{ uri: product.image || 'https://via.placeholder.com/50' }} 
          style={styles.productImage} 
        />
        <View>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productStock}>Current Stock: {product.stock}</Text>
        </View>
      </View>
      <View style={styles.addStockContainer}>
        <TextInput
          style={styles.quantityInput}
          value={quantity}
          onChangeText={setQuantity}
          placeholder="Qty"
          keyboardType="numeric"
        />
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddStock}
        >
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const AddStock = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([
    { 
      id: '1', 
      name: 'Apples', 
      stock: 45, 
      image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format',  // Local image
      category: '1'  // Fruits & Vegetables
    },
    { 
      id: '2', 
      name: 'Bananas', 
      stock: 30, 
      image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format', 
      category: '1'  // Fruits & Vegetables
    },
    { 
      id: '3', 
      name: 'Milk 1L', 
      stock: 25, 
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format', 
      category: '2'  // Dairy & Breakfast
    },
    { 
      id: '4', 
      name: 'Bread', 
      stock: 15, 
      image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&auto=format', 
      category: '4'  // Bakery & Desserts
    },
    { 
      id: '5', 
      name: 'Cheese', 
      stock: 20, 
      image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&auto=format', 
      category: '2'  // Dairy & Breakfast
    },
    { 
      id: '6', 
      name: 'Eggs (dozen)', 
      stock: 10, 
      image: 'https://images.unsplash.com/photo-1489726933853-010eb1484d1a?w=500&auto=format', 
      category: '2'  // Dairy & Breakfast
    },
    { 
      id: '7', 
      name: 'Rice 5kg', 
      stock: 8, 
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format', 
      category: '5'  // Packaged Foods
    },
    { 
      id: '8', 
      name: 'Chips', 
      stock: 50, 
      image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format',
      category: '3'  // Snacks & Beverages
    }
  ]);

  const handleAddStock = (productId, quantity) => {
    setProducts(products.map(item => {
      if (item.id === productId) {
        return { ...item, stock: item.stock + quantity };
      }
      return item;
    }));
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Header title="Add Stock" onMenuPress={() => navigation.openDrawer()} />
      
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.emojiIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search products"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.emojiIcon}>❌</Text>
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Text style={styles.emojiIcon}>🔄</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={filteredProducts}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ProductStockItem 
            product={item} 
            onAddStock={handleAddStock} 
          />
        )}
        contentContainerStyle={styles.productsList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 5,
    fontSize: 16,
  },
  emojiIcon: {
    fontSize: 20,
    marginRight: 5,
  },
  refreshButton: {
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  productsList: {
    padding: 15,
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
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
    borderRadius: 5,
    marginRight: 15,
  },
  productName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 5,
  },
  productStock: {
    fontSize: 14,
    color: '#666',
  },
  addStockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 8,
    width: 60,
    textAlign: 'center',
    marginRight: 10,
  },
  addButton: {
    backgroundColor: '#2e8b57',
    borderRadius: 5,
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
});

export default AddStock;