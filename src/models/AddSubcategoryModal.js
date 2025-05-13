// components/AddSubcategoryModal.js
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';

// Fix API URL to be consistent throughout the code
const API_URL = 'https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app//ecomapp';

const AddSubcategoryModal = ({ visible, onClose, onSave, category, parentSubcategory }) => {
  const [name, setName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format', label: 'Fruits' },
    { id: 2, url: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=500&auto=format', label: 'Vegetables' },
    { id: 3, url: 'https://images.unsplash.com/photo-1596289934128-4b4848fed681?w=500&auto=format', label: 'Leafy Greens' },
    { id: 4, url: 'https://images.unsplash.com/photo-1601045569976-ec31a398f3d8?w=500&auto=format', label: 'Berries' },
  ];
  
  // Submit data to API
  const submitToApi = async (subcategoryData) => {
    try {
      setIsSubmitting(true);
      
      // For API request, transform the data to match what the server expects
      const apiData = {
        name: subcategoryData.name,
        is_active: subcategoryData.isActive,
        category_id: parseInt(subcategoryData.categoryId),
        parent_subcategory_id: subcategoryData.parentSubcategoryId ? parseInt(subcategoryData.parentSubcategoryId) : null,
        image: subcategoryData.image // Note: You may need to handle image upload differently depending on your API
      };
      
      console.log('Submitting subcategory data to API:', apiData);
      
      const response = await fetch(`${API_URL}/subcategories/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add your authentication headers if needed
          // 'Authorization': 'Bearer your-token-here'
        },
        body: JSON.stringify(apiData)
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server responded with status ${response.status}`);
      }
      
      const responseData = await response.json();
      console.log('API response:', responseData);
      
      // Transform the response data to match your app's structure for consistency
      const transformedSubcategory = {
        id: responseData.id.toString(),
        name: responseData.name,
        isActive: responseData.is_active,
        image: responseData.image,
        categoryId: responseData.category_id.toString(),
        parentSubcategoryId: responseData.parent_subcategory_id ? responseData.parent_subcategory_id.toString() : null,
        parentSubcategory: responseData.parent_subcategory
      };
      
      // Pass the newly created subcategory to the parent component
      onSave(transformedSubcategory);
      
      // Show success message
      Alert.alert('Success', 'Subcategory added successfully');
      
      // Reset form and close modal
      handleClose();
      
    } catch (error) {
      console.error('Error submitting subcategory:', error);
      Alert.alert('Error', error.message || 'Failed to add subcategory. Please try again.');
    } finally {
      setIsSubmitting(false);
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
            setSelectedImage(uri);
            setImageUrl(''); // Clear URL if picking from gallery
          }
        }
      });
    };
    
    const resetForm = () => {
    
      setIsActive(true);
      setImageUrl('');
      setSelectedImage(null);
    };
  
  // Handle form submission
  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a subcategory name");
      return;
    }
  
    if (!selectedImage && !imageUrl) {
      Alert.alert("Error", "Please select or provide an image URL");
      return;
    }
  
    setIsSubmitting(true);
  
    try {
      // Prepare FormData
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('is_active', isActive ? 'true' : 'false');
      formData.append('category_id', category.id);
  
      if (parentSubcategory) {
        formData.append('parent_subcategory_id', parentSubcategory.id);
      }
  
      if (selectedImage) {
        const imageName = extractImageName(selectedImage);
        formData.append('image', {
          uri: selectedImage,
          name: imageName,
          type: 'image/jpeg', // Adjust the type based on your image format
        });
      } else if (imageUrl) {
        const imageName = extractImageName(imageUrl);
        formData.append('image', {
          uri: imageUrl,
          name: imageName,
          type: 'image/jpeg', // Adjust the type based on your image format
        });
      }
  
      // Send the data to the API
      const response = await fetch(`${API_URL}/subcategories/`, {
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
      Alert.alert('Success', 'Subcategory added successfully');
      resetForm();
      onClose();
    } catch (error) {
      Alert.alert("Error", "Failed to save subcategory. Please try again.");
      console.error("Error saving subcategory:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const extractImageName = (uri) => {
    if (!uri) return null;
    return uri.split('/').pop();  // Gets the last part after the final slash
  };
  
  // Handle modal close
  const handleClose = () => {
    // Reset state
    setName('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
    
    // Call onClose prop
    onClose();
  };
  
  // Handle image selection from options
  const handleSelectImage = (image) => {
    setSelectedImage(image.url);
    setImageModalVisible(false);
  };
  
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            Add {parentSubcategory ? 'Child ' : ''}Subcategory
          </Text>
          
          {category ? (
            <>
              {parentSubcategory && (
                <View style={styles.parentInfo}>
                  <Text style={styles.parentInfoText}>
                    Parent: <Text style={styles.parentName}>{parentSubcategory.name}</Text>
                  </Text>
                </View>
              )}
              
              {!parentSubcategory && (
                <Text style={styles.categoryLabel}>
                  Adding to Category: <Text style={styles.categoryName}>{category.name}</Text>
                </Text>
              )}
              
              <ScrollView style={styles.formContainer}>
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
                
                {/* Image Selection */}
                <View style={styles.imageButtons}>
                  <TouchableOpacity 
                    style={styles.imageButton}
                    onPress={handlePickImageFromGallery}
                    disabled={isSubmitting}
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
                      editable={!isSubmitting}
                    />
                  </View> */}
                </View>
                
                {/* Subcategory Name */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Name</Text>
                  <TextInput
                    style={styles.textInput}
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter subcategory name"
                    placeholderTextColor="#999"
                    editable={!isSubmitting}
                  />
                </View>
                
                {/* Active Status */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Active Status</Text>
                  <View style={styles.statusOptions}>
                    <TouchableOpacity 
                      style={[
                        styles.statusOption, 
                        isActive && styles.selectedStatus
                      ]}
                      onPress={() => setIsActive(true)}
                      disabled={isSubmitting}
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
                      disabled={isSubmitting}
                    >
                      <Text style={!isActive ? styles.selectedStatusText : styles.statusOptionText}>
                        Inactive
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
              
              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={handleClose}
                  disabled={isSubmitting}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save</Text>
                  )}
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
        <View style={styles.modalContainer}>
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: '100%',
    maxHeight: '80%',
    padding: 20,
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
  parentInfo: {
    backgroundColor: '#f0f8ff',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#d1e8ff',
  },
  parentInfoText: {
    fontSize: 14,
    color: '#555',
  },
  parentName: {
    fontWeight: 'bold',
    color: '#2e8b57',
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
  formContainer: {
    maxHeight: '70%',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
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
    backgroundColor: '#2e8b57',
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
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: '#444',
  },
  textInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#2e8b57',
    marginLeft: 10,
  },
  cancelButtonText: {
    color: '#555',
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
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