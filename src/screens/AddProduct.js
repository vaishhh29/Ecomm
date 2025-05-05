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
import { launchImageLibrary } from 'react-native-image-picker';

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
          <Text style={styles.categoryInfo}>
            {product.categoryName} {product.subcategoryName ? `› ${product.subcategoryName}` : ''}
          </Text>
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
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [categorySelectModalVisible, setCategorySelectModalVisible] = useState(false);
  const [subcategorySelectModalVisible, setSubcategorySelectModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Get selected category object
  const selectedCategory = categories.find(c => c.id === categoryId);
  // Get available subcategories for selected category
  const availableSubcategories = selectedCategory?.subcategories || [];
  const [isSubmitting, setIsSubmitting] = useState(false);

  const BASE_URL = 'https://api.capture360.ai/ecomapp'; // Replace with your API URL

  // Sample image options for quick selection
  const imageOptions = [
   ];

  const resetForm = () => {
    setProductName('');
    setOriginalPrice('');
    setDiscountPrice('');
    setDescription('');
    setCategoryId('');
    setSubcategoryId('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
  };

  const handleSave = async () => {
    if (!productName.trim()) {
      Alert.alert('Error', 'Please enter a product name.');
      return;
    }
  
    if (!originalPrice) {
      Alert.alert('Error', 'Please enter the original price.');
      return;
    }
  
    if (!categoryId) {
      Alert.alert('Error', 'Please select a category.');
      return;
    }
  
    if (!selectedImage) {
      Alert.alert('Error', 'Please select an image.');
      return;
    }
  
    setIsSubmitting(true);
  
    try {
      const formData = new FormData();
      formData.append('name', productName);
      formData.append('price', parseFloat(originalPrice)); // Ensure numeric fields are numbers
      formData.append('discount_price', parseFloat(discountPrice) || parseFloat(originalPrice));
      formData.append('description', description);
      formData.append('category_id', categoryId);
      formData.append('subcategory_id', subcategoryId || null);
      formData.append('is_active', isActive ? 'true' : 'false');
      formData.append('image', {
        uri: selectedImage,
        name: extractImageName(selectedImage),
        type: 'image/jpeg',
      });
  
      // Debugging: Log FormData fields manually
      console.log('FormData contents:');
      console.log('name:', productName);
      console.log('price:', parseFloat(originalPrice));
      console.log('discount_price:', parseFloat(discountPrice) || parseFloat(originalPrice));
      console.log('description:', description);
      console.log('category_id:', categoryId);
      console.log('subcategory_id:', subcategoryId || null);
      console.log('is_active:', isActive ? 'true' : 'false');
      console.log('image:', {
        uri: selectedImage,
        name: extractImageName(selectedImage),
        type: 'image/jpeg',
      });
  
      const response = await fetch(`${BASE_URL}/products/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server Error:', errorData);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
  
      const data = await response.json();
      Alert.alert('Success', 'Product added successfully');
      resetForm();
      onClose();
    } catch (error) {
      console.error('Error saving product:', error);
      Alert.alert('Error', error.message || 'Failed to save product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const extractImageName = (uri) => {
    return uri.split('/').pop().split('?')[0]; // basic extraction
  };
  

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleSelectImage = (image) => {
    setSelectedImage(image.url);
    setImageModalVisible(false);
  };

  const handlePickImageFromGallery = () => {
    const options = {
      mediaType: 'photo',
      maxWidth: 500,
      maxHeight: 500,
      quality: 0.7,
    };
  
    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        Alert.alert('Error', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const uri = response.assets[0].uri;
        setSelectedImage(uri);
        setImageUrl(''); // Clear URL if picking from gallery
      } else {
        Alert.alert('Error', 'No image selected. Please try again.');
      }
    });
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategoryId(selectedCategory.id);
    setSubcategoryId(''); // Reset subcategory when category changes
    setCategorySelectModalVisible(false);
  };

  const handleSubcategorySelect = (selectedSubcategory) => {
    setSubcategoryId(selectedSubcategory.id);
    setSubcategorySelectModalVisible(false);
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
              {selectedImage ? (
                <Image 
                  source={{ uri: selectedImage }} 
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
                onPress={handlePickImageFromGallery}
              >
                <Text style={styles.imageButtonText}>Choose Image</Text>
              </TouchableOpacity>
              
              {/* <Text style={styles.orText}>OR</Text>
              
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
              </View>*/}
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
              onPress={() => setCategorySelectModalVisible(true)}
            >
              <Text style={styles.selectorLabel}>
                {categoryId 
                  ? categories.find(c => c.id === categoryId)?.name
                  : "Select Category"
                }
              </Text>
              <Text style={styles.dropdownEmoji}>🔽</Text>
            </TouchableOpacity>
            
            {/* Subcategory Selection - Show only if category is selected */}
            {categoryId && availableSubcategories.length > 0 && (
              <TouchableOpacity 
                style={[styles.categorySelector, { marginTop: 10 }]}
                onPress={() => setSubcategorySelectModalVisible(true)}
              >
                <Text style={styles.selectorLabel}>
                  {subcategoryId 
                    ? availableSubcategories.find(s => s.id === subcategoryId)?.name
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
        visible={categorySelectModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCategorySelectModalVisible(false)}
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
                    categoryId === cat.id && styles.selectedCategory
                  ]}
                  onPress={() => handleCategorySelect(cat)}
                >
                  <View style={styles.categoryItemContent}>
                    <Image 
                      source={{ uri: cat.image || 'https://via.placeholder.com/40' }} 
                      style={styles.categoryItemImage} 
                    />
                    <View style={styles.categoryTextContainer}>
                      <Text 
                        style={[
                          styles.categoryText,
                          categoryId === cat.id && styles.selectedCategoryText
                        ]}
                      >
                        {cat.name}
                      </Text>
                      {cat.subcategories && cat.subcategories.length > 0 && (
                        <Text style={styles.subcategoriesCount}>
                          {cat.subcategories.length} subcategories
                        </Text>
                      )}
                    </View>
                  </View>
                  {categoryId === cat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setCategorySelectModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Subcategory Selection Modal */}
      <Modal
        visible={subcategorySelectModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSubcategorySelectModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Subcategory</Text>
            
            <ScrollView style={styles.categoryList}>
              {availableSubcategories.map(subcat => (
                <TouchableOpacity
                  key={subcat.id}
                  style={[
                    styles.categoryItem,
                    subcategoryId === subcat.id && styles.selectedCategory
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
                        subcategoryId === subcat.id && styles.selectedCategoryText
                      ]}
                    >
                      {subcat.name}
                    </Text>
                  </View>
                  {subcategoryId === subcat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setSubcategorySelectModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>Cancel</Text>
              </TouchableOpacity>
              {subcategoryId && (
                <TouchableOpacity 
                  style={[styles.closeButton, { backgroundColor: '#f5f5f5', marginLeft: 10 }]}
                  onPress={() => {
                    setSubcategoryId('');
                    setSubcategorySelectModalVisible(false);
                  }}
                >
                  <Text style={styles.closeButtonText}>Clear Selection</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const AddProduct = () => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  
  // Categories data with subcategories
  const categories = [
    {
      id: '1',
      name: 'Fruits & Vegetables',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format',
      subcategories: [
        {
          id: '1-1',
          name: 'Fresh Fruits',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format'
        },
        {
          id: '1-2',
          name: 'Fresh Vegetables',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=500&auto=format'
        },
        {
          id: '1-3',
          name: 'Organic Produce',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1627631457335-d1041fd0cb8c?w=500&auto=format'
        }
      ]
    },
    {
      id: '2',
      name: 'Dairy & Breakfast',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=500&auto=format',
      subcategories: [
        {
          id: '2-1',
          name: 'Milk & Yogurt',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format'
        },
        {
          id: '2-2',
          name: 'Butter & Cheese',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&auto=format'
        },
        {
          id: '2-3',
          name: 'Breakfast Cereals',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1517747614396-d21a78b850e8?w=500&auto=format'
        }
      ]
    },
    {
      id: '3',
      name: 'Snacks & Beverages',
      isActive: false,
      image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=500&auto=format',
      subcategories: [
        {
          id: '3-1',
          name: 'Chips & Crisps',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1613919113683-8a397179b495?w=500&auto=format'
        },
        {
          id: '3-2',
          name: 'Soft Drinks',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=500&auto=format'
        },
        {
          id: '3-3',
          name: 'Juices',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500&auto=format'
        }
      ]
    },
    {
      id: '4',
      name: 'Bakery & Desserts',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1483695028939-5bb13f8648b0?w=500&auto=format',
      subcategories: [
        {
          id: '4-1',
          name: 'Bread & Buns',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&auto=format'
        },
        {
          id: '4-2',
          name: 'Cakes & Pastries',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1517427677506-ade074eb1432?w=500&auto=format'
        }
      ]
    },
    {
      id: '5',
      name: 'Packaged Foods',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1626897573530-335b992d1678?w=500&auto=format',
      subcategories: []
    }
  ];

  // Updated products with category and subcategory info
  const [products, setProducts] = useState([
    { 
      id: '101', 
      name: 'Apples', 
      isActive: true, 
      price: 120, 
      discountPrice: 99, 
      image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format',
      categoryId: '1',
      subcategoryId: '1-1',
      categoryName: 'Fruits & Vegetables',
      subcategoryName: 'Fresh Fruits',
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
      subcategoryId: '1-1',
      categoryName: 'Fruits & Vegetables',
      subcategoryName: 'Fresh Fruits',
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
      subcategoryId: '1-2',
      categoryName: 'Fruits & Vegetables',
      subcategoryName: 'Fresh Vegetables',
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
      subcategoryId: '2-1',
      categoryName: 'Dairy & Breakfast',
      subcategoryName: 'Milk & Yogurt',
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
      subcategoryId: '4-1',
      categoryName: 'Bakery & Desserts',
      subcategoryName: 'Bread & Buns',
      description: 'Whole wheat bread'
    }
  ]);

  const handleAddProduct = (newProduct) => {
    setProducts([...products, newProduct]);
  };

  const handleProductSelect = (product) => {
    navigation.navigate('EditProduct', {
      product: product,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId
    });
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
      <Header title="Manage Products" 
      onMenuPress={() => navigation.openDrawer()}
      // showBackButton={true}
      // onBackPress={() => navigation.goBack()}
      // onMenuPress={() => {}} 
      />
      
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
    marginBottom: 3,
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
  categoryInfo: {
    fontSize: 12,
    color: '#666',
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
    flex: 1,
  },
  categoryItemImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  categoryTextContainer: {
    flex: 1,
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
  subcategoriesCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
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
    flex: 1,
  },
  closeButtonText: {
    fontWeight: '600',
    color: '#333',
  },
});

export default AddProduct;