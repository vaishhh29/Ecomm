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
  ActivityIndicator
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const BASE_URL = 'https://1291-106-200-11-198.ngrok-free.app/ecomapp';
const DEFAULT_IMAGE = 'https://via.placeholder.com/150';

const CategoryCard = ({ category, onPress, onToggleStatus }) => {
  // Format the image URL correctly
  const imageUrl = category.image 
    ? (category.image.startsWith('/media') 
        ? `https://1291-106-200-11-198.ngrok-free.app/${category.image}` 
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
      <TouchableOpacity 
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
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const AddCategoryModal = ({ visible, onClose, onSave }) => {
  const [categoryName, setCategoryName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format', label: 'Fruits & Vegetables' },
    { id: 2, url: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=500&auto=format', label: 'Dairy & Breakfast' },
    { id: 3, url: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=500&auto=format', label: 'Snacks & Beverages' },
    { id: 4, url: 'https://images.unsplash.com/photo-1483695028939-5bb13f8648b0?w=500&auto=format', label: 'Bakery & Desserts' },
    { id: 5, url: 'https://images.unsplash.com/photo-1626897573530-335b992d1678?w=500&auto=format', label: 'Packaged Foods' },
    { id: 6, url: 'https://images.unsplash.com/photo-1580913428735-bd3c269d6a82?w=500&auto=format', label: 'Beverages' },
    { id: 7, url: 'https://images.unsplash.com/photo-1553787499-6f9133242780?w=500&auto=format', label: 'Meat & Seafood' },
    { id: 8, url: 'https://images.unsplash.com/photo-1554114867-3e4ffcba7762?w=500&auto=format', label: 'Healthcare' }
  ];

  const resetForm = () => {
    setCategoryName('');
    setIsActive(true);
    setImageUrl('');
    setSelectedImage(null);
  };

  const handleSave = () => {
    if (!categoryName.trim()) {
      Alert.alert("Error", "Please enter a category name");
      return;
    }

    onSave({
      name: categoryName,
      is_active: isActive,
      image: selectedImage || imageUrl || null
    });
    
    resetForm();
    onClose();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleSelectImage = (image) => {
    setSelectedImage(image.url);
    setImageModalVisible(false);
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
                  // Clear selected image when URL is entered
                  if (text) setSelectedImage(null);
                }}
              />
            </View>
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
    </Modal>
  );
};

const AddCategory = ({ route }) => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/categories/`);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      setCategories(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to load categories. Please try again later.');
      Alert.alert('Error', 'Failed to load categories. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (newCategory) => {
    try {
      // For now we'll just add it locally, but in a real app you'd POST to the API
      // and use the returned data from the server
      setCategories([...categories, { id: Date.now(), ...newCategory }]);
      
      // In real implementation:
      // const response = await fetch(`${BASE_URL}/categories/`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(newCategory)
      // });
      // if (!response.ok) throw new Error('Failed to add category');
      // const data = await response.json();
      // setCategories([...categories, data]);
    } catch (err) {
      console.error('Error adding category:', err);
      Alert.alert('Error', 'Failed to add category');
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
        onSave={handleAddCategory}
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
    padding: 15,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#d9534f',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2e8b57',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  noDataContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
  },
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 15,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
  },
  categoryStatus: {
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
    elevation: 5,
    maxHeight: '80%',
  },
  imageModalContent: {
    maxHeight: '70%',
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
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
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
  switchContainer: {
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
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

export default AddCategory;