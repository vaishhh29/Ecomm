// components/AddProductModal.js
import React, { useState, useEffect } from 'react';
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

const AddProductModal = ({ visible, onClose, onSave, categories }) => {
  const [productName, setProductName] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [subcategoryModalVisible, setSubcategoryModalVisible] = useState(false);

  // Sample subcategory data
  const subcategories = {
    'cat1': [
      { id: 'subcat1_1', name: 'Fresh Fruits', image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format' },
      { id: 'subcat1_2', name: 'Imported Fruits', image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format' },
      { id: 'subcat1_3', name: 'Seasonal Fruits', image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=500&auto=format' }
    ],
    'cat2': [
      { id: 'subcat2_1', name: 'Green Vegetables', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&auto=format' },
      { id: 'subcat2_2', name: 'Root Vegetables', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format' },
      { id: 'subcat2_3', name: 'Exotic Vegetables', image: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=500&auto=format' }
    ],
    'cat3': [
      { id: 'subcat3_1', name: 'Full Cream Milk', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format' },
      { id: 'subcat3_2', name: 'Cheese', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&auto=format' },
      { id: 'subcat3_3', name: 'Yogurt', image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=500&auto=format' }
    ],
    'cat4': [
      { id: 'subcat4_1', name: 'Whole Wheat', image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&auto=format' },
      { id: 'subcat4_2', name: 'Multigrain', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format' },
      { id: 'subcat4_3', name: 'Gluten Free', image: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=500&auto=format' }
    ]
  };

  // Reset subcategory when category changes
  useEffect(() => {
    setSubcategory('');
  }, [category]);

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
    setSubcategory('');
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
      subcategoryId: subcategory || null,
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

  const handleSubcategorySelect = (selectedSubcategory) => {
    setSubcategory(selectedSubcategory.id);
    setSubcategoryModalVisible(false);
  };

  // Get available subcategories for selected category
  const getAvailableSubcategories = () => {
    return category && subcategories[category] ? subcategories[category] : [];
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
            
            {/* Subcategory Selection - Only visible when category is selected */}
            {category && (
              <TouchableOpacity 
                style={styles.categorySelector}
                onPress={() => setSubcategoryModalVisible(true)}
              >
                <Text style={styles.selectorLabel}>
                  {subcategory 
                    ? getAvailableSubcategories().find(sc => sc.id === subcategory)?.name
                    : "Select Subcategory (Optional)"
                  }
                </Text>
                <Text style={styles.dropdownEmoji}>🔽</Text>
              </TouchableOpacity>
            )}
            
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

      {/* Subcategory Selection Modal */}
      <Modal
        visible={subcategoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSubcategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Subcategory</Text>
            
            <ScrollView style={styles.categoryList}>
              {getAvailableSubcategories().map(subcat => (
                <TouchableOpacity
                  key={subcat.id}
                  style={[
                    styles.categoryItem,
                    subcategory === subcat.id && styles.selectedCategory
                  ]}
                  onPress={() => handleSubcategorySelect(subcat)}
                >
                  <View style={styles.categoryItemContent}>
                    <Image 
                      source={{ uri: subcat.image || 'https://via.placeholder.com/40' }} 
                      style={styles.categoryItemImage} 
                    />
                    <Text 
                      style={[
                        styles.categoryText,
                        subcategory === subcat.id && styles.selectedCategoryText
                      ]}
                    >
                      {subcat.name}
                    </Text>
                  </View>
                  {subcategory === subcat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setSubcategoryModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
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

export default AddProductModal;