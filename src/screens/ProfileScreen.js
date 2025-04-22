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
  StatusBar
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import DateTimePicker from '@react-native-community/datetimepicker';

const ProfileScreen = ({ navigation }) => {
  const { user, updateUserProfile, loading } = useAuth();
  
  // Initialize state with user data or default values
  const [isEditing, setIsEditing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    name: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    password: '',
    address: user?.address || '',
    shopName: user?.shopName || '',
    latitude: user?.latitude || '',
    longitude: user?.longitude || '',
    category: user?.category || '',
    openingTime: user?.openingTime || '09:00',
    closingTime: user?.closingTime || '18:00',
    deliverOrder: user?.deliverOrder !== false,
    isVerified: user?.isVerified || false,
    profileImage: user?.profileImage || null,
    shopImage: user?.shopImage || null,
  });

  // States for time pickers
  const [showOpeningPicker, setShowOpeningPicker] = useState(false);
  const [showClosingPicker, setShowClosingPicker] = useState(false);

  useEffect(() => {
    // Request permission for image library on component mount
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to change profile pictures!');
        }
      }
    })();
  }, []);

  // Refresh form data when user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        ...formData,
        username: user.username || '',
        name: user.name || '',
        mobile: user.mobile || '',
        email: user.email || '',
        address: user.address || '',
        shopName: user.shopName || '',
        latitude: user.latitude || '',
        longitude: user.longitude || '',
        category: user.category || '',
        openingTime: user.openingTime || '09:00',
        closingTime: user.closingTime || '18:00',
        deliverOrder: user.deliverOrder !== false,
        isVerified: user.isVerified || false,
        profileImage: user.profileImage || null,
        shopImage: user.shopImage || null,
      });
    }
  }, [user]);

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
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      
      setFormData({
        ...formData,
        [timeType]: timeString
      });
    }
  };

  const pickImage = async (type) => {
    try {
      setUploadingImage(true);
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: type === 'profile' ? [1, 1] : [16, 9],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        
        // Here you would typically upload the image to your server
        // and get back a URL, but for this example we'll just update the local state
        setFormData({
          ...formData,
          [type === 'profile' ? 'profileImage' : 'shopImage']: imageUri
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image.');
      console.error('Image picking error:', error);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    try {
      // Here you would typically call an API to update the user profile
      if (updateUserProfile) {
        // Add timestamp for updated_at
        const dataToUpdate = {
          ...formData,
          updatedAt: new Date().toISOString()
        };
        await updateUserProfile(dataToUpdate);
        Alert.alert('Success', 'Profile updated successfully');
      } else {
        Alert.alert('Error', 'Update function not available');
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  const handleGetLocation = () => {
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
          onPress: () => {
            // This would typically use device location
            Alert.alert('Location', 'Location services would be implemented here');
          }
        }
      ]
    );
  };

  const handleChangePassword = () => {
    // Navigate to change password screen or show modal
    Alert.alert('Change Password', 'This would navigate to password change screen');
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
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
            onPress={() => isEditing ? handleSave() : setIsEditing(true)}
            style={styles.editButton}
            activeOpacity={0.7}
            disabled={loading || uploadingImage}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#0066cc" />
            ) : (
              <Text style={styles.editButtonText}>
                {isEditing ? 'Save' : 'Edit'}
              </Text>
            )}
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
            {isEditing && (
              <TouchableOpacity 
                style={styles.changePhotoButton}
                onPress={() => pickImage('profile')}
                activeOpacity={0.7}
                disabled={uploadingImage}
              >
                <Text style={styles.photoIcon}>📷</Text>
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.userName}>{formData.name || formData.username || 'Shop Owner'}</Text>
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

          {/* Shop Image Section */}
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
              {isEditing && (
                <TouchableOpacity 
                  style={styles.changeShopPhotoButton}
                  onPress={() => pickImage('shop')}
                  activeOpacity={0.7}
                  disabled={uploadingImage}
                >
                  <Text style={styles.changeShopPhotoText}>📷</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {renderInfoField('Shop Name', formData.shopName, true, {fieldName: 'shopName', iconName: '🏪'})}
            
            {renderInfoField('Category', formData.category, true, {fieldName: 'category', iconName: '📂'})}
            
            <View style={styles.businessHours}>
              <Text style={styles.businessHoursTitle}>Business Hours</Text>
              <View style={styles.timeRow}>
                <View style={styles.timeField}>
                  <Text style={styles.infoLabel}>Opening Time</Text>
                  {isEditing ? (
                    <TouchableOpacity 
                      onPress={() => setShowOpeningPicker(true)}
                      style={styles.timePickerButton}
                    >
                      <Text style={styles.timeIcon}>🕒</Text>
                      <Text style={styles.timePickerText}>{formData.openingTime}</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.infoValue}>{formData.openingTime || 'Not set'}</Text>
                  )}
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
                
                <View style={styles.timeField}>
                  <Text style={styles.infoLabel}>Closing Time</Text>
                  {isEditing ? (
                    <TouchableOpacity 
                      onPress={() => setShowClosingPicker(true)}
                      style={styles.timePickerButton}
                    >
                      <Text style={styles.timeIcon}>🕒</Text>
                      <Text style={styles.timePickerText}>{formData.closingTime}</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.infoValue}>{formData.closingTime || 'Not set'}</Text>
                  )}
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
            </View>
            
            <View style={styles.locationContainer}>
              <View style={styles.locationHeader}>
                <Text style={styles.locationTitle}>Shop Location</Text>
                {isEditing && (
                  <TouchableOpacity 
                    style={styles.getLocationButton}
                    onPress={handleGetLocation}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.getLocationIcon}>📍</Text>
                    <Text style={styles.getLocationText}>Get Current</Text>
                  </TouchableOpacity>
                )}
              </View>
              
              <View style={styles.coordinatesContainer}>
                <View style={styles.coordinateField}>
                  <Text style={styles.infoLabel}>Latitude</Text>
                  {isEditing ? (
                    <TextInput
                      style={styles.input}
                      value={formData.latitude}
                      onChangeText={(text) => handleChange('latitude', text)}
                      placeholder="Enter latitude"
                      keyboardType="numeric"
                    />
                  ) : (
                    <Text style={styles.infoValue}>{formData.latitude || 'Not set'}</Text>
                  )}
                </View>
                
                <View style={styles.coordinateField}>
                  <Text style={styles.infoLabel}>Longitude</Text>
                  {isEditing ? (
                    <TextInput
                      style={styles.input}
                      value={formData.longitude}
                      onChangeText={(text) => handleChange('longitude', text)}
                      placeholder="Enter longitude"
                      keyboardType="numeric"
                    />
                  ) : (
                    <Text style={styles.infoValue}>{formData.longitude || 'Not set'}</Text>
                  )}
                </View>
              </View>
            </View>
            
            <View style={styles.deliveryOption}>
              <Text style={styles.infoLabel}>Delivery Service</Text>
              <View style={styles.deliverySwitch}>
                {isEditing ? (
                  <Switch
                    value={formData.deliverOrder}
                    onValueChange={(value) => handleChange('deliverOrder', value)}
                    trackColor={{ false: "#d1d1d1", true: "#bde0fe" }}
                    thumbColor={formData.deliverOrder ? "#0066cc" : "#f4f3f4"}
                    ios_backgroundColor="#d1d1d1"
                  />
                ) : (
                  <View style={[
                    styles.deliveryStatus,
                    formData.deliverOrder ? styles.activeDelivery : styles.inactiveDelivery
                  ]}>
                    <Text style={styles.deliveryStatusText}>
                      {formData.deliverOrder ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Personal Information Section */}
          <View style={styles.infoSection}>
            {renderSectionHeader('Personal Information', '👤')}
            
            {renderInfoField('Username', formData.username, true, {fieldName: 'username', iconName: '👤'})}
            
            {renderInfoField('Full Name', formData.name, true, {fieldName: 'name', iconName: '👤'})}
            
            {renderInfoField('Mobile', formData.mobile, true, {
              fieldName: 'mobile', 
              keyboardType: 'phone-pad',
              iconName: '📱'
            })}
            
            {renderInfoField('Email', formData.email, true, {
              fieldName: 'email', 
              keyboardType: 'email-address',
              iconName: '✉️'
            })}
            
            {isEditing && (
              <View style={styles.infoItem}>
                <View style={styles.labelContainer}>
                  <Text style={styles.fieldIcon}>🔒</Text>
                  <Text style={styles.infoLabel}>Password</Text>
                </View>
                <TextInput
                  style={styles.input}
                  value={formData.password}
                  onChangeText={(text) => handleChange('password', text)}
                  placeholder="Enter new password"
                  secureTextEntry={true}
                />
              </View>
            )}
            
            {renderInfoField('Address', formData.address, true, {
              fieldName: 'address',
              multiline: true,
              numberOfLines: 3,
              iconName: '📍'
            })}
          </View>

          {/* Account Information Section */}
          <View style={styles.infoSection}>
            {renderSectionHeader('Account Information', '🛡️')}
            
            {renderInfoField('Role', user?.role || 'Shop Owner', false, {iconName: '🏷️'})}
            
            {renderInfoField('Verification Status', 
              user?.isVerified ? 'Verified' : 'Unverified', 
              false, 
              {
                style: user?.isVerified ? styles.verifiedText : styles.unverifiedText,
                iconName: '✓'
              }
            )}
            
            {renderInfoField('Account Created', 
              user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown',
              false,
              {iconName: '📅'}
            )}
            
            {renderInfoField('Last Updated', 
              user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Not updated yet',
              false,
              {iconName: '🔄'}
            )}
          </View>

          {!isEditing && (
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.changePasswordButton}
                onPress={handleChangePassword}
                activeOpacity={0.7}
              >
                <Text style={styles.buttonIcon}>🔒</Text>
                <Text style={styles.changePasswordText}>Change Password</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  backButton: {
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    fontSize: 16,
    color: '#0066cc',
    fontWeight: '500',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  imageWrapper: {
    position: 'relative',
    width: 100,
    height: 100,
    borderRadius: 50,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#fff',
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
    color: '#2c3e50',
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  verificationIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  verificationText: {
    fontSize: 12,
    marginLeft: 4,
  },
  changePhotoButton: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  photoIcon: {
    marginRight: 5,
    fontSize: 16,
  },
  changePhotoText: {
    color: '#0066cc',
    fontSize: 14,
    fontWeight: '500',
  },
  infoSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionIcon: {
    marginRight: 8,
    fontSize: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  shopImageContainer: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 20,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  shopImage: {
    width: '100%',
    height: 160,
    borderRadius: 10,
  },
  changeShopPhotoButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeShopPhotoText: {
    fontSize: 18,
    color: '#fff',
  },
  infoItem: {
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  fieldIcon: {
    marginRight: 6,
    fontSize: 18,
  },
  infoLabel: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  infoValue: {
    fontSize: 16,
    color: '#34495e',
    paddingVertical: 4,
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
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: '#333',
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  businessHours: {
    marginBottom: 16,
  },
  businessHoursTitle: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 8,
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
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fafafa',
  },
  timeIcon: {
    marginRight: 8,
    fontSize: 16,
  },
  timePickerText: {
    fontSize: 16,
    color: '#333',
  },
  locationContainer: {
    marginBottom: 16,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  getLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  getLocationIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  getLocationText: {
    fontSize: 12,
    color: '#0066cc',
    marginLeft: 4,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  deliverySwitch: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryStatus: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activeDelivery: {
    backgroundColor: '#e8f5e9',
  },
  inactiveDelivery: {
    backgroundColor: '#f8f9fa',
  },
  deliveryStatusText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  actionButtons: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  changePasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#0066cc',
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  buttonIcon: {
    marginRight: 8,
    fontSize: 18,
    color: '#fff',
  },
  changePasswordText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ProfileScreen;