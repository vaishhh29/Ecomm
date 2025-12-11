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
  ActivityIndicator
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuth } from '../context/AuthContext';

// Fix API URL to be consistent throughout the code
const API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp';

const AddProductModal = ({ visible, onClose, onSave, categories, defaultCategory }) => {
  const [productName, setProductName] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(defaultCategory?.id || '');
  const [parentSubcategory, setParentSubcategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [parentSubcategoryModalVisible, setParentSubcategoryModalVisible] = useState(false);
  const [subcategoryModalVisible, setSubcategoryModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const { user } = useAuth();
  const [userId, setUserId] = useState(user.id);

   // New state variables for brand, warranty, and return policy
  const [brand, setBrand] = useState('');
  const [warranty, setWarranty] = useState('');
  const [returnPolicy, setReturnPolicy] = useState('');


  // States for API data
  const [parentSubcategories, setParentSubcategories] = useState([]);
  const [childSubcategories, setChildSubcategories] = useState([]);
  const [loadingParentSubcategories, setLoadingParentSubcategories] = useState(false);
  const [loadingChildSubcategories, setLoadingChildSubcategories] = useState(false);
  const [parentSubcategoriesError, setParentSubcategoriesError] = useState(null);
  const [childSubcategoriesError, setChildSubcategoriesError] = useState(null);

  // Sample image options for quick selection
  const imageOptions = [
   ];

  // Reset form when modal is closed or opened
  useEffect(() => {
    if (visible) {
      // If default category is provided, use it
      if (defaultCategory) {
        setCategory(defaultCategory.id);
        // Fetch parent subcategories for the default category
        fetchParentSubcategories(defaultCategory.id);
      }
    }
  }, [visible, defaultCategory]);

  // Fetch parent subcategories when category changes
  useEffect(() => {
    if (category) {
      fetchParentSubcategories(category);
    } else {
      setParentSubcategories([]);
    }
    // Reset subcategory selections when category changes
    setParentSubcategory('');
    setSubcategory('');
    setChildSubcategories([]);
  }, [category]);

  // Fetch child subcategories when parent subcategory changes
  useEffect(() => {
    if (category && parentSubcategory) {
      fetchChildSubcategories(category, parentSubcategory);
    } else {
      setChildSubcategories([]);
    }
    // Reset child subcategory selection when parent changes
    setSubcategory('');
  }, [parentSubcategory]);

  // Fetch parent subcategories from API
  const fetchParentSubcategories = async (categoryId) => {
    if (!categoryId) return;
    
    try {
      setLoadingParentSubcategories(true);
      setParentSubcategoriesError(null);
      
      // Fetch parent subcategories (parent_subcategory_id is null)
      const response = await fetch(`${API_URL}/subcategories/?category_id=${categoryId}&parent_subcategory_id=null`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`Fetched parent subcategories for category ${categoryId}:`, data);
      
      // Transform API data to match our app structure
      const transformedSubcategories = data.map(sub => ({
        id: sub.id,
        name: sub.name,
        categoryId: sub.category_id,
        isActive: sub.is_active,
        image: sub.image,
        parentSubcategoryId: sub.parent_subcategory_id ? sub.parent_subcategory_id : null
      }));
      
      setParentSubcategories(transformedSubcategories);
    } catch (err) {
      console.error('Error fetching parent subcategories:', err);
      setParentSubcategoriesError('Failed to load categories');
    } finally {
      setLoadingParentSubcategories(false);
    }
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
      } else {
        const uri = response.assets?.[0]?.uri;
        if (uri) {
          setImage(uri); // ✅ this sets the image that your UI expects
          setImageUrl(''); // Clear URL if picking from gallery
        }
      }
    });
  };
  
  // Fetch child subcategories from API
  const fetchChildSubcategories = async (categoryId, parentSubcategoryId) => {
    if (!categoryId || !parentSubcategoryId) return;
    
    try {
      setLoadingChildSubcategories(true);
      setChildSubcategoriesError(null);
      
      // Fetch child subcategories
      const response = await fetch(`${API_URL}/subcategories/?category_id=${categoryId}&parent_subcategory_id=${parentSubcategoryId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`Fetched child subcategories for parent ${parentSubcategoryId}:`, data);
      
      // Transform API data to match our app structure
      const transformedChildSubcategories = data.map(sub => ({
        id: sub.id,
        name: sub.name,
        categoryId: sub.category_id,
        isActive: sub.is_active,
        image: sub.image,
        parentSubcategoryId: sub.parent_subcategory_id ? sub.parent_subcategory_id : null
      }));
      
      setChildSubcategories(transformedChildSubcategories);
    } catch (err) {
      console.error('Error fetching child subcategories:', err);
      setChildSubcategoriesError('Failed to load subcategories');
    } finally {
      setLoadingChildSubcategories(false);
    }
  };

  const resetForm = () => {
    setProductName('');
    setOriginalPrice('');
    setDiscountPrice('');
    setDescription('');
    setCategory(defaultCategory?.id || '');
    setParentSubcategory('');
    setSubcategory('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
    setParentSubcategories([]);
    setChildSubcategories([]);
    setBrand('');
    setWarranty('');
    setReturnPolicy('');
  };

const handleSave = async () => {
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

  if (!image) {
    Alert.alert("Error", "Please select or enter an image URL");
    return;
  }

  // For subcategory validation, we can make parent subcategory required
  // but child subcategory optional
  if (!parentSubcategory) {
    Alert.alert("Error", "Please select a category group");
    return;
  }

  // Fetch profiles and filter by user ID to get the profile ID (shop_id)
  const profilesResponse = await fetch(`${API_URL}/profiles/`);
  const profiles = await profilesResponse.json();
  // Debug logs
console.log("🔍 Authenticated user:", user);
console.log("🔍 Profiles fetched from API:", profiles);

const userProfile = profiles.find(profile => {
  const profileEmployee = String(profile.employee)?.trim();
  const currentUserId = String(user.id)?.trim();

  console.log(`Comparing profile.employee ${profileEmployee} with user.id ${currentUserId}`);
  return profileEmployee === currentUserId;
});

console.log("🔍 Matched user profile:", userProfile);

if (!userProfile) {
  Alert.alert("Error", "No matching profile found for the authenticated user.");
  return;
}

  const shopId = userProfile.id; // Assuming the profile ID is the shop_id

  const formData = new FormData();

  formData.append('name', productName);
  formData.append('price', parseFloat(originalPrice));
  formData.append('discount_price', discountPrice ? parseFloat(discountPrice) : parseFloat(originalPrice));
  formData.append('description', description || '');
  formData.append('category_write', Number(category));
  formData.append('subcategory_write', Number(subcategory));
  if(parentSubcategory) formData.append('subcategory_id', Number(parentSubcategory));
  formData.append('is_active', isActive ? 'true' : 'false');
  formData.append('brand', brand || '');
  formData.append('warranty', warranty || '');
  formData.append('return_policy', returnPolicy || '');
  formData.append('shop_id', shopId);
  
  if(image) {
    const fileName = image.split('/').pop();
    const fileExtension = fileName.split('.').pop().toLowerCase();
    let fileType = 'image/jpeg';
    if(fileExtension === 'png') fileType = 'image/png';
  
    const uri = image.startsWith('file://') ? image : 'file://' + image;
    formData.append('image', { uri, name: fileName, type: fileType });
  }

//   // Prepare FormData
//   const formData = new FormData();
//   formData.append('name', productName);
//   formData.append('price', parseFloat(originalPrice));
//   formData.append('discount_price', discountPrice ? parseFloat(discountPrice) : parseFloat(originalPrice));
//   formData.append('description', description);
//   formData.append('category_write', parseInt(category));
//   formData.append('parent_subcategory_id', parentSubcategory);
//   formData.append('subcategory_id', subcategory || '');
//   formData.append('is_active', isActive ? 'true' : 'false');
//   formData.append('brand', brand);
//   formData.append('warranty', warranty);
//   formData.append('return_policy', returnPolicy);
//   formData.append('shop_id', shopId);

//  // Append image as file
// if (image) {
//   const fileName = image.split('/').pop(); // Extract filename
//   const fileExtension = fileName.split('.').pop().toLowerCase();
//   let fileType = 'image/jpeg'; // Default MIME

//   if (fileExtension === 'png') {
//     fileType = 'image/png';
//   } else if (fileExtension === 'jpg' || fileExtension === 'jpeg') {
//     fileType = 'image/jpeg';
//   }

//   // Ensure Android URI starts with file://
//   const uri = image.startsWith('file://') ? image : 'file://' + image;

//   formData.append('image', {
//     uri,
//     name: fileName,
//     type: fileType,
//   });
// }


  try {
    const response = await fetch(`${API_URL}/products/`, {
      method: 'POST',
      body: formData,
      // DO NOT set Content-Type manually
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Server error response:', errorData);
      throw new Error(errorData?.image?.[0] || errorData.message || `Server responded with status ${response.status}`);
    }

    const data = await response.json();
    Alert.alert('Success', 'Product added successfully');
    onSave(data);
    resetForm();
    onClose();
  } catch (error) {
    console.error('Error saving product:', error);
    Alert.alert('Error', error.message || 'Failed to save product. Please try again.');
  }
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

  const handleParentSubcategorySelect = (selectedSubcategory) => {
    setParentSubcategory(selectedSubcategory.id);
    setParentSubcategoryModalVisible(false);
  };

  const handleSubcategorySelect = (selectedSubcategory) => {
    setSubcategory(selectedSubcategory.id);
    setSubcategoryModalVisible(false);
  };

  // Helper function to get the name of selected category
  const getSelectedCategoryName = () => {
    if (!category) return "Select Category";
    const selectedCategory = categories.find(c => c.id === category);
    return selectedCategory ? selectedCategory.name : "Select Category";
  };

  // Helper function to get the name of selected parent subcategory
  const getSelectedParentSubcategoryName = () => {
    if (!parentSubcategory) return "Select Category Group";
    const selected = parentSubcategories.find(s => s.id === parentSubcategory);
    return selected ? selected.name : "Select Category Group";
  };

  // Helper function to get the name of selected child subcategory
  const getSelectedSubcategoryName = () => {
    if (!subcategory) return "Select Subcategory (Optional)";
    const selected = childSubcategories.find(s => s.id === subcategory);
    return selected ? selected.name : "Select Subcategory";
  };

  // Helper to get image URL with fallback
  const getImageUrl = (item) => {
    if (!item || !item.image) return 'https://via.placeholder.com/40';
    
    if (item.image.startsWith('/media')) {
      return `${API_URL}${item.image}`;
    }
    
    return item.image;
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
              </View> */}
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
                {getSelectedCategoryName()}
              </Text>
              <Text style={styles.dropdownEmoji}>🔽</Text>
            </TouchableOpacity>
            
            {category && (
              <>
                {/* Parent Subcategory Selection */}
                <TouchableOpacity 
                  style={styles.categorySelector}
                  onPress={() => setParentSubcategoryModalVisible(true)}
                >
                  <Text style={styles.selectorLabel}>
                    {getSelectedParentSubcategoryName()}
                  </Text>
                  <Text style={styles.dropdownEmoji}>🔽</Text>
                </TouchableOpacity>
                
                {loadingParentSubcategories && (
                  <View style={styles.loadingIndicator}>
                    <ActivityIndicator size="small" color="#2e8b57" />
                    <Text style={styles.loadingText}>Loading categories...</Text>
                  </View>
                )}
                
                {parentSubcategoriesError && (
                  <Text style={styles.errorText}>{parentSubcategoriesError}</Text>
                )}
              </>
            )}
            
            {/* Child Subcategory Selection - Only visible when parent subcategory is selected */}
            {category && parentSubcategory && (
              <>
                <TouchableOpacity 
                  style={styles.categorySelector}
                  onPress={() => setSubcategoryModalVisible(true)}
                >
                  <Text style={styles.selectorLabel}>
                    {getSelectedSubcategoryName()}
                  </Text>
                  <Text style={styles.dropdownEmoji}>🔽</Text>
                </TouchableOpacity>
                
                {loadingChildSubcategories && (
                  <View style={styles.loadingIndicator}>
                    <ActivityIndicator size="small" color="#2e8b57" />
                    <Text style={styles.loadingText}>Loading subcategories...</Text>
                  </View>
                )}
                
                {childSubcategoriesError && (
                  <Text style={styles.errorText}>{childSubcategoriesError}</Text>
                )}
              </>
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

            {/* Add this code after the description TextInput and before the switchContainer View */}

            <Text style={styles.fieldLabel}>Brand (Optional)</Text>
            <TextInput
              style={styles.input}
              value={brand}
              onChangeText={setBrand}
              placeholder="Enter brand name"
            />
            
            <Text style={styles.fieldLabel}>Warranty (Optional)</Text>
            <TextInput
              style={styles.input}
              value={warranty}
              onChangeText={setWarranty}
              placeholder="e.g., 1 Year Manufacturer Warranty"
            />
            
            <Text style={styles.fieldLabel}>Return Policy (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={returnPolicy}
              onChangeText={setReturnPolicy}
              placeholder="e.g., 7 days replacement, 30 days return"
              multiline
              numberOfLines={3}
            />
            
            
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
                      source={{ uri: getImageUrl(cat) }} 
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

      {/* Parent Subcategory Selection Modal */}
      <Modal
        visible={parentSubcategoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setParentSubcategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Category Group</Text>
            
            {loadingParentSubcategories ? (
              <View style={styles.modalLoadingContainer}>
                <ActivityIndicator size="large" color="#2e8b57" />
                <Text style={styles.modalLoadingText}>Loading categories...</Text>
              </View>
            ) : parentSubcategories.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No categories available</Text>
              </View>
            ) : (
              <ScrollView style={styles.categoryList}>
                {parentSubcategories.map(subcat => (
                  <TouchableOpacity
                    key={subcat.id}
                    style={[
                      styles.categoryItem,
                      parentSubcategory === subcat.id && styles.selectedCategory
                    ]}
                    onPress={() => handleParentSubcategorySelect(subcat)}
                  >
                    <View style={styles.categoryItemContent}>
                      <Image 
                        source={{ uri: getImageUrl(subcat) }} 
                        style={styles.categoryItemImage} 
                      />
                      <Text 
                        style={[
                          styles.categoryText,
                          parentSubcategory === subcat.id && styles.selectedCategoryText
                        ]}
                      >
                        {subcat.name}
                      </Text>
                    </View>
                    {parentSubcategory === subcat.id && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setParentSubcategoryModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Child Subcategory Selection Modal */}
      <Modal
        visible={subcategoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSubcategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Subcategory</Text>
            
            {loadingChildSubcategories ? (
              <View style={styles.modalLoadingContainer}>
                <ActivityIndicator size="large" color="#2e8b57" />
                <Text style={styles.modalLoadingText}>Loading subcategories...</Text>
              </View>
            ) : childSubcategories.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No subcategories available</Text>
              </View>
            ) : (
              <ScrollView style={styles.categoryList}>
                {childSubcategories.map(subcat => (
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
                        source={{ uri: getImageUrl(subcat) }} 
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
            )}
            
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