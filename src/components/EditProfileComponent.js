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
  Modal
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';

const API_URL = 'https://api.capture360.ai/ecomapp/profiles/';

const EditProfileComponent = ({ visible, onClose, initialData, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialData || {});
  const [errors, setErrors] = useState({});
  const [showOpeningPicker, setShowOpeningPicker] = useState(false);
  const [showClosingPicker, setShowClosingPicker] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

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
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      
      setFormData({
        ...formData,
        [timeType]: timeString
      });
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      
      // Prepare data for API
      const dataToUpdate = {
        shop_name: formData.shopName,
        phone_number: formData.mobile,
        email: formData.email,
        latitude: parseFloat(formData.latitude) || null,
        longitude: parseFloat(formData.longitude) || null,
        opening_time: `${formData.openingTime}:00`,
        closing_time: `${formData.closingTime}:00`,
        delivers_orders: formData.deliverOrder,
        category: parseInt(formData.category) || null,
      };

      const response = await axios.put(API_URL, dataToUpdate);
      
      if (response.status === 200) {
        Alert.alert('Success', 'Profile updated successfully');
        // Call the parent callback with updated data
        onSave(formData);
        onClose();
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
                <TextInput
                  style={styles.input}
                  value={formData.category}
                  onChangeText={(text) => handleChange('category', text)}
                  placeholder="Enter category"
                  keyboardType="numeric"
                />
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
});

export default EditProfileComponent;