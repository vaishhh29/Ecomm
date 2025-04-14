// screens/ProductDetail.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch,
  Image
} from 'react-native';
import Header from '../components/Header';

const ProductDetail = ({ product }) => {
  const [productData, setProductData] = useState(product);
  const [isActive, setIsActive] = useState(product.isActive);

  // Mock stock data
  const [stockData, setStockData] = useState([
    { id: '1', date: '12 Apr 2025', quantity: 25, remainingStock: 18 },
    { id: '2', date: '10 Apr 2025', quantity: 30, remainingStock: 12 },
    { id: '3', date: '08 Apr 2025', quantity: 20, remainingStock: 0 }
  ]);

  return (
    <View style={styles.container}>
      <Header 
              title="Dashboard" 
              onMenuPress={() => navigation.openDrawer()} 
            />
      
      <ScrollView style={styles.content}>
        <View style={styles.productInfo}>
          <Image 
            source={{ uri: productData.image || 'https://via.placeholder.com/150' }} 
            style={styles.productImage} 
          />
          
          <View style={styles.infoContainer}>
            <Text style={styles.productName}>{productData.name}</Text>
            
            <View style={styles.priceContainer}>
              <View>
                <Text style={styles.priceLabel}>Original Price</Text>
                <Text style={styles.originalPrice}>₹{productData.price}</Text>
              </View>
              
              <View>
                <Text style={styles.priceLabel}>Discount Price</Text>
                <Text style={styles.discountPrice}>₹{productData.discountPrice}</Text>
              </View>
            </View>
            
            <View style={styles.statusContainer}>
              <Text style={styles.statusLabel}>Status:</Text>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ false: '#ccc', true: '#a3e4a3' }}
                thumbColor={isActive ? '#2e8b57' : '#f4f3f4'}
              />
              <Text style={styles.statusText}>
                {isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stock History</Text>
          
          {stockData.map(stock => (
            <View key={stock.id} style={styles.stockItem}>
              <View>
                <Text style={styles.stockDate}>{stock.date}</Text>
                <Text style={styles.stockQuantity}>Added: {stock.quantity} units</Text>
              </View>
              <Text style={[
                styles.remainingStock,
                { color: stock.remainingStock > 0 ? '#2e8b57' : '#d9534f' }
              ]}>
                Remaining: {stock.remainingStock}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.emojiIcon}>✏️</Text>
          <Text style={styles.buttonText}>Edit Product</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.stockButton]}>
          <Text style={styles.emojiIcon}>🛒</Text>
          <Text style={styles.buttonText}>Add Stock</Text>
        </TouchableOpacity>
      </View>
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
  },
  productInfo: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  productImage: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginBottom: 20,
  },
  infoContainer: {
    width: '100%',
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  originalPrice: {
    fontSize: 16,
    textDecorationLine: 'line-through',
    color: '#999',
  },
  discountPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e8b57',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  stockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
  },
  stockDate: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
  },
  stockQuantity: {
    fontSize: 14,
    color: '#666',
  },
  remainingStock: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    backgroundColor: '#3498db',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 5,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  stockButton: {
    backgroundColor: '#2e8b57',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  emojiIcon: {
    fontSize: 18,
  },
});

export default ProductDetail;