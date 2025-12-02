// screens/AddProduct.js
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
  FlatList,
  ActivityIndicator
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';

// API URL
const API_URL = 'https://c75fa846dfac.ngrok-free.app/ecom';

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
            <Text style={styles.discountPrice}>₹{product.discount_price || product.price}</Text>
            {product.discount_price && product.discount_price < product.price && (
              <Text style={styles.originalPrice}>₹{product.price}</Text>
            )}
          </View>
          <Text style={styles.categoryInfo}>
            {product.category_name} {product.subcategory_name ? `› ${product.subcategory_name}` : ''}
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
          { backgroundColor: product.is_active ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {product.is_active ? 'Active' : 'Inactive'}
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
  const [subcategories, setSubcategories] = useState([]);
  const [loadingSubcategories, setLoadingSubcategories] = useState(false);
  
  // Get selected category object
  const selectedCategory = categories.find(c => c.id === categoryId);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch subcategories when category changes
  useEffect(() => {
    if (categoryId) {
      fetchSubcategories(categoryId);
    } else {
      setSubcategories([]);
    }
  }, [categoryId]);

  const fetchSubcategories = async (catId) => {
    try {
      setLoadingSubcategories(true);
      const response = await fetch(`${API_URL}/subcategories/?category_id=${catId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Transform API data
      const transformedSubcategories = data.map(sub => ({
        id: sub.id.toString(),
        name: sub.name,
        categoryId: sub.category_id.toString(),
        isActive: sub.is_active,
        image: sub.image ? 
          (sub.image.startsWith('/media') ? `${API_URL}${sub.image}` : sub.image) 
          : 'https://via.placeholder.com/40',
        parentSubcategoryId: sub.parent_subcategory_id
      }));
      
      setSubcategories(transformedSubcategories);
    } catch (err) {
      console.error('Error fetching subcategories:', err);
      Alert.alert('Error', 'Failed to load subcategories');
    } finally {
      setLoadingSubcategories(false);
    }
  };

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
    setSelectedImage(null);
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
      formData.append('price', parseFloat(originalPrice)); 
      formData.append('discount_price', parseFloat(discountPrice) || parseFloat(originalPrice));
      formData.append('description', description);
      formData.append('category_id', categoryId);
      
      if (subcategoryId) {
        formData.append('subcategory_id', subcategoryId);
      }
      
      formData.append('is_active', isActive ? 'true' : 'false');
      
      // Handle image upload
      if (selectedImage) {
        const imageName = selectedImage.split('/').pop() || `image_${Date.now()}.jpg`;
        formData.append('image', {
          uri: selectedImage,
          name: imageName,
          type: 'image/jpeg',
        });
      }
  
      // Log FormData contents for debugging
      console.log('FormData contents:', Object.fromEntries(formData._parts));
  
      const response = await fetch(`${API_URL}/products/`, {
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
      onSave(data); // Pass the newly created product back
      onClose();
    } catch (error) {
      console.error('Error saving product:', error);
      Alert.alert('Error', error.message || 'Failed to save product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    onClose();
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
                    Alert.alert("Error", "Failed to load image. Please try another.");
                    setSelectedImage(null);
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
            {categoryId && (
              <TouchableOpacity 
                style={[styles.categorySelector, { marginTop: 10 }]}
                onPress={() => setSubcategorySelectModalVisible(true)}
                disabled={loadingSubcategories}
              >
                {loadingSubcategories ? (
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <ActivityIndicator size="small" color="#2e8b57" style={{marginRight: 10}} />
                    <Text style={styles.selectorLabel}>Loading subcategories...</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.selectorLabel}>
                      {subcategoryId 
                        ? subcategories.find(s => s.id === subcategoryId)?.name
                        : "Select Subcategory (Optional)"
                      }
                    </Text>
                    <Text style={styles.dropdownEmoji}>🔽</Text>
                  </>
                )}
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
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={handleCancel}
              disabled={isSubmitting}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton, isSubmitting && styles.disabledButton]} 
              onPress={handleSave}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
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
            
            {loadingSubcategories ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2e8b57" />
                <Text style={styles.loadingText}>Loading subcategories...</Text>
              </View>
            ) : subcategories.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No subcategories available for this category</Text>
              </View>
            ) : (
              <ScrollView style={styles.categoryList}>
                {subcategories.map(subcat => (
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
            )}
            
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
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const response = await fetch(`${API_URL}/categories/`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Transform API data
        const transformedCategories = data.map(cat => ({
          id: cat.id.toString(),
          name: cat.name,
          isActive: cat.is_active,
          image: cat.image ? 
            (cat.image.startsWith('/media') ? `${API_URL}${cat.image}` : cat.image) 
            : 'https://via.placeholder.com/40'
        }));
        
        setCategories(transformedCategories);
        setError(null);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories. Please try again later.');
      } finally {
        setCategoriesLoading(false);
      }
    };
    
    fetchCategories();
  }, []);
  
  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        const response = await fetch(`${API_URL}/products/`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Transform API data
        const transformedProducts = await Promise.all(data.map(async (prod) => {
          // Get category name
          let categoryName = '';
          let subcategoryName = '';
          
          try {
            if (prod.category_id) {
              const catResponse = await fetch(`${API_URL}/categories/${prod.category_id}/`);
              if (catResponse.ok) {
                const catData = await catResponse.json();
                categoryName = catData.name;
              }
            }
            
            if (prod.subcategory_id) {
              const subcatResponse = await fetch(`${API_URL}/subcategories/${prod.subcategory_id}/`);
              if (subcatResponse.ok) {
                const subcatData = await subcatResponse.json();
                subcategoryName = subcatData.name;
              }
            }
          } catch (err) {
            console.error('Error fetching category/subcategory details:', err);
          }
          
          // Handle image URL
          let imageUrl = prod.image;
          if (!imageUrl) {
            try {
              const imageResponse = await fetch(`${API_URL}/products/${prod.id}/images/`);
              if (imageResponse.ok) {
                const imageData = await imageResponse.json();
                if (Array.isArray(imageData) && imageData.length > 0) {
                  imageUrl = imageData[0].image;
                  if (imageUrl && imageUrl.startsWith('/media')) {
                    imageUrl = `${API_URL}${imageUrl}`;
                  }
                }
              }
            } catch (err) {
              console.error('Error fetching product image:', err);
            }
          } else if (imageUrl && imageUrl.startsWith('/media')) {
            imageUrl = `${API_URL}${imageUrl}`;
          }
          
          return {
            id: prod.id.toString(),
            name: prod.name,
            price: prod.price,
            discount_price: prod.discount_price,
            description: prod.description,
            category_id: prod.category_id?.toString(),
            subcategory_id: prod.subcategory_id?.toString(),
            is_active: prod.is_active,
            image: imageUrl || 'https://via.placeholder.com/50',
            category_name: categoryName,
            subcategory_name: subcategoryName
          };
        }));
        
        setProducts(transformedProducts);
        setError(null);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products. Please try again later.');
      } finally {
        setProductsLoading(false);
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, []);

  const handleAddProduct = (newProduct) => {
    // Refresh the products list after adding a new product
    setProducts(prevProducts => [newProduct, ...prevProducts]);
  };

  const handleProductSelect = (product) => {
    navigation.navigate('EditProduct', {
      product: product,
      categoryId: product.category_id,
      subcategoryId: product.subcategory_id
    });
  };

  const handleToggleStatus = async (productId) => {
    try {
      // Find the product to toggle
      const productToUpdate = products.find(p => p.id === productId);
      if (!productToUpdate) return;
      
      // Optimistically update UI
      const updatedProducts = products.map(p => 
        p.id === productId ? { ...p, is_active: !p.is_active } : p
      );
      setProducts(updatedProducts);
      
      // Update on the server
      const response = await fetch(`${API_URL}/products/${productId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_active: !productToUpdate.is_active }),
      });
      
      if (!response.ok) {
        // Revert the change if the server update fails
        setProducts(products);
        throw new Error(`Failed to update product status: ${response.statusText}`);
      }
      
    } catch (err) {
      console.error('Error updating product status:', err);
      Alert.alert('Error', 'Failed to update product status');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header 
          title="Manage Products" 
          onMenuPress={() => navigation.openDrawer()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e8b57" />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header 
          title="Manage Products" 
          onMenuPress={() => navigation.openDrawer()}
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => {
              setLoading(true);
              // Reload the page
              navigation.replace('AddProduct');
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Manage Products" 
        onMenuPress={() => navigation.openDrawer()}
      />
      
      {products.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>No products found</Text>
          <Text style={styles.emptyStateSubText}>Add your first product to get started</Text>
        </View>
      ) : (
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
          refreshing={productsLoading}
          onRefresh={() => {
            setProductsLoading(true);
            // Reload products
            navigation.replace('AddProduct');
          }}
        />
      )}
      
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
    color: '#fff',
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
  disabledButton: {
    backgroundColor: '#a0c9b6',
    opacity: 0.7,
  },
  buttonText: {
    fontWeight: '600',
    color: '#333',
  },
  saveButtonText: {
    color: '#fff',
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
  
  // Loading and error states
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#d9534f',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginBottom: 10,
  },
  emptyStateSubText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  }
});

export default AddProduct;
