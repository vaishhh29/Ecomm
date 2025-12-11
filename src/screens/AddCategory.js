// screens/AddCategory.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  TextInput, 
  Modal,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuth } from '../context/AuthContext';


const BASE_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp';
const DEFAULT_IMAGE = 'https://via.placeholder.com/150';

const CategoryCard = ({ category, onPress, onToggleStatus }) => {
  // Format the image URL correctly
  const imageUrl = category.image 
    ? (category.image.startsWith('/media') 
        ? `https://39946e6edbbb.ngrok-free.app/${category.image}` 
        : category.image)
    : DEFAULT_IMAGE;

  return (
    <TouchableOpacity style={styles.categoryCard} onPress={() => onPress(category)}>
      <View style={styles.categoryInfo}>
        <Image 
          source={{ uri: imageUrl }} 
          style={styles.categoryImage} 
          defaultSource={require('../assets/Apple.png')} // Make sure to add this asset
        />
        <View>
          <Text style={styles.categoryName}>{category.name}</Text>
        </View>
      </View>
      {/* <TouchableOpacity 
        style={styles.categoryStatus}
        onPress={(e) => {
          e.stopPropagation(); // Prevent triggering the card's onPress
          onToggleStatus(category.id);
        }}
      >
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: category.is_active ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {category.is_active ? 'Active' : 'Inactive'}
        </Text>
      </TouchableOpacity> */}
    </TouchableOpacity>
  );
};

