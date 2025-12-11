import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Switch,
  Platform,
  Modal,
  Image
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { launchImageLibrary } from 'react-native-image-picker';
import { getCurrentLocation, getAddressFromCoordinates } from '../components/locationService';


const API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp/profiles/';
const CATEGORIES_API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp/categories/';

const EditProfileComponent = ({ visible, onClose, initialData, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialData || {});
  const [errors, setErrors] = useState({});
  const [showOpeningPicker, setShowOpeningPicker] = useState(false);
  const [showClosingPicker, setShowClosingPicker] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const { user } = useAuth();
  const [userId, setUserId] = useState(user?.id || null);
  const [selectedImage, setSelectedImage] = useState(null);
  const token = user?.token;
  

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      // If there's an existing profile image in initialData, set it as selectedImage
      console.log('Initial profile image:', initialData.profileImage);
      if (initialData.profileImage) {
        setSelectedImage(initialData.profileImage);
      }
    }
    fetchCategories();
  }, [initialData]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      console.log('Fetching categories from:', CATEGORIES_API_URL);
      const response = await axios.get(CATEGORIES_API_URL);
      
      if (response.data) {
        console.log('Categories fetched successfully:', response.data);
        
        // Transform the data to ensure consistent format
        const formattedCategories = response.data.map(category => ({
          id: category.id,
          name: category.name,
          image: category.image,
          is_active: category.is_active
        }));
        
        setAvailableCategories(formattedCategories);
        console.log('Formatted categories:', formattedCategories);
      } else {
        console.log('No categories data in response');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.shopName?.trim()) {
      newErrors.shopName = 'Shop name is required';
    }
    
    if (!formData.mobile?.trim()) {
      newErrors.mobile = 'Mobile number is required';
    }
    
    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (key, value) => {
    setFormData({
      ...formData,
      [key]: value
    });
    
    // Clear error when user types
    if (errors[key]) {
      setErrors({
        ...errors,
        [key]: null
      });
    }
  };

  const handleTimeChange = (event, selectedTime, timeType) => {
  if (Platform.OS === 'android') {
    setShowOpeningPicker(false);
    setShowClosingPicker(false);
  }

  if (selectedTime) {
    const hours = String(selectedTime.getHours()).padStart(2, '0');
    const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
    const timeString = `${hours}:${minutes}`;

    setFormData(prev => ({
      ...prev,
      [timeType]: timeString
    }));
  }
};


  // Function to handle category selection
  const handleCategorySelect = (category) => {
    console.log('Selected category:', category);
    
    if (category) {
      // Store the entire category object
      setFormData({
        ...formData,
        category: category
      });
    } else {
      setFormData({
        ...formData,
        category: null
      });
    }
    setShowCategoryModal(false);
  };

  // Function to get category name for display
  const getCategoryName = () => {
    console.log('Getting category name for:', formData.category);
    
    if (!formData.category) return 'Not selected';
    
    // If category is an object with name property
    if (typeof formData.category === 'object' && formData.category.name) {
      return formData.category.name;
    }
    
    // If category is just an ID, find the name from available categories
    if (availableCategories.length > 0) {
      let categoryId;
      
      // Handle different formats of category data
      if (typeof formData.category === 'string') {
        categoryId = parseInt(formData.category);
      } else if (typeof formData.category === 'number') {
        categoryId = formData.category;
      }
      
      if (categoryId) {
        const category = availableCategories.find(cat => cat.id === categoryId);
        if (category) return category.name;
      }
    }
    
    return formData.category; // Fallback to showing the ID if name not found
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
        const type = response.assets[0].type || 'image/jpeg';
        const name = response.assets[0].fileName || 'profile_image.jpg';
        
        console.log('Selected image:', uri);
        
        // Update both state variables
        setSelectedImage(uri);
        setFormData({
          ...formData,
          profileImage: uri,
          profileImageType: type,
          profileImageName: name
        });
      } else {
        Alert.alert('Error', 'No image selected. Please try again.');
      }
    });
  };
  const handleGetLocationPress = async () => {
  try {
    Alert.alert(
      "Get Current Location",
      "Do you want to auto-detect your shop location?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: async () => {
            const location = await getCurrentLocation(); // { latitude, longitude }

            if (!location) {
              Alert.alert("Error", "Unable to get location");
              return;
            }

            const { latitude, longitude } = location;

            // Update latitude/longitude
            setFormData(prev => ({
              ...prev,
              latitude: String(latitude),
              longitude: String(longitude),
            }));

            // Reverse geocoding to address
            const address = await getAddressFromCoordinates(latitude, longitude);

            if (address) {
              setFormData(prev => ({
                ...prev,
                address,
              }));
            }

            Alert.alert("Success", "Location updated successfully!");
          },
        },
      ]
    );
  } catch (error) {
    console.log("Location Error:", error);
    Alert.alert("Error", "Unable to access GPS. Turn on location services.");
  }
};

