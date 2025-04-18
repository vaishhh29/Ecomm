// AddSubcategoryModal.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Modal,
  TextInput,
  Alert
} from 'react-native';

const AddSubcategoryModal = ({ visible, onClose, onSave, category }) => {
  const [subcategoryName, setSubcategoryName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);

  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format', label: 'Fruits' },
    { id: 2, url: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=500&auto=format', label: 'Vegetables' },
    { id: 3, url: 'https://images.unsplash.com/photo-1596289934128-4b4848fed681?w=500&auto=format', label: 'Leafy Greens' },
    { id: 4, url: 'https://images.unsplash.com/photo-1601045569976-ec31a398f3d8?w=500&auto=format', label: 'Berries' },
  ];

  const resetForm = () => {
    setSubcategoryName('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
  };

  const handleSave = () => {
    if (!subcategoryName.trim()) {
      Alert.alert("Error", "Please enter a subcategory name");
      return;
    }

    if (!image && !imageUrl) {
      Alert.alert("Error", "Please select or enter an image URL");
      return;
    }

    onSave({
      id: Date.now().toString(),
      name: subcategoryName,
      isActive,
      image: image || imageUrl,
      products: []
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

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add New Subcategory</Text>
          
          {category ? (
            <>
              <Text style={styles.categoryLabel}>
                Adding to Category: <Text style={styles.categoryName}>{category.name}</Text>
              </Text>
            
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
                placeholder="Subcategory Name"
                value={subcategoryName}
                onChangeText={setSubcategoryName}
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
            </>
          ) : (
            <View style={styles.emptyStateContainer}>
              <Text style={styles.errorText}>Please select a category first</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={onClose}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}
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
  categoryLabel: {
    fontSize: 14,
    marginBottom: 15,
    color: '#555',
  },
  categoryName: {
    fontWeight: 'bold',
    color: '#333',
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
  emptyStateContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#d9534f',
    marginBottom: 15,
  },
});

export default AddSubcategoryModal;