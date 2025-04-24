// screens/CategoryDetail.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch,
  Modal,
  TextInput,
  Image
} from 'react-native';
import Header from '../components/Header';

const ProductCard = ({ product, onPress }) => {
  return (
    <TouchableOpacity style={styles.productCard} onPress={() => onPress(product)}>
      <View style={styles.productInfo}>
        <Image 
          source={{ uri: product.image || 'https://via.placeholder.com/50' }} 
          style={styles.productImage} 
        />
        <View>
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.discountPrice}>₹{product.discountPrice}</Text>
            <Text style={styles.originalPrice}>₹{product.price}</Text>
          </View>
        </View>
      </View>
      <View style={styles.productStatus}>
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: product.isActive ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {product.isActive ? 'Active' : 'Inactive'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const AddProductModal = ({ visible, onClose, onSave, categoryId }) => {
  const [productName, setProductName] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [isActive, setIsActive] = useState(true);

  const handleSave = () => {
    if (productName.trim() && originalPrice && discountPrice) {
      onSave({
        id: Date.now().toString(),
        name: productName,
        price: parseFloat(originalPrice),
        discountPrice: parseFloat(discountPrice),
        isActive,
        categoryId
      });
      setProductName('');
      setOriginalPrice('');
      setDiscountPrice('');
      setIsActive(true);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add New Product</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Product Name"
            value={productName}
            onChangeText={setProductName}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Original Price"
            value={originalPrice}
            onChangeText={setOriginalPrice}
            keyboardType="numeric"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Discount Price"
            value={discountPrice}
            onChangeText={setDiscountPrice}
            keyboardType="numeric"
          />
          
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Active</Text>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: '#ccc', true: '#a3e4a3' }}
              thumbColor={isActive ? '#2e8b57' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]} 
              onPress={handleSave}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const CategoryDetail = ({ category, onProductSelect }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [categoryData, setCategoryData] = useState(category);
  const [isActive, setIsActive] = useState(category.isActive);

  const handleAddProduct = (newProduct) => {
    const updatedCategory = {
      ...categoryData,
      products: [...categoryData.products, newProduct]
    };
    setCategoryData(updatedCategory);
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Category" 
        onMenuPress={() => navigation.openDrawer()} 
        // showBackButton={true}
        // onBackPress={() => navigation.goBack()}
        // onMenuPress={() => {}}
      />
      
      <View style={styles.categoryInfo}>
        <Image 
          source={{ uri: categoryData.image || 'https://via.placeholder.com/80' }} 
          style={styles.categoryImage} 
        />
        <View style={styles.categoryDetails}>
          <Text style={styles.categoryName}>{categoryData.name}</Text>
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
          <Text style={styles.productsCount}>
            {categoryData.products.length} Products
          </Text>
        </View>
      </View>
      
      <Text style={styles.sectionTitle}>Products</Text>
      
      <ScrollView style={styles.content}>
        {categoryData.products.map(product => (
          <ProductCard 
            key={product.id} 
            product={product} 
            onPress={onProductSelect}
          />
        ))}
      </ScrollView>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.emojiIcon}>➕</Text>
          <Text style={styles.addButtonText}>Add Product</Text>
        </TouchableOpacity>
      </View>
      
      <AddProductModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleAddProduct}
        categoryId={categoryData.id}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  categoryInfo: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 15,
  },
  categoryDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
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
  productsCount: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    margin: 15,
  },
  content: {
    flex: 1,
    paddingHorizontal: 15,
  },
  productCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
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
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  discountPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2e8b57',
    marginRight: 10,
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  productStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  buttonContainer: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  addButton: {
    backgroundColor: '#2e8b57',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  emojiIcon: {
    fontSize: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 5,
    marginHorizontal: 5,
    backgroundColor: '#f0f0f0',
  },
  saveButton: {
    backgroundColor: '#2e8b57',
  },
  buttonText: {
    fontWeight: '600',
    color: '#333',
  },
  saveButtonText: {
    color: '#fff',
  },
});

export default CategoryDetail;