const handleSubmit = async () => {
  if (!validateForm()) return;

  try {
    setLoading(true);

    // Extract category ID
    let categoryId = null;
    if (formData.category) {
      if (typeof formData.category === "object" && formData.category.id) {
        categoryId = formData.category.id;
      } else if (!isNaN(formData.category)) {
        categoryId = parseInt(formData.category);
      }
    }

    console.log("Saving with category ID:", categoryId);

    // ----------------------------
    // Build FormData Correctly
    // ----------------------------
    const dataToUpdate = new FormData();

    dataToUpdate.append("shop_name", formData.shopName || "");
    dataToUpdate.append("phone_number", formData.mobile || "");
    dataToUpdate.append("email", formData.email || "");

    if (formData.latitude)
      dataToUpdate.append("latitude", parseFloat(formData.latitude));

    if (formData.longitude)
      dataToUpdate.append("longitude", parseFloat(formData.longitude));

    dataToUpdate.append("opening_time", `${formData.openingTime}:00`);
    dataToUpdate.append("closing_time", `${formData.closingTime}:00`);
    dataToUpdate.append("delivers_orders", formData.deliverOrder ? "true" : "false");

    if (categoryId !== null) dataToUpdate.append("category", categoryId);

    if (userId) dataToUpdate.append("employee", userId);

    // ----------------------------
    // Add Profile Image
    // ----------------------------
    if (formData.profileImage) {
      dataToUpdate.append("profile_image", {
        uri: formData.profileImage,
        name: formData.profileImageName || "profile.jpg",
        type: formData.profileImageType || "image/jpeg",
      });
    }

    console.log("Updating with FormData:", dataToUpdate);

    // ----------------------------
    // Create or Update Logic
    // ----------------------------
    const profileId = formData.id;
    let url, method;

    if (profileId) {
      // UPDATE
      url = `${API_URL}${profileId}/`;  // <-- MUST end with slash
      method = "put";
    } else {
      // CREATE
      url = `${API_URL}create/`;
      method = "post";
    }

    console.log("Calling API:", method.toUpperCase(), url);

    const response = await axios({
      method,
      url,
      data: dataToUpdate,
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("API Response:", response.data);

    Alert.alert("Success", "Profile saved successfully");

    if (onSave) onSave(response.data);

    onClose();

  } catch (error) {
    console.error("Save profile error:", error);

    if (error.response) {
      console.error("Server Response:", error.response.data);
      Alert.alert("Error", `Failed: ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      Alert.alert("Error", "No response from server");
    } else {
      Alert.alert("Error", error.message);
    }

  } finally {
    setLoading(false);
  }
};


  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Shop Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Shop Name</Text>
                <TextInput
                  style={[styles.input, errors.shopName && styles.inputError]}
                  value={formData.shopName}
                  onChangeText={(text) => handleChange('shopName', text)}
                  placeholder="Enter shop name"
                />
                {errors.shopName && (
                  <Text style={styles.errorText}>{errors.shopName}</Text>
                )}
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category</Text>
                <TouchableOpacity 
                  style={styles.categorySelector}
                  onPress={() => setShowCategoryModal(true)}
                >
                  <Text style={styles.categorySelectorText}>{getCategoryName()}</Text>
                  <Text style={styles.dropdownIcon}>▼</Text>
                </TouchableOpacity>
              </View>
              
              <Text style={styles.subsectionTitle}>Business Hours</Text>
              
              <View style={styles.timeInputRow}>
                <View style={styles.timeInputGroup}>
                  <Text style={styles.inputLabel}>Opening Time</Text>
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => setShowOpeningPicker(true)}
                  >
                    <Text style={styles.timeButtonText}>{formData.openingTime}</Text>
                  </TouchableOpacity>
                  {showOpeningPicker && (
                    <DateTimePicker
                      value={(() => {
                        const [hours, minutes] = formData.openingTime.split(':');
                        const date = new Date();
                        date.setHours(parseInt(hours, 10));
                        date.setMinutes(parseInt(minutes, 10));
                        return date;
                      })()}
                      mode="time"
                      is24Hour={true}
                      display="default"
                      onChange={(event, selectedTime) => handleTimeChange(event, selectedTime, 'openingTime')}
                    />
                  )}
                </View>
                
                <View style={styles.timeInputGroup}>
                  <Text style={styles.inputLabel}>Closing Time</Text>
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => setShowClosingPicker(true)}
                  >
                    <Text style={styles.timeButtonText}>{formData.closingTime}</Text>
                  </TouchableOpacity>
                  {showClosingPicker && (
                    <DateTimePicker
                      value={(() => {
                        const [hours, minutes] = formData.closingTime.split(':');
                        const date = new Date();
                        date.setHours(parseInt(hours, 10));
                        date.setMinutes(parseInt(minutes, 10));
                        return date;
                      })()}
                                            mode="time"
                      is24Hour={true}
                      display="default"
                      onChange={(event, selectedTime) => handleTimeChange(event, selectedTime, 'closingTime')}
                    />
                  )}
                </View>
              </View>
              
              <TouchableOpacity
                style={{
                  backgroundColor: "#0066cc",
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 15,
                  alignItems: "center",
                }}
                onPress={handleGetLocationPress}
              >
                <Text style={{ color: "white", fontSize: 16 }}>📍 Get Current Location</Text>
              </TouchableOpacity>
              
              <View style={styles.locationCoordinates}>
                <View style={styles.coordinateInput}>
                  <Text style={styles.inputLabel}>Latitude</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.latitude}
                    onChangeText={(text) => handleChange('latitude', text)}
                    placeholder="Enter latitude"
                    keyboardType="numeric"
                  />
                </View>
              
                <View style={styles.coordinateInput}>
                  <Text style={styles.inputLabel}>Longitude</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.longitude}
                    onChangeText={(text) => handleChange('longitude', text)}
                    placeholder="Enter longitude"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <View style={styles.switchGroup}>
                <Text style={styles.inputLabel}>Delivery Service</Text>
                <Switch
                  value={formData.deliverOrder}
                  onValueChange={(value) => handleChange('deliverOrder', value)}
                  trackColor={{ false: "#d1d1d1", true: "#bde0fe" }}
                  thumbColor={formData.deliverOrder ? "#0066cc" : "#f4f3f4"}
                  ios_backgroundColor="#d1d1d1"
                />
              </View>

              {/* Profile Image Section */}
              <View style={styles.imageSection}>
                <Text style={styles.inputLabel}>Profile Image</Text>
                
                {/* Display the selected image */}
                {selectedImage ? (
                  <View style={styles.imagePreviewContainer}>
                    <Image
                      source={{ uri: selectedImage }}
                      style={styles.profileImage}
                      resizeMode="cover"
                    />
                  </View>
                ) : (
                  <View style={styles.noImageContainer}>
                    <Text style={styles.noImageText}>No image selected</Text>
                  </View>
                )}
                
                {/* Image selection button */}
                <TouchableOpacity 
                  onPress={handlePickImageFromGallery} 
                  style={styles.imageSelector}
                >
                  <Text style={styles.imageSelectorText}>Select Profile Image 📸</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Personal Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => handleChange('name', text)}
                  placeholder="Enter full name"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mobile</Text>
                <TextInput
                  style={[styles.input, errors.mobile && styles.inputError]}
                  value={formData.mobile}
                  onChangeText={(text) => handleChange('mobile', text)}
                  placeholder="Enter mobile number"
                  keyboardType="phone-pad"
                />
                {errors.mobile && (
                  <Text style={styles.errorText}>{errors.mobile}</Text>
                )}
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  value={formData.email}
                  onChangeText={(text) => handleChange('email', text)}
                  placeholder="Enter email"
                  keyboardType="email-address"
                />
                {errors.email && (
                  <Text style={styles.errorText}>{errors.email}</Text>
                )}
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Address</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={formData.address}
                  onChangeText={(text) => handleChange('address', text)}
                  placeholder="Enter address"
                  multiline={true}
                  numberOfLines={3}
                />
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Category Selection Modal */}
      <Modal
        visible={showCategoryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.categoryModalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            {loadingCategories ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0066cc" />
                <Text style={styles.loadingText}>Loading categories...</Text>
              </View>
            ) : availableCategories.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No categories available</Text>
              </View>
            ) : (
              <ScrollView style={styles.categoryList}>
                {availableCategories.map(category => {
                  // Check if the current category is selected
                  let isSelected = false;
                  
                  if (formData.category) {
                    if (typeof formData.category === 'object' && formData.category.id) {
                      isSelected = formData.category.id === category.id;
                    } else if (typeof formData.category === 'string') {
                      isSelected = parseInt(formData.category) === category.id;
                    } else if (typeof formData.category === 'number') {
                      isSelected = formData.category === category.id;
                    }
                  }
                  
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryItem,
                        isSelected && styles.selectedCategoryItem
                      ]}
                      onPress={() => handleCategorySelect(category)}
                    >
                      <Text 
                        style={[
                          styles.categoryItemText,
                          isSelected && styles.selectedCategoryItemText
                        ]}
                      >
                        {category.name}
                      </Text>
                      {isSelected && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            
            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity 
                style={styles.modalButton}
                onPress={() => setShowCategoryModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              {formData.category && (
                <TouchableOpacity 
                  style={[styles.modalButton, styles.clearButton]}
                  onPress={() => {
                    handleCategorySelect(null); // Clear the selection
                  }}
                >
                  <Text style={styles.clearButtonText}>Clear Selection</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  categoryModalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 22,
    color: '#999',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#444',
    marginTop: 15,
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 5,
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#e74c3c',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 12,
    marginTop: 5,
  },
  timeInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  timeInputGroup: {
    flex: 0.48,
  },
  timeButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fafafa',
    alignItems: 'center',
  },
  timeButtonText: {
    fontSize: 16,
    color: '#333',
  },
  locationCoordinates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  coordinateInput: {
    flex: 0.48,
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  cancelButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    flex: 0.48,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#555',
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.48,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  // Category selector styles
  categorySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fafafa',
  },
  categorySelectorText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  // Category modal styles
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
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
  selectedCategoryItem: {
    backgroundColor: '#e6f2ff',
  },
  categoryItemText: {
    fontSize: 16,
    color: '#333',
  },
  selectedCategoryItemText: {
    fontWeight: '600',
    color: '#0066cc',
  },
  checkmark: {
    fontSize: 18,
    color: '#0066cc',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
    modalButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 5,
    marginHorizontal: 5,
  },
  modalButtonText: {
    fontWeight: '600',
    color: '#333',
  },
  clearButton: {
    backgroundColor: '#ffeeee',
  },
  clearButtonText: {
    fontWeight: '600',
    color: '#cc0000',
  },
  // Image section styles
  imageSection: {
    marginTop: 15,
    marginBottom: 15,
    alignItems: 'center',
  },
  imagePreviewContainer: {
    marginBottom: 15,
    alignItems: 'center',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  noImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  noImageText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    padding: 10,
  },
  imageSelector: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginBottom: 15,
    alignItems: 'center',
  },
  imageSelectorText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default EditProfileComponent;
