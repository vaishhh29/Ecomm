// screens/AddCategory.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  TextInput, 
  Modal,
  Image,
  Alert
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const CategoryCard = ({ category, onPress, onToggleStatus }) => {
  return (
    <TouchableOpacity style={styles.categoryCard} onPress={() => onPress(category)}>
      <View style={styles.categoryInfo}>
        <Image 
          source={{ uri: category.image || 'https://via.placeholder.com/50' }} 
          style={styles.categoryImage} 
        />
        <Text style={styles.categoryName}>{category.name}</Text>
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
          { backgroundColor: category.isActive ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {category.isActive ? 'Active' : 'Inactive'}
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

    if (!selectedImage && !imageUrl) {
      Alert.alert("Error", "Please select or enter an image URL");
      return;
    }

    onSave({
      id: Date.now().toString(),
      name: categoryName,
      isActive,
      image: selectedImage || imageUrl,
      products: []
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
  const [categories, setCategories] = useState([
    {
      id: '1',
      name: 'Fruits & Vegetables',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format',
      products: [
        { id: '101', name: 'Apples', isActive: true, price: 120, discountPrice: 99, image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format' },
        { id: '102', name: 'Bananas', isActive: true, price: 60, discountPrice: 55, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format' },
        { id: '103', name: 'Tomatoes', isActive: false, price: 40, discountPrice: 35, image: 'https://images.unsplash.com/photo-1592924357229-a41f1e32e3db?w=500&auto=format' }
      ]
    },
    {
      id: '2',
      name: 'Dairy & Breakfast',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=500&auto=format',
      products: [
        { id: '201', name: 'Milk', isActive: true, price: 60, discountPrice: 55, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format' },
        { id: '202', name: 'Butter', isActive: true, price: 120, discountPrice: 110, image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format' }
      ]
    },
    {
      id: '3',
      name: 'Snacks & Beverages',
      isActive: false,
      image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=500&auto=format',
      products: [
        { id: '301', name: 'Chips', isActive: false, price: 30, discountPrice: 25, image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format' },
        { id: '302', name: 'Soft Drinks', isActive: true, price: 50, discountPrice: 45, image: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=500&auto=format' }
      ]
    },
    {
      id: '4',
      name: 'Bakery & Desserts',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1483695028939-5bb13f8648b0?w=500&auto=format',
      products: [
        { id: '401', name: 'Bread', isActive: true, price: 40, discountPrice: 35, image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&auto=format' },
        { id: '402', name: 'Cake', isActive: true, price: 300, discountPrice: 250, image: 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?w=500&auto=format' }
      ]
    },
    {
      id: '5',
      name: 'Packaged Foods',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format',
      products: [
        { id: '501', name: 'Rice 5kg', isActive: true, price: 250, discountPrice: 230, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format' },
        { id: '502', name: 'Pasta', isActive: true, price: 80, discountPrice: 70, image: 'https://images.unsplash.com/photo-1551462147-37885acc36f1?w=500&auto=format' }
      ]
    }
  ]);

  const handleAddCategory = (newCategory) => {
    setCategories([...categories, newCategory]);
  };

  const handleCategorySelect = (category) => {
    // Navigate to product list screen with the selected category
    navigation.navigate('ProductList', { category });
  };

  const handleToggleStatus = (categoryId) => {
    setCategories(categories.map(category => 
      category.id === categoryId 
        ? { ...category, isActive: !category.isActive } 
        : category
    ));
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Manage Categories" 
        onMenuPress={() => navigation.openDrawer()} 
      />
      
      <ScrollView style={styles.content}>
        {categories.map(category => (
          <CategoryCard 
            key={category.id} 
            category={category} 
            onPress={handleCategorySelect}
            onToggleStatus={handleToggleStatus}
          />
        ))}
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
  content: {
    flex: 1,
    padding: 15,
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