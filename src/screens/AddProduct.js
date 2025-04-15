// screens/AddProduct.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Switch,
  Image,
  Modal,
  Alert,
  FlatList
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

// Product Card Component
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
            {product.discountPrice < product.price && (
              <Text style={styles.originalPrice}>₹{product.price}</Text>
            )}
          </View>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.productStatus}
        onPress={(e) => {
          e.stopPropagation();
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

// Add Product Modal Component
const AddProductModal = ({ visible, onClose, onSave, categories }) => {
  const [productName, setProductName] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format', label: 'Apples' },
    { id: 2, url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format', label: 'Bananas' },
    { id: 3, url: 'https://images.unsplash.com/photo-1592924357229-a41f1e32e3db?w=500&auto=format', label: 'Tomatoes' },
    { id: 4, url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format', label: 'Milk' },
    { id: 5, url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format', label: 'Butter' },
    { id: 6, url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format', label: 'Chips' },
    { id: 7, url: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=500&auto=format', label: 'Soft Drinks' },
    { id: 8, url: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&auto=format', label: 'Bread' }
  ];

  const resetForm = () => {
    setProductName('');
    setOriginalPrice('');
    setDiscountPrice('');
    setDescription('');
    setCategory('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
  };

  const handleSave = () => {
    // Validate required fields
    if (!productName.trim()) {
      Alert.alert("Error", "Please enter a product name");
      return;
    }

    if (!originalPrice) {
      Alert.alert("Error", "Please enter a price");
      return;
    }

    if (!category) {
      Alert.alert("Error", "Please select a category");
      return;
    }

    if (!image && !imageUrl) {
      Alert.alert("Error", "Please select or enter an image URL");
      return;
    }

    onSave({
      id: Date.now().toString(),
      name: productName,
      price: parseFloat(originalPrice),
      discountPrice: discountPrice ? parseFloat(discountPrice) : parseFloat(originalPrice),
      description,
      categoryId: category,
      isActive,
      image: image || imageUrl
    });
    
    resetForm();
    onClose();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleSelectImage = (selectedImage) => {
    setImage(selectedImage.url);
    setImageModalVisible(false);
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory.id);
    setCategoryModalVisible(false);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <ScrollView>
            <Text style={styles.modalTitle}>Add New Product</Text>
            
            {/* Image Preview */}
            <View style={styles.imagePreviewContainer}>
              {(image || imageUrl) ? (
                <Image 
                  source={{ uri: image || imageUrl }} 
                  style={styles.imagePreview}
                  onError={() => {
                    Alert.alert("Error", "Failed to load image from URL. Please try another URL.");
                    setImage(null);
                    setImageUrl('');
                  }}
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderText}>📷</Text>
                </View>
              )}
            </View>
            
            {/* Image Selection Buttons */}
            <View style={styles.imageButtons}>
              <TouchableOpacity 
                style={styles.imageButton}
                onPress={() => setImageModalVisible(true)}
              >
                <Text style={styles.imageButtonText}>Choose Image</Text>
              </TouchableOpacity>
              
              <Text style={styles.orText}>OR</Text>
              
              <View style={styles.urlContainer}>
                <TextInput
                  style={styles.urlInput}
                  placeholder="Paste image URL"
                  value={imageUrl}
                  onChangeText={(text) => {
                    setImageUrl(text);
                    if (text) setImage(null);
                  }}
                />
              </View>
            </View>
            
            <TextInput
              style={styles.input}
              placeholder="Product Name"
              value={productName}
              onChangeText={setProductName}
            />
            
            {/* Category Selection */}
            <TouchableOpacity 
              style={styles.categorySelector}
              onPress={() => setCategoryModalVisible(true)}
            >
              <Text style={styles.selectorLabel}>
                {category 
                  ? categories.find(c => c.id === category)?.name
                  : "Select Category"
                }
              </Text>
              <Text style={styles.dropdownEmoji}>🔽</Text>
            </TouchableOpacity>
            
            {/* Price Fields */}
            <View style={styles.priceFields}>
              <View style={styles.priceField}>
                <Text style={styles.fieldLabel}>Original Price</Text>
                <TextInput
                  style={styles.input}
                  value={originalPrice}
                  onChangeText={setOriginalPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.priceField}>
                <Text style={styles.fieldLabel}>Discount Price</Text>
                <TextInput
                  style={styles.input}
                  value={discountPrice}
                  onChangeText={setDiscountPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            <Text style={styles.fieldLabel}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter product description"
              multiline
              numberOfLines={4}
            />
            
            <View style={styles.switchContainer}>
              <Text style={styles.fieldLabel}>Status</Text>
              <View style={styles.statusOptions}>
                <TouchableOpacity 
                  style={[
                    styles.statusOption, 
                    isActive && styles.selectedStatus
                  ]}
                  onPress={() => setIsActive(true)}
                >
                  <Text style={isActive ? styles.selectedStatusText : styles.statusOptionText}>
                    Active
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.statusOption,
                    !isActive && styles.selectedStatus
                  ]}
                  onPress={() => setIsActive(false)}
                >
                  <Text style={!isActive ? styles.selectedStatusText : styles.statusOptionText}>
                    Inactive
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalButton} onPress={handleCancel}>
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
      
      {/* Image Selection Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.imageModalContent]}>
            <Text style={styles.modalTitle}>Select Image</Text>
            
            <ScrollView style={styles.imageGrid}>
              <View style={styles.imagesRow}>
                {imageOptions.map((image) => (
                  <TouchableOpacity 
                    key={image.id}
                    style={styles.imageOption}
                    onPress={() => handleSelectImage(image)}
                  >
                    <Image 
                      source={{ uri: image.url }} 
                      style={styles.optionImage}
                    />
                    <Text style={styles.imageLabel} numberOfLines={1}>
                      {image.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Category Selection Modal */}
      <Modal
        visible={categoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Category</Text>
            
            <ScrollView style={styles.categoryList}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem,
                    category === cat.id && styles.selectedCategory
                  ]}
                  onPress={() => handleCategorySelect(cat)}
                >
                  <View style={styles.categoryItemContent}>
                    <Image 
                      source={{ uri: cat.image || 'https://via.placeholder.com/40' }} 
                      style={styles.categoryItemImage} 
                    />
                    <Text 
                      style={[
                        styles.categoryText,
                        category === cat.id && styles.selectedCategoryText
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </View>
                  {category === cat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setCategoryModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const AddProduct = () => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [products, setProducts] = useState([
    { 
      id: '101', 
      name: 'Apples', 
      isActive: true, 
      price: 120, 
      discountPrice: 99, 
      image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format',
      categoryId: '1',
      description: 'Fresh red apples from Himachal Pradesh'
    },
    { 
      id: '102', 
      name: 'Bananas', 
      isActive: true, 
      price: 60, 
      discountPrice: 55, 
      image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format',
      categoryId: '1',
      description: 'Organic bananas'
    },
    { 
      id: '103', 
      name: 'Tomatoes', 
      isActive: false, 
      price: 40, 
      discountPrice: 35, 
      image: 'https://images.unsplash.com/photo-1592924357229-a41f1e32e3db?w=500&auto=format',
      categoryId: '1',
      description: 'Farm fresh tomatoes'
    },
    { 
      id: '201', 
      name: 'Milk', 
      isActive: true, 
      price: 60, 
      discountPrice: 55, 
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format',
      categoryId: '2',
      description: 'Full cream milk (1 liter)'
    },
    { 
      id: '401', 
      name: 'Bread', 
      isActive: true, 
      price: 40, 
      discountPrice: 35, 
      image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&auto=format',
      categoryId: '4',
      description: 'Whole wheat bread'
    }
  ]);

  // Categories data
  const categories = [
    {
      id: '1',
      name: 'Fruits & Vegetables',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format'
    },
    {
      id: '2',
      name: 'Dairy & Breakfast',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=500&auto=format'
    },
    {
      id: '3',
      name: 'Snacks & Beverages',
      isActive: false,
      image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=500&auto=format'
    },
    {
      id: '4',
      name: 'Bakery & Desserts',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1483695028939-5bb13f8648b0?w=500&auto=format'
    },
    {
      id: '5',
      name: 'Packaged Foods',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1626897573530-335b992d1678?w=500&auto=format'
    }
  ];

  const handleAddProduct = (newProduct) => {
    setProducts([...products, newProduct]);
  };

  const handleProductSelect = (product) => {
    // Handle product selection - could navigate to product details/edit screen
    Alert.alert("Product Selected", `You selected ${product.name}`);
  };

  const handleToggleStatus = (productId) => {
    setProducts(products.map(product => 
      product.id === productId 
        ? { ...product, isActive: !product.isActive } 
        : product
    ));
  };

  return (
    <View style={styles.container}>
      <Header title="Manage Products" onMenuPress={() => navigation.openDrawer()} />
      
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProductCard 
            product={item} 
            onPress={handleProductSelect}
            onToggleStatus={handleToggleStatus}
          />
        )}
        contentContainerStyle={styles.productsList}
      />
      
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.emojiIcon}>➕</Text>
        <Text style={styles.addButtonText}>Add Product</Text>
      </TouchableOpacity>
      
      <AddProductModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleAddProduct}
        categories={categories}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  productsList: {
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
    fontSize: 14,
    fontWeight: '600',
    color: '#2e8b57',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 12,
    color: '#888',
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
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    maxHeight: '80%',
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  imagePreview: {
    width: 120,
    height: 120,
    borderRadius: 10,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 36,
    color: '#aaa',
  },
  imageButtons: {
    marginBottom: 15,
    alignItems: 'center',
  },
  imageButton: {
    backgroundColor: '#3498db',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginBottom: 10,
  },
  imageButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  orText: {
    marginVertical: 5,
    color: '#666',
  },
  urlContainer: {
    width: '100%',
  },
  urlInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  categorySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  selectorLabel: {
    fontSize: 16,
    color: '#333',
  },
  dropdownEmoji: {
    fontSize: 16,
    color: '#666',
  },
  priceFields: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  priceField: {
    width: '48%',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  switchContainer: {
    marginBottom: 20,
  },
  statusOptions: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    overflow: 'hidden',
  },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  selectedStatus: {
    backgroundColor: '#2e8b57',
  },
  statusOptionText: {
    color: '#666',
  },
  selectedStatusText: {
    color: '#fff',
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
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
  
  // Image modal styles
  imageModalContent: {
    maxHeight: '70%',
  },
  imageGrid: {
    maxHeight: 300,
  },
  imagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageOption: {
    width: '48%',
    marginBottom: 15,
    alignItems: 'center',
  },
  optionImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginBottom: 5,
  },
  imageLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  
  // Category modal styles
  categoryModalContent: {
    maxHeight: '70%',
  },
  categoryList: {
    maxHeight: 300,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryItemImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  selectedCategory: {
    backgroundColor: '#e6f7ff',
  },
  categoryText: {
    fontSize: 16,
    color: '#333',
  },
  selectedCategoryText: {
    fontWeight: '600',
    color: '#3498db',
  },
  checkmark: {
    fontSize: 18,
    color: '#3498db',
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 5,
    marginTop: 10,
  },
  closeButtonText: {
    fontWeight: '600',
    color: '#333',
  },
});

export default AddProduct;