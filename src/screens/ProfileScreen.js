import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  Platform,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Modal
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
// Import the new components
import ChangePasswordComponent from '../components/ChangePasswordComponent';
import EditProfileComponent from '../components/EditProfileComponent';
import ChangePhotoComponent from '../components/ChangePhotoComponent';
// Import location service
import { getCurrentLocation, getAddressFromCoordinates } from '../components/locationService';

const API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp/profiles/';
const CATEGORIES_API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp/categories/';

const ProfileScreen = ({ navigation }) => {
  const { user, loading: authLoading } = useAuth();
  
  
  const [isEditing, setIsEditing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    mobile: '',
    email: '',
    password: '',
    address: '',
    shopName: '',
    latitude: '',
    longitude: '',
    category: '',
    openingTime: '',
    closingTime: '',
    deliverOrder: true,
    isVerified: false,
    profileImage: null,
    shopImage: null,
  });

  // States for modals
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showProfilePhoto, setShowProfilePhoto] = useState(false);
  const [showShopPhoto, setShowShopPhoto] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // States for time pickers
  const [showOpeningPicker, setShowOpeningPicker] = useState(false);
  const [showClosingPicker, setShowClosingPicker] = useState(false);
  
  // State for available categories
  const [availableCategories, setAvailableCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Fetch profile data and categories on component mount
  useEffect(() => {
    fetchProfileData();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
  try {
    setLoadingCategories(true);
    const response = await axios.get(CATEGORIES_API_URL);
    
    if (response.data) {
      setAvailableCategories(response.data);
    }
  } catch (error) {
    console.error('Error fetching categories:', error);
  } finally {
    setLoadingCategories(false);
  }
};


  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      const profileData = response.data;
  
      console.log('User Entered:', user);
      console.log('Fetched Profile Data:', profileData);
  
      // Filter the data based on mobile and phone_number
      const filteredData = profileData.find(
        (data) => data.phone_number === user?.mobile
      );
  
      if (filteredData) {
        // Map API response to our form data structure
        setFormData({
          id: filteredData.id, 
          username: user?.username || '',
          name: user?.name || '',
          mobile: filteredData.phone_number || '',
          email: filteredData.email || '',
          password: '',
          address: user?.address || '',
          shopName: filteredData.shop_name || '',
          latitude: filteredData.latitude ? filteredData.latitude : '',
          longitude: filteredData.longitude ? filteredData.longitude : '',
          category: filteredData.category_details 
            ? filteredData.category_details.id.toString()  // <- use the nested id
            : '',
          openingTime: filteredData.opening_time
            ? filteredData.opening_time.substring(0, 5)
            : '09:00',
          closingTime: filteredData.closing_time
            ? filteredData.closing_time.substring(0, 5)
            : '18:00',
          deliverOrder: filteredData.delivers_orders !== false,
          isVerified: filteredData.is_verified || false,
          profileImage: user?.profileImage || null,
          shopImage: filteredData.shop_image || null,
          createdAt: filteredData.created_at,
          updatedAt: filteredData.updated_at,
        });
        setError(null);
      } else {
        setError('No matching data found for the entered mobile number.');
        Alert.alert('Error', 'No matching data found for the entered mobile number.');
      }
    } catch (err) {
      console.error('Error fetching profile data:', err);
      setError('Failed to load profile data');
      Alert.alert('Error', 'Failed to load profile data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setFormData({
      ...formData,
      [key]: value
    });
  };

  const handleTimeChange = (event, selectedTime, timeType) => {
    if (Platform.OS === 'android') {
      setShowOpeningPicker(false);
      setShowClosingPicker(false);
    }
    
    if (selectedTime) {
      const hours = selectedTime.getHours().padStart(2, '0');
      const minutes = selectedTime.getMinutes().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      
      setFormData({
        ...formData,
        [timeType]: timeString
      });
    }
  };

  // Modified to open ChangePhotoComponent instead of direct picking
  const pickImage = (type) => {
    if (type === 'profile') {
      setShowProfilePhoto(true);
    } else {
      setShowShopPhoto(true);
    }
  };

  // New function to handle location fetching
  const handleGetLocation = async () => {
    try {
      Alert.alert(
        'Get Current Location', 
        'Do you want to use your current location?',
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'OK',
            onPress: async () => {
              const locationData = await getCurrentLocation();
              
              if (locationData) {
                setFormData({
                  ...formData,
                  latitude: locationData.latitude,
                  longitude: locationData.longitude,
                  address: locationData.address
                });
                
                Alert.alert('Success', 'Location updated successfully');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'Failed to get location information');
    }
  };

  // Function to handle category selection
  const handleCategorySelect = (category) => {
    setFormData({
      ...formData,
      category: category ? category.id : ''
    });
    setShowCategoryModal(false);
  };

  // Function to get category name for display
  const getCategoryName = () => {
  if (!formData.category) return 'Not selected';
  
  if (availableCategories.length > 0) {
    const categoryId = parseInt(formData.category);
    const category = availableCategories.find(cat => cat.id === categoryId);
    if (category) return category.name;
  }
  
  return formData.category; // Fallback
};

  const handleSave = async () => {
  try {
    setLoading(true);

    // Make sure the profile ID is stored in formData when fetching
    const profileId = formData.id; 
    if (!profileId) {
      Alert.alert('Error', 'Profile ID not found. Cannot update profile.');
      return;
    }

    // Prepare data for API
    const dataToUpdate = {
      shop_name: formData.shopName,
      phone_number: formData.mobile,
      email: formData.email,
      latitude: formData.latitude ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      opening_time: `${formData.openingTime}:00`,
      closing_time: `${formData.closingTime}:00`,
      delivers_orders: formData.deliverOrder,
      category: formData.category ? { id: parseInt(formData.category) } : null,
      shop_image: formData.shopImage || null,
      profile_image: formData.profileImage || null,
      address: formData.address || '',
    };


    // PUT request with profile ID
    const response = await axios.put(`${API_URL}${profileId}/`, dataToUpdate);

    if (response.status === 200) {
      Alert.alert('Success', 'Profile updated successfully');
      fetchProfileData(); // Refresh data after update
      setIsEditing(false);
    } else {
      throw new Error('Failed to update profile');
    }
  } catch (error) {
    console.error('Update profile error:', error);
    Alert.alert('Error', 'Failed to update profile. Please try again.');
  } finally {
    setLoading(false);
  }
};


  // New function to handle profile updates from EditProfileComponent
  const handleProfileUpdate = (updatedData) => {
    setFormData(updatedData);
    fetchProfileData(); // Refresh all data from API
  };

  // New function to handle photo updates
  const handlePhotoUpdate = (photoType, imageUrl) => {
    if (photoType === 'profile') {
      setFormData({
        ...formData,
        profileImage: imageUrl
      });
    } else {
      setFormData({
        ...formData,
        shopImage: imageUrl
      });
    }
  };

  const renderSectionHeader = (title, icon) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionIcon}>{icon}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  const renderInfoField = (label, value, editable = true, inputProps = {}, iconName = null) => (
    <View style={styles.infoItem}>
      <View style={styles.labelContainer}>
        {iconName && <Text style={styles.fieldIcon}>{iconName}</Text>}
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      {isEditing && editable ? (
        <TextInput
          style={[
            styles.input,
            inputProps.multiline && styles.multilineInput
          ]}
          value={value}
          onChangeText={(text) => handleChange(inputProps.fieldName, text)}
          placeholder={`Enter ${label.toLowerCase()}`}
          {...inputProps}
        />
      ) : (
        <Text style={[
          styles.infoValue,
          inputProps.style
        ]}>
          {value || 'Not set'}
        </Text>
      )}
    </View>
  );

  if (loading && !formData.shopName) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>Loading profile data...</Text>
      </SafeAreaView>
    );
  }

  return (
    <>
      <StatusBar backgroundColor="#FFC300" barStyle="dark-content" />
      
      {/* Change Password Modal */}
      <ChangePasswordComponent 
        visible={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        userId={user?.id}
      />
      
      {/* Edit Profile Modal */}
      <EditProfileComponent 
        visible={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        initialData={formData}
        onSave={handleProfileUpdate}
      />
      
      {/* Change Profile Photo Modal */}
      <ChangePhotoComponent
        visible={showProfilePhoto}
        onClose={() => setShowProfilePhoto(false)}
        photoType="profile"
        currentImage={formData.profileImage}
        onPhotoUpdated={(imageUrl) => handlePhotoUpdate('profile', imageUrl)}
      />
      
      {/* Change Shop Photo Modal */}
      <ChangePhotoComponent
        visible={showShopPhoto}
        onClose={() => setShowShopPhoto(false)}
        photoType="shop"
        currentImage={formData.shopImage}
        onPhotoUpdated={(imageUrl) => handlePhotoUpdate('shop', imageUrl)}
      />
      
      {/* Category Selection Modal */}
      <Modal
        visible={showCategoryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Category</Text>
            
            {loadingCategories ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#0066cc" />
                <Text style={styles.loadingText}>Loading categories...</Text>
              </View>
            ) : (
              <ScrollView style={styles.categoryList}>
                {availableCategories.map(category => {
                  // Check if the current category is selected
                  const isSelected = formData.category && 
                    parseInt(formData.category) === category.id;
                  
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
                style={styles.closeButton}
                onPress={() => setShowCategoryModal(false)}
              >
                <Text style={styles.closeButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              {formData.category && (
                <TouchableOpacity 
                  style={[styles.closeButton, styles.clearButton]}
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
      
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
                    <TouchableOpacity 
            onPress={() => setShowEditProfile(true)}
            style={styles.editButton}
            activeOpacity={0.7}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileImageContainer}>
            <View style={styles.imageWrapper}>
              <Image
                source={
                  formData.profileImage 
                    ? { uri: formData.profileImage } 
                    : require('../assets/profile2.png')
                }
                style={styles.profileImage}
              />
              {uploadingImage && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator size="small" color="#fff" />
                </View>
              )}
            </View>
            <TouchableOpacity 
              style={styles.changePhotoButton}
              onPress={() => setShowProfilePhoto(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.photoIcon}>📷</Text>
              <Text style={styles.changePhotoText}>Change Photo</Text>
            </TouchableOpacity>
            <Text style={styles.userName}>{formData.name || formData.shopName || 'Shop Owner'}</Text>
            <View style={styles.verificationBadge}>
              <Text style={styles.verificationIcon}>
                {formData.isVerified ? "✓" : "⏱"}
              </Text>
              <Text style={[
                styles.verificationText,
                {color: formData.isVerified ? "#27ae60" : "#f39c12"}
              ]}>
                {formData.isVerified ? 'Verified Account' : 'Pending Verification'}
              </Text>
            </View>
          </View>

          {/* Shop Information Section */}
          <View style={styles.infoSection}>
            {renderSectionHeader('Shop Information', '🏪')}
            
            <View style={styles.shopImageContainer}>
              <Image
                source={
                  formData.shopImage 
                    ? { uri: formData.shopImage } 
                    : require('../assets/shop.png')
                }
                style={styles.shopImage}
                resizeMode="cover"
              />
              <TouchableOpacity 
                style={styles.changeShopPhotoButton}
                onPress={() => setShowShopPhoto(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.changeShopPhotoText}>📷</Text>
              </TouchableOpacity>
            </View>
            
            {renderInfoField('Shop Name', formData.shopName, false, {fieldName: 'shopName', iconName: '🏪'})}
            
            {/* Category Field - Custom implementation */}
            <View style={styles.infoItem}>
              <View style={styles.labelContainer}>
                <Text style={styles.fieldIcon}>📂</Text>
                <Text style={styles.infoLabel}>Category</Text>
              </View>
              {isEditing ? (
                <TouchableOpacity 
                  style={styles.categorySelector}
                  onPress={() => setShowCategoryModal(true)}
                >
                  <Text style={styles.categorySelectorText}>{getCategoryName()}</Text>
                  <Text style={styles.dropdownIcon}>▼</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.infoValue}>{getCategoryName()}</Text>
              )}
            </View>
            
            <View style={styles.businessHours}>
              <Text style={styles.businessHoursTitle}>Business Hours</Text>
              <View style={styles.timeRow}>
                <View style={styles.timeField}>
                  <Text style={styles.infoLabel}>Opening Time</Text>
                  <Text style={styles.infoValue}>{formData.openingTime || 'Not set'}</Text>
                </View>
                
                <View style={styles.timeField}>
                  <Text style={styles.infoLabel}>Closing Time</Text>
                  <Text style={styles.infoValue}>{formData.closingTime || 'Not set'}</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.locationContainer}>
              <View style={styles.locationHeader}>
                <Text style={styles.locationTitle}>Shop Location</Text>
                <TouchableOpacity 
                  style={styles.getLocationButton}
                  onPress={handleGetLocation}
                  activeOpacity={0.7}
                >
                  <Text style={styles.getLocationIcon}>📍</Text>
                  <Text style={styles.getLocationText}>Get Current</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.coordinatesContainer}>
                <View style={styles.coordinateField}>
                  <Text style={styles.infoLabel}>Latitude</Text>
                  <Text style={styles.infoValue}>{formData.latitude || 'Not set'}</Text>
                </View>
                
                <View style={styles.coordinateField}>
                  <Text style={styles.infoLabel}>Longitude</Text>
                  <Text style={styles.infoValue}>{formData.longitude || 'Not set'}</Text>
                </View>
              </View>
              
              {formData.address && (
                <View style={styles.addressContainer}>
                  <Text style={styles.infoLabel}>Address</Text>
                  <Text style={styles.infoValue}>{formData.address}</Text>
                </View>
              )}
            </View>
            
            <View style={styles.deliveryOption}>
              <Text style={styles.infoLabel}>Delivery Service</Text>
              <View style={styles.deliverySwitch}>
                <View style={[
                  styles.deliveryStatus,
                  formData.deliverOrder ? styles.activeDelivery : styles.inactiveDelivery
                ]}>
                  <Text style={styles.deliveryStatusText}>
                    {formData.deliverOrder ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Personal Information Section */}
          <View style={styles.infoSection}>
            {renderSectionHeader('Personal Information', '👤')}
            
            {renderInfoField('Username', formData.username, false, {fieldName: 'username', iconName: '👤'})}
            {renderInfoField('Full Name', formData.name, false, {fieldName: 'name', iconName: '👤'})}
            {renderInfoField('Mobile', formData.mobile, false, {fieldName: 'mobile', iconName: '📱'})}
            {renderInfoField('Email', formData.email, false, {fieldName: 'email', iconName: '✉️'})}
            {renderInfoField('Address', formData.address, false, {fieldName: 'address', iconName: '📍'})}
          </View>

          {/* Account Information Section */}
          <View style={styles.infoSection}>
            {renderSectionHeader('Account Information', '🛡️')}
            
            {/* {renderInfoField('Role', 'Shop Owner', false, {iconName: '🏷️'})} */}
            
            {renderInfoField('Verification Status', 
              formData.isVerified ? 'Verified' : 'Unverified', 
              false, 
              {
                style: formData.isVerified ? styles.verifiedText : styles.unverifiedText,
                iconName: '✓'
              }
            )}
            
            {renderInfoField('Account Created', 
              formData.createdAt ? new Date(formData.createdAt).toLocaleDateString() : 'Unknown',
              false,
              {iconName: '📅'}
            )}
            
            {renderInfoField('Last Updated', 
              formData.updatedAt ? new Date(formData.updatedAt).toLocaleDateString() : 'Not updated yet',
              false,
              {iconName: '🔄'}
            )}
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.changePasswordButton}
              onPress={() => setShowChangePassword(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonIcon}>🔒</Text>
              <Text style={styles.changePasswordText}>Change Password</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 24,
    color: '#0066cc',
  },
  editButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#0066cc',
    borderRadius: 4,
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  contentContainer: {
    paddingBottom: 30,
  },
  profileImageContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e1e1e1',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 10,
  },
  photoIcon: {
    marginRight: 5,
    fontSize: 16,
  },
  changePhotoText: {
    color: '#555',
    fontSize: 14,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  verificationIcon: {
    marginRight: 5,
    fontSize: 14,
  },
  verificationText: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoSection: {
    marginTop: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    marginBottom: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
    marginBottom: 15,
  },
  sectionIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  shopImageContainer: {
    position: 'relative',
    height: 150,
    marginBottom: 15,
    borderRadius: 8,
    overflow: 'hidden',
  },
  shopImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e1e1e1',
  },
  changeShopPhotoButton: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeShopPhotoText: {
    fontSize: 16,
  },
  infoItem: {
    marginBottom: 15,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  fieldIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
  },
  verifiedText: {
    color: '#27ae60',
    fontWeight: '500',
  },
  unverifiedText: {
    color: '#f39c12',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  businessHours: {
    marginBottom: 15,
  },
  businessHoursTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 10,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeField: {
    flex: 1,
    marginRight: 10,
  },
    timePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#f9f9f9',
  },
  timeIcon: {
    marginRight: 5,
    fontSize: 14,
  },
  timePickerText: {
    fontSize: 16,
    color: '#333',
  },
  locationContainer: {
    marginBottom: 15,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  getLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  getLocationIcon: {
    marginRight: 5,
    fontSize: 14,
  },
  getLocationText: {
    fontSize: 12,
    color: '#555',
  },
  coordinatesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coordinateField: {
    flex: 1,
    marginRight: 10,
  },
  deliveryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  deliverySwitch: {
    alignItems: 'flex-end',
  },
  deliveryStatus: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  activeDelivery: {
    backgroundColor: '#e6f7eb',
  },
  inactiveDelivery: {
    backgroundColor: '#f7f3e6',
  },
  deliveryStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtons: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  changePasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0066cc',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  buttonIcon: {
    marginRight: 8,
    fontSize: 16,
    color: '#fff',
  },
  changePasswordText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },
  // Category selector styles
  categorySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#f9f9f9',
  },
  categorySelectorText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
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
  closeButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 5,
    marginHorizontal: 5,
  },
  clearButton: {
    backgroundColor: '#ffeeee',
  },
  closeButtonText: {
    fontWeight: '600',
    color: '#333',
  },
  clearButtonText: {
    fontWeight: '600',
    color: '#cc0000',
  },
});

export default ProfileScreen;