// Updated AddCategoryModal to work with the provided API data structure
const AddCategoryModal = ({ visible, onClose, onSave ,shopId }) => {
  const [categoryName, setCategoryName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, loading: authLoading } = useAuth();

  console.log("User from AuthContext:", user); // Debugging log

  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format', label: 'Fruits & Vegetables' },
    { id: 2, url: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=500&auto=format', label: 'Dairy & Breakfast' },
    { id: 3, url: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=500&auto=format', label: 'Snacks & Beverages' },
    { id: 4, url: 'https://images.unsplash.com/photo-1483695028939-5bb13f8648b0?w=500&auto=format', label: 'Bakery & Desserts' },
    { id: 5, url: 'https://images.unsplash.com/photo-1626897573530-335b992d1678?w=500&auto=format', label: 'Packaged Foods' },
    { id: 6, url: 'https://images.unsplash.com/photo-1580913428735-bd3c269d6a82?w=500&auto=format', label: 'Beverages' },
    { id: 7, url: 'https://images.unsplash.com/photo-1553787499-6f9133242780?w=500&auto=format', label: 'Meat & Seafood' },
    { id: 8, url: 'https://images.unsplash.com/photo-1554114867-3e4ffcba7762?w=500&auto=format', label: 'Baby & Kids' }
  ];

  const resetForm = () => {
    setCategoryName('');
    setIsActive(true);
    setImageUrl('');
    setSelectedImage(null);
  };

  const extractImageName = (uri) => {
    if (!uri) return null;
    return uri.split('/').pop();  // Gets the last part after the final slash
  };
  

  const handleSave = async () => {
    if (!categoryName.trim()) {
      Alert.alert("Error", "Please enter a category name");
      return;
    }
  
    if (!selectedImage && !imageUrl) {
      Alert.alert("Error", "Please select or provide an image URL");
      return;
    }

    if (!shopId) {
      Alert.alert("Error", "Shop ID not available. Cannot submit category.");
      return;
    }
    
  
    setIsSubmitting(true);
  
    try {
      // Prepare FormData
      const formData = new FormData();
      formData.append('name', categoryName);
      formData.append('is_active', isActive ? 'true' : 'false');
      formData.append('shop', shopId); // ✅ Add this!
  
      if (selectedImage) {
        const imageName = extractImageName(selectedImage);
        formData.append('image', {
          uri: selectedImage,
          name: imageName,
          type: 'image/jpeg', // Adjust the type based on your image format
        });
      }
      
     console.log("FormData:", formData); // Debugging log
  
      // Send the data to the API
      const response = await fetch(`${BASE_URL}/categories/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
  
      const data = await response.json();
      Alert.alert('Success', 'Category added successfully');
      resetForm();
      onClose();
    } catch (error) {
      Alert.alert("Error", "Failed to save category. Please try again.");
      console.error("Error saving category:", error);
    } finally {
      setIsSubmitting(false);
    }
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
      } else {
        const uri = response.assets?.[0]?.uri;
        if (uri) {
          setSelectedImage(uri);
          setImageUrl(''); // Clear URL if picking from gallery
        }
      }
    });
  };
  

  const handleRefresh = () => {
    setRefreshing(true);
    fatchCategories();
  }
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add New Category</Text>
          
          {/* Image Preview */}
          <View style={styles.imagePreviewContainer}>
            {(selectedImage || imageUrl) ? (
              <Image 
                source={{ uri: selectedImage || imageUrl }} 
                style={styles.imagePreview}
                onError={() => {
                  Alert.alert("Error", "Failed to load image from URL. Please try another URL.");
                  setSelectedImage(null);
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
                  // Clear selected image when URL is entered
                  if (text) setSelectedImage(null);
                }}
              />
            </View> */}
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Category Name"
            value={categoryName}
            onChangeText={setCategoryName}
          />
          
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Status</Text>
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
          
          <View style={styles.modalButtons}>
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={handleCancel}
              disabled={isSubmitting}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]} 
              onPress={handleSave}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
              )}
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
    </Modal>
  );
};

const AddCategory = ({ route }) => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shopId, setShopId] = useState(null);
  const { user } = useAuth(); // Get user from AuthContext


  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchProfile();
    }
  }, [user]);

  const fetchCategories = async () => {
  setLoading(true);
  try {
    const response = await fetch(`${BASE_URL}/categories/`);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    console.log("📋 All categories fetched:", data);
    setCategories(data); // Keep all for reference, filter in display
    setError(null);
  } catch (err) {
    console.error('Error fetching categories:', err);
    setError('Failed to load categories. Please try again later.');
    Alert.alert('Error', 'Failed to load categories. Please try again later.');
  } finally {
    setLoading(false);
  }
};

const fetchProfile = async () => {
  try {
    const response = await fetch(`${BASE_URL}/profiles/`);
    const profiles = await response.json();

    console.log("📋 All profiles:", profiles);
    console.log("👤 Current user:", user);
    console.log("User details - id:", user?.id, "mobile:", user?.mobile, "email:", user?.email, "username:", user?.username);

    if (!user) {
      console.warn("⚠️ User not available");
      return;
    }

    let matchedProfile = null;

    // Try matching by phone number with detailed logging
    if (user.mobile) {
      const userPhone = String(user.mobile).replace(/\D/g, '').slice(-10);
      console.log("🔍 Matching by phone - userPhone (normalized):", userPhone);
      
      profiles.forEach((p, idx) => {
        const profilePhone = String(p.phone_number || '').replace(/\D/g, '').slice(-10);
        console.log(`Profile ${idx}: phone_number="${p.phone_number}" -> normalized="${profilePhone}" (match: ${profilePhone === userPhone})`);
      });

      matchedProfile = profiles.find(p => {
        const profilePhone = String(p.phone_number || '').replace(/\D/g, '').slice(-10);
        return profilePhone === userPhone;
      });
      
      if (matchedProfile) {
        console.log("✅ Matched by phone");
      }
    }

    // Fallback: try matching by email with detailed logging
    if (!matchedProfile && user.email) {
      const userEmail = String(user.email).toLowerCase();
      console.log("🔍 Matching by email - userEmail:", userEmail);
      
      profiles.forEach((p, idx) => {
        const profileEmail = String(p.email || '').toLowerCase();
        console.log(`Profile ${idx}: email="${p.email}" -> lowercase="${profileEmail}" (match: ${profileEmail === userEmail})`);
      });

      matchedProfile = profiles.find(p =>
        String(p.email || '').toLowerCase() === userEmail
      );
      
      if (matchedProfile) {
        console.log("✅ Matched by email");
      }
    }

    // Fallback: try matching by username
    if (!matchedProfile && user.username) {
      const userUsername = String(user.username).toLowerCase();
      console.log("🔍 Matching by username - userUsername:", userUsername);
      
      profiles.forEach((p, idx) => {
        const profileShop = String(p.shop_name || '').toLowerCase();
        console.log(`Profile ${idx}: shop_name="${p.shop_name}" -> lowercase="${profileShop}" (includes: ${profileShop.includes(userUsername)})`);
      });

      matchedProfile = profiles.find(p =>
        String(p.shop_name || '').toLowerCase().includes(userUsername)
      );
      
      if (matchedProfile) {
        console.log("✅ Matched by username");
      }
    }

    if (matchedProfile) {
      console.log("✅ Matched Profile:", matchedProfile);
      console.log("🆔 Profile ID (shop):", matchedProfile.id);
      console.log("📂 Category Details:", matchedProfile.category_details);
      
      const categoryId = matchedProfile.category_details?.id;
      if (categoryId) {
        console.log("🎯 Category ID from profile:", categoryId);
        setShopId(matchedProfile.id);
        
        setCategories(prevCats => 
          prevCats.filter(cat => cat.id === categoryId)
        );
      } else {
        console.warn("⚠️ No category_details.id found in profile");
      }
    } else {
      console.warn("⚠️ No matching profile found after all attempts");
      console.log("User fields available:", { id: user.id, mobile: user.mobile, email: user.email, username: user.username });
      console.log("Profile[0] sample keys:", profiles[0] ? Object.keys(profiles[0]) : "no profiles");
      console.log("Profile[0] sample:", profiles[0]);
      Alert.alert("Info", "Shop profile not found. Check console logs.");
    }
  } catch (error) {
    console.error("❌ Failed to fetch profile data:", error);
  }
};

  // const fetchProfile = async () => {
  //   try {
  //     const response = await fetch(`${BASE_URL}/profiles/`);
  //     const profiles = await response.json();
  
  //     const matchedProfile = profiles.find(profile => String(profile.employee) === user.id);

  
  //     if (matchedProfile) {
  //       console.log("✅ Filtered Profile:", matchedProfile);
  //       console.log("🆔 Profile ID (shop):", matchedProfile.id);
  //       setShopId(matchedProfile.id);
  //     } else {
  //       console.warn("⚠️ No matching profile found for user ID:", user.id);
  //     }
  //   } catch (error) {
  //     console.error("❌ Failed to fetch profile data:", error);
  //   }
  // };
  

  const handleAddCategory = async (newCategory) => {
  try {
    setLoading(true); // Show loading state

    console.log("🚀 Sending this category to API:", newCategory);

    const response = await fetch(`${BASE_URL}/categories/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newCategory)
    });

    const responseText = await response.text();
    console.log("📩 API Response:", responseText);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = JSON.parse(responseText);
    setCategories([...categories, data]);
    Alert.alert('Success', 'Category added successfully');
  } catch (err) {
    console.error('❌ Error adding category:', err);
    Alert.alert('Error', 'Failed to add category. Please try again.');
  } finally {
    setLoading(false);
  }
};


  const handleCategorySelect = (category) => {
    // Navigate to product list screen with the selected category
    navigation.navigate('ProductList', { 
      category: category,
    });
  };

  const handleToggleStatus = async (categoryId) => {
    try {
      // Find the category to toggle
      const categoryToUpdate = categories.find(cat => cat.id === categoryId);
      if (!categoryToUpdate) return;

      // Update locally first for UI responsiveness
      setCategories(categories.map(category => 
        category.id === categoryId 
          ? { ...category, is_active: !category.is_active } 
          : category
      ));

      // In real implementation:
      // const response = await fetch(`${BASE_URL}/categories/${categoryId}/`, {
      //   method: 'PATCH',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({ is_active: !categoryToUpdate.is_active })
      // });
      // if (!response.ok) throw new Error('Failed to update category status');
    } catch (err) {
      console.error('Error updating category:', err);
      Alert.alert('Error', 'Failed to update category status');
      
      // Revert the local change if API call fails
      fetchCategories();
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContainer]}>
        <ActivityIndicator size="large" color="#2e8b57" />
        <Text style={styles.loadingText}>Loading categories...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContainer]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchCategories}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Manage Categories" 
        onMenuPress={() => navigation.openDrawer()} 
      />
      
      <ScrollView style={styles.content}>
        {categories.length === 0 ? (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>No categories found</Text>
          </View>
        ) : (
          categories.map(category => (
            <CategoryCard 
              key={category.id} 
              category={category}
              onPress={handleCategorySelect}
              onToggleStatus={handleToggleStatus}
            />
          ))
        )}
      </ScrollView>
      
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.emojiIcon}>➕</Text>
        <Text style={styles.addButtonText}>Add Category</Text>
      </TouchableOpacity>
      
      <AddCategoryModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={(newCategory) => {
    setCategories(prev => [...prev, newCategory]);
    setModalVisible(false);
  }}
  shopId={shopId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 12, // Reduced from 15
  },
  loadingText: {
    marginTop: 8, // Reduced from 10
    fontSize: 14, // Reduced from 16
    color: '#666',
  },
  errorText: {
    fontSize: 14, // Reduced from 16
    color: '#d9534f',
    textAlign: 'center',
    marginBottom: 16, // Reduced from 20
  },
  retryButton: {
    backgroundColor: '#2e8b57',
    paddingVertical: 8, // Reduced from 10
    paddingHorizontal: 16, // Reduced from 20
    borderRadius: 4, // Reduced from 5
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13, // Added to reduce text size
  },
  noDataContainer: {
    padding: 16, // Reduced from 20
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14, // Reduced from 16
    color: '#666',
  },
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8, // Reduced from 10
    padding: 12, // Reduced from 15
    marginBottom: 12, // Reduced from 15
    elevation: 2,
    height: 64, // Added to make card height uniform and smaller
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryImage: {
    width: 32, // Reduced from 40
    height: 32, // Reduced from 40
    borderRadius: 16, // Reduced from 20
    marginRight: 12, // Reduced from 15
  },
  categoryName: {
    fontSize: 14, // Reduced from 16
    fontWeight: '500',
  },
  categoryStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6, // Reduced from 8
    borderRadius: 12, // Reduced from 15
    backgroundColor: '#f5f5f5',
  },
  statusIndicator: {
    width: 10, // Reduced from 12
    height: 10, // Reduced from 12
    borderRadius: 5, // Reduced from 6
    marginRight: 6, // Reduced from 8
  },
  statusText: {
    fontSize: 12, // Reduced from 14
    color: '#666',
  },
  addButton: {
    position: 'absolute',
    bottom: 16, // Reduced from 20
    right: 16, // Reduced from 20
    backgroundColor: '#2e8b57',
    borderRadius: 24, // Reduced from 30
    paddingVertical: 12, // Reduced from 15
    paddingHorizontal: 16, // Reduced from 20
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 6, // Reduced from 8
    fontSize: 14, // Added to reduce text size
  },
  emojiIcon: {
    fontSize: 16, // Reduced from 18
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%', // Reduced from 90%
    backgroundColor: '#fff',
    borderRadius: 8, // Reduced from 10
    padding: 16, // Reduced from 20
    elevation: 5,
    maxHeight: '75%', // Reduced from 80%
  },
  imageModalContent: {
    maxHeight: '65%', // Reduced from 70%
  },
  modalTitle: {
    fontSize: 16, // Reduced from 18
    fontWeight: 'bold',
    marginBottom: 12, // Reduced from 15
    textAlign: 'center',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 12, // Reduced from 15
  },
  imagePreview: {
    width: 80, // Reduced from 100
    height: 80, // Reduced from 100
    borderRadius: 40, // Reduced from 50
  },
  imagePlaceholder: {
    width: 80, // Reduced from 100
    height: 80, // Reduced from 100
    borderRadius: 40, // Reduced from 50
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 28, // Reduced from 36
    color: '#aaa',
  },
  imageButtons: {
    marginBottom: 12, // Reduced from 15
    alignItems: 'center',
  },
  imageButton: {
    backgroundColor: '#3498db',
    paddingVertical: 6, // Reduced from 8
    paddingHorizontal: 12, // Reduced from 15
    borderRadius: 4, // Reduced from 5
    marginBottom: 8, // Reduced from 10
  },
  imageButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 13, // Added to reduce text size
  },
  orText: {
    marginVertical: 4, // Reduced from 5
    color: '#666',
    fontSize: 12, // Added to reduce text size
  },
  urlContainer: {
    width: '100%',
  },
  urlInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4, // Reduced from 5
    padding: 8, // Reduced from 10
    width: '100%',
    fontSize: 13, // Added to reduce text size
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4, // Reduced from 5
    padding: 8, // Reduced from 10
    marginBottom: 12, // Reduced from 15
    fontSize: 13, // Added to reduce text size
  },
  switchContainer: {
    marginBottom: 16, // Reduced from 20
  },
  switchLabel: {
    fontSize: 14, // Reduced from 16
    marginBottom: 6, // Reduced from 8
    color: '#333',
  },
  statusOptions: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4, // Reduced from 5
    overflow: 'hidden',
  },
  statusOption: {
    flex: 1,
    paddingVertical: 8, // Reduced from 10
    alignItems: 'center',
  },
  selectedStatus: {
    backgroundColor: '#2e8b57',
  },
  statusOptionText: {
    color: '#666',
    fontSize: 13, // Added to reduce text size
  },
  selectedStatusText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 13, // Added to reduce text size
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10, // Reduced from 12
    alignItems: 'center',
    borderRadius: 4, // Reduced from 5
    marginHorizontal: 4, // Reduced from 5
    backgroundColor: '#f0f0f0',
  },
  saveButton: {
    backgroundColor: '#2e8b57',
  },
  buttonText: {
    fontWeight: '600',
    color: '#333',
    fontSize: 13, // Added to reduce text size
  },
  saveButtonText: {
    color: '#fff',
  },
  imageGrid: {
    maxHeight: 240, // Reduced from 300
  },
  imagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageOption: {
    width: '48%',
    marginBottom: 12, // Reduced from 15
    alignItems: 'center',
  },
  optionImage: {
    width: 80, // Reduced from 100
    height: 80, // Reduced from 100
    borderRadius: 8, // Reduced from 10
    marginBottom: 4, // Reduced from 5
  },
  imageLabel: {
    fontSize: 11, // Reduced from 12
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 10, // Reduced from 12
    alignItems: 'center',
    borderRadius: 4, // Reduced from 5
    marginTop: 8, // Reduced from 10
  },
  closeButtonText: {
    fontWeight: '600',
    color: '#333',
    fontSize: 13, // Added to reduce text size
  },
});

export default AddCategory;