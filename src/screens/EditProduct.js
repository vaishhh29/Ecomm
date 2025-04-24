// screens/EditProduct.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Modal,
  Alert
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const EditProduct = ({ route }) => {
  const navigation = useNavigation();
  const { product, categoryId } = route.params;
  
  const [productName, setProductName] = useState(product.name);
  const [originalPrice, setOriginalPrice] = useState(product.price.toString());
  const [discountPrice, setDiscountPrice] = useState(product.discountPrice.toString());
  const [description, setDescription] = useState(product.description || '');
  const [isActive, setIsActive] = useState(product.isActive);
  const [image, setImage] = useState(product.image);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(categoryId);
  const [subcategoryModalVisible, setSubcategoryModalVisible] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState(product.subcategoryId || '');

  // Sample categories data (in a real app, this would come from a global state or API)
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

  // Sample subcategories data organized by categoryId
  const subcategories = {
    '1': [
      { id: '101', name: 'Fresh Fruits', isActive: true },
      { id: '102', name: 'Fresh Vegetables', isActive: true },
      { id: '103', name: 'Organic Produce', isActive: true },
      { id: '104', name: 'Herbs & Seasonings', isActive: true }
    ],
    '2': [
      { id: '201', name: 'Milk & Yogurt', isActive: true },
      { id: '202', name: 'Cheese', isActive: true },
      { id: '203', name: 'Eggs', isActive: true },
      { id: '204', name: 'Breakfast Cereals', isActive: true }
    ],
    '3': [
      { id: '301', name: 'Chips & Crisps', isActive: true },
      { id: '302', name: 'Cookies & Biscuits', isActive: true },
      { id: '303', name: 'Soft Drinks', isActive: true },
      { id: '304', name: 'Juices', isActive: true }
    ],
    '4': [
      { id: '401', name: 'Bread', isActive: true },
      { id: '402', name: 'Cakes', isActive: true },
      { id: '403', name: 'Pastries', isActive: true },
      { id: '404', name: 'Ice Cream', isActive: true }
    ],
    '5': [
      { id: '501', name: 'Pasta & Noodles', isActive: true },
      { id: '502', name: 'Rice & Grains', isActive: true },
      { id: '503', name: 'Canned Foods', isActive: true },
      { id: '504', name: 'Ready-to-eat', isActive: true }
    ]
  };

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

  // Reset subcategory when category changes
  useEffect(() => {
    setSelectedSubcategory('');
  }, [selectedCategory]);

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

    if (!selectedCategory) {
      Alert.alert("Error", "Please select a category");
      return;
    }

    if (!selectedSubcategory) {
      Alert.alert("Error", "Please select a subcategory");
      return;
    }

    if (!image) {
      Alert.alert("Error", "Please select or enter an image URL");
      return;
    }

    // Create updated product object
    const updatedProduct = {
      ...product,
      name: productName,
      price: parseFloat(originalPrice),
      discountPrice: discountPrice ? parseFloat(discountPrice) : parseFloat(originalPrice),
      description,
      categoryId: selectedCategory,
      subcategoryId: selectedSubcategory,
      isActive,
      image
    };

    // In a real app, you would update state or call an API here
    // For now, just show a success message and navigate back
    Alert.alert(
      "Success",
      "Product updated successfully",
      [
        { 
          text: "OK", 
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this product?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => {
            // In a real app, you would delete from state or call an API here
            Alert.alert(
              "Product Deleted",
              "The product has been deleted successfully",
              [
                { 
                  text: "OK", 
                  onPress: () => navigation.goBack()
                }
              ]
            );
          }
        }
      ]
    );
  };

  const handleSelectImage = (selectedImage) => {
    setImage(selectedImage.url);
    setImageUrl('');
    setImageModalVisible(false);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category.id);
    setCategoryModalVisible(false);
  };

  const handleSubcategorySelect = (subcategory) => {
    setSelectedSubcategory(subcategory.id);
    setSubcategoryModalVisible(false);
  };

  // Get current subcategories based on selected category
  const currentSubcategories = subcategories[selectedCategory] || [];

  // Get subcategory name for display
  const getSubcategoryName = () => {
    if (!selectedCategory || !selectedSubcategory) return "Select Subcategory";
    
    const subcategoryList = subcategories[selectedCategory] || [];
    const subcategory = subcategoryList.find(sc => sc.id === selectedSubcategory);
    return subcategory ? subcategory.name : "Select Subcategory";
  };

  return (
    <View style={styles.container}>
      <Header title="Edit Product"
      showBackButton={true}
      onBackPress={() => navigation.goBack()}
      onMenuPress={() => {}} // Empty function as fallback
      />
      
      <ScrollView style={styles.content}>
        {/* Image Preview */}
        <View style={styles.imagePreviewContainer}>
          {image ? (
            <Image 
              source={{ uri: image }} 
              style={styles.imagePreview}
              onError={() => {
                Alert.alert("Error", "Failed to load image. Please select another image.");
                setImage(null);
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
            <Text style={styles.imageButtonText}>Change Image</Text>
          </TouchableOpacity>
          
          <Text style={styles.orText}>OR</Text>
          
          <View style={styles.urlContainer}>
            <TextInput
              style={styles.urlInput}
              placeholder="Paste image URL"
              value={imageUrl}
              onChangeText={(text) => {
                setImageUrl(text);
                if (text) {
                  setImage(text);
                } else if (product.image) {
                  setImage(product.image);
                }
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
            {selectedCategory 
              ? categories.find(c => c.id === selectedCategory)?.name || "Select Category"
              : "Select Category"
            }
          </Text>
          <Text style={styles.dropdownEmoji}>🔽</Text>
        </TouchableOpacity>
        
        {/* Subcategory Selection - NEW */}
        <TouchableOpacity 
          style={[
            styles.categorySelector, 
            { marginTop: 0 },
            !selectedCategory && styles.disabledSelector
          ]}
          onPress={() => {
            if (selectedCategory) {
              setSubcategoryModalVisible(true);
            } else {
              Alert.alert("Error", "Please select a category first");
            }
          }}
          disabled={!selectedCategory}
        >
          <Text style={[
            styles.selectorLabel,
            !selectedCategory && styles.disabledText
          ]}>
            {getSubcategoryName()}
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
        
        <View style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>Delete Product</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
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
                {imageOptions.map((img) => (
                  <TouchableOpacity 
                    key={img.id}
                    style={styles.imageOption}
                    onPress={() => handleSelectImage(img)}
                  >
                    <Image 
                      source={{ uri: img.url }} 
                      style={styles.optionImage}
                    />
                    <Text style={styles.imageLabel} numberOfLines={1}>
                      {img.label}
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
                    selectedCategory === cat.id && styles.selectedCategory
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
                        selectedCategory === cat.id && styles.selectedCategoryText
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </View>
                  {selectedCategory === cat.id && (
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
      
      {/* Subcategory Selection Modal - NEW */}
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
              {currentSubcategories.map(subcat => (
                <TouchableOpacity
                  key={subcat.id}
                  style={[
                    styles.categoryItem,
                    selectedSubcategory === subcat.id && styles.selectedCategory
                  ]}
                  onPress={() => handleSubcategorySelect(subcat)}
                >
                  <View style={styles.categoryItemContent}>
                    <Text 
                      style={[
                        styles.categoryText,
                        selectedSubcategory === subcat.id && styles.selectedCategoryText
                      ]}
                    >
                      {subcat.name}
                    </Text>
                  </View>
                  {selectedSubcategory === subcat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
              
              {currentSubcategories.length === 0 && (
                <View style={styles.noSubcatsContainer}>
                  <Text style={styles.noSubcatsText}>
                    No subcategories available for this category
                  </Text>
                </View>
              )}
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
  imagePreviewContainer: {
    alignItems: 'center',
    marginVertical: 15,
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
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
  disabledSelector: {
    backgroundColor: '#f0f0f0',
    borderColor: '#e0e0e0',
  },
  disabledText: {
    color: '#aaa',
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
  buttonsContainer: {
    marginBottom: 30,
  },
  saveButton: {
    backgroundColor: '#2e8b57',
    borderRadius: 5,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d9534f',
    borderRadius: 5,
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#d9534f',
    fontWeight: '600',
    fontSize: 16,
  },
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
  noSubcatsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noSubcatsText: {
    color: '#666',
    fontStyle: 'italic',
  }
});

export default EditProduct;