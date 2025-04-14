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
  Alert
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const AddProduct = () => {
  const navigation = useNavigation();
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

  // Categories data
  const categories = [
    { id: '1', name: 'Fruits & Vegetables' },
    { id: '2', name: 'Dairy & Breakfast' },
    { id: '3', name: 'Snacks & Beverages' },
    { id: '4', name: 'Bakery & Desserts' },
    { id: '5', name: 'Packaged Foods' },
    { id: '6', name: 'Personal Care' },
    { id: '7', name: 'Household Items' },
  ];

  const handleAddProduct = () => {
    // Validate required fields
    if (!productName || !originalPrice || !category) {
      Alert.alert("Required Fields", "Please fill in product name, price, and category");
      return;
    }

    // Code to add product
    console.log({
      name: productName,
      price: originalPrice,
      discountPrice,
      description,
      category,
      isActive,
      image: image || imageUrl
    });
    
    // Navigate back to dashboard after adding product
    navigation.navigate('Dashboard');
  };

  const handleImageSelection = () => {
    setImageModalVisible(true);
  };

  const handleImageFromGallery = () => {
    // In a real app, you would use react-native-image-picker or expo-image-picker here
    console.log("Open gallery to select image");
    // Mock image selection
    setImage('https://via.placeholder.com/150');
    setImageModalVisible(false);
  };

  const handleImageFromCamera = () => {
    // In a real app, you would use react-native-image-picker or expo-image-picker here
    console.log("Open camera to take photo");
    // Mock image selection
    setImage('https://via.placeholder.com/150');
    setImageModalVisible(false);
  };

  const handleImageUrl = () => {
    if (imageUrl) {
      setImage(imageUrl);
    }
    setImageModalVisible(false);
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory.id);
    setCategoryModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <Header title="Add Product" onMenuPress={() => navigation.openDrawer()} />
      
      <ScrollView>
        <View style={styles.content}>
          <View style={styles.imageContainer}>
            {image ? (
              <Image source={{ uri: image }} style={styles.productImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderEmoji}>📷</Text>
                <Text style={styles.placeholderText}>Add Product Image</Text>
              </View>
            )}
            <TouchableOpacity 
              style={styles.imageButton}
              onPress={handleImageSelection}
            >
              <Text style={styles.imageButtonText}>Choose Image</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.formContainer}>
            <Text style={styles.label}>Product Name</Text>
            <TextInput
              style={styles.input}
              value={productName}
              onChangeText={setProductName}
              placeholder="Enter product name"
            />
            
            <Text style={styles.label}>Category</Text>
            <TouchableOpacity 
              style={styles.pickerContainer}
              onPress={() => setCategoryModalVisible(true)}
            >
              <Text style={category ? styles.pickerText : styles.pickerPlaceholder}>
                {category ? categories.find(c => c.id === category)?.name : 'Select a category'}
              </Text>
              <Text style={styles.dropdownEmoji}>🔽</Text>
            </TouchableOpacity>
            
            <View style={styles.priceContainer}>
              <View style={styles.priceField}>
                <Text style={styles.label}>Original Price</Text>
                <TextInput
                  style={styles.input}
                  value={originalPrice}
                  onChangeText={setOriginalPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.priceField}>
                <Text style={styles.label}>Discount Price</Text>
                <TextInput
                  style={styles.input}
                  value={discountPrice}
                  onChangeText={setDiscountPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter product description"
              multiline
              numberOfLines={4}
            />
            
            <View style={styles.switchContainer}>
              <Text style={styles.label}>Status (Active/Inactive)</Text>
              <View style={styles.switchWrapper}>
                <Switch
                  value={isActive}
                  onValueChange={setIsActive}
                  trackColor={{ false: '#ccc', true: '#a3e4a3' }}
                  thumbColor={isActive ? '#2e8b57' : '#f4f3f4'}
                />
                <Text style={styles.switchLabel}>
                  {isActive ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddProduct}
        >
          <Text style={styles.emojiIcon}>➕</Text>
          <Text style={styles.addButtonText}>Add Product</Text>
        </TouchableOpacity>
      </View>

      {/* Image Selection Modal */}
      <Modal
        transparent={true}
        visible={imageModalVisible}
        animationType="slide"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Image</Text>
            
            <TouchableOpacity 
              style={styles.modalOption}
              onPress={handleImageFromGallery}
            >
              <Text style={styles.modalOptionIcon}>🖼️</Text>
              <Text style={styles.modalOptionText}>Choose from Gallery</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.modalOption}
              onPress={handleImageFromCamera}
            >
              <Text style={styles.modalOptionIcon}>📸</Text>
              <Text style={styles.modalOptionText}>Take a Photo</Text>
            </TouchableOpacity>
            
            <View style={styles.urlInputContainer}>
              <Text style={styles.modalOptionIcon}>🔗</Text>
              <TextInput
                style={styles.urlInput}
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="Enter image URL"
              />
              <TouchableOpacity 
                style={[styles.urlButton, !imageUrl && styles.urlButtonDisabled]}
                onPress={handleImageUrl}
                disabled={!imageUrl}
              >
                <Text style={styles.urlButtonText}>Use URL</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Category Selection Modal */}
      <Modal
        transparent={true}
        visible={categoryModalVisible}
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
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
                  <Text 
                    style={[
                      styles.categoryText,
                      category === cat.id && styles.selectedCategoryText
                    ]}
                  >
                    {cat.name}
                  </Text>
                  {category === cat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setCategoryModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 15,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  productImage: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
  },
  imagePlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 10,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  placeholderEmoji: {
    fontSize: 40,
    color: '#999',
  },
  placeholderText: {
    color: '#999',
    marginTop: 5,
  },
  imageButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  imageButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 12,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
  },
  pickerPlaceholder: {
    fontSize: 16,
    color: '#666',
  },
  dropdownEmoji: {
    fontSize: 16,
    color: '#666',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceField: {
    width: '48%',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  switchContainer: {
    marginBottom: 15,
  },
  switchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  switchLabel: {
    marginLeft: 10,
    fontSize: 16,
    color: '#666',
  },
  buttonContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  addButton: {
    backgroundColor: '#2e8b57',
    borderRadius: 8,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  emojiIcon: {
    fontSize: 18,
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalOptionIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#333',
  },
  urlInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  urlInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 8,
    marginRight: 8,
  },
  urlButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 5,
  },
  urlButtonDisabled: {
    backgroundColor: '#ccc',
  },
  urlButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  cancelButton: {
    marginTop: 15,
    backgroundColor: '#f7f7f7',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  
  // Category modal styles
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
});

export default AddProduct;