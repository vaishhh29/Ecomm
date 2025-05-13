// components/AddVariationModal.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

// API URL constant
const API_URL = 'https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app//ecomapp';

const AddVariationModal = ({ 
  visible, 
  onClose, 
  productId, 
  productName, 
  existingVariation = null,
  onSuccess 
}) => {
  // Initial state based on whether we're editing or creating
  const initialState = {
    variation_type: existingVariation?.variation_type || 'weight',
    value: existingVariation?.value || '',
    price: existingVariation?.price?.toString() || '',
    offer_price: existingVariation?.offer_price?.toString() || '',
    stock: existingVariation?.stock?.toString() || '0',
    product: productId || '',
    product_name: productName || '',
  };

  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Reset form when modal opens/closes or when existingVariation changes
  useEffect(() => {
    if (visible) {
      setFormData(existingVariation ? {
        variation_type: existingVariation.variation_type || 'weight',
        value: existingVariation.value || '',
        price: existingVariation.price?.toString() || '',
        offer_price: existingVariation.offer_price?.toString() || '',
        stock: existingVariation.stock?.toString() || '0',
        product: productId || '',
        product_name: productName || '',
      } : initialState);
      setErrors({});
    }
  }, [visible, existingVariation, productId, productName]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.value.trim()) {
      newErrors.value = 'Value is required';
    }
    
    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) < 0) {
      newErrors.price = 'Price must be a valid number';
    }
    
    if (!formData.offer_price.trim()) {
      newErrors.offer_price = 'Offer price is required';
    } else if (isNaN(parseFloat(formData.offer_price)) || parseFloat(formData.offer_price) < 0) {
      newErrors.offer_price = 'Offer price must be a valid number';
    }
    
    if (!formData.stock.trim()) {
      newErrors.stock = 'Stock is required';
    } else if (isNaN(parseInt(formData.stock)) || parseInt(formData.stock) < 0) {
      newErrors.stock = 'Stock must be a valid number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user modifies it
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      // Format data for API
      const apiData = {
        ...formData,
        price: parseFloat(formData.price),
        offer_price: parseFloat(formData.offer_price),
        stock: parseInt(formData.stock),
        product: productId
      };
      
      let response;
      
      if (existingVariation) {
        // Update existing variation
        response = await fetch(`${API_URL}/variations/${existingVariation.id}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(apiData)
        });
      } else {
        // Create new variation
        response = await fetch(`${API_URL}/products/${productId}/variations/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(apiData)
        });
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Something went wrong');
      }
      
      const result = await response.json();
      
      // Show success message
      Alert.alert(
        existingVariation ? "Variation Updated" : "Variation Added",
        existingVariation 
          ? `The variation has been updated successfully.` 
          : `New variation "${formData.value}" has been added to product.`,
        [{ text: "OK" }]
      );
      
      // Call success callback to refresh parent component
      if (onSuccess) {
        onSuccess(result);
      }
      
      // Close modal
      onClose();
      
    } catch (error) {
      console.error('Error saving variation:', error);
      Alert.alert(
        "Error",
        error.message || "Failed to save variation. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const variationTypes = [
    { label: 'Weight', value: 'weight' },
    { label: 'Size', value: 'size' },
    { label: 'Color', value: 'color' },
    { label: 'Material', value: 'material' },
    { label: 'Style', value: 'style' },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {existingVariation ? 'Edit Variation' : 'Add New Variation'}
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.formContainer}>
            <View style={styles.productNameContainer}>
              <Text style={styles.productNameLabel}>Product</Text>
              <Text style={styles.productNameValue}>{formData.product_name}</Text>
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Variation Type</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.variation_type}
                  style={styles.picker}
                  onValueChange={(value) => handleChange('variation_type', value)}
                  enabled={!existingVariation} // Disable if editing existing variation
                >
                  {variationTypes.map(type => (
                    <Picker.Item 
                      key={type.value} 
                      label={type.label} 
                      value={type.value} 
                    />
                  ))}
                </Picker>
              </View>
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Value <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={[styles.input, errors.value && styles.inputError]}
                value={formData.value}
                onChangeText={(text) => handleChange('value', text)}
                placeholder="e.g. 1kg, Large, Red, etc."
                placeholderTextColor="#999"
              />
              {errors.value && <Text style={styles.errorText}>{errors.value}</Text>}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Regular Price (₹) <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={[styles.input, errors.price && styles.inputError]}
                value={formData.price}
                onChangeText={(text) => handleChange('price', text)}
                placeholder="Regular price"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
              {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Offer Price (₹) <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={[styles.input, errors.offer_price && styles.inputError]}
                value={formData.offer_price}
                onChangeText={(text) => handleChange('offer_price', text)}
                placeholder="Offer price"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
              {errors.offer_price && <Text style={styles.errorText}>{errors.offer_price}</Text>}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Stock <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={[styles.input, errors.stock && styles.inputError]}
                value={formData.stock}
                onChangeText={(text) => handleChange('stock', text)}
                placeholder="Available stock"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
              {errors.stock && <Text style={styles.errorText}>{errors.stock}</Text>}
            </View>
          </ScrollView>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {existingVariation ? 'Update' : 'Add'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#777',
  },
  formContainer: {
    padding: 15,
    maxHeight: 400,
  },
  productNameContainer: {
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
  },
  productNameLabel: {
    fontSize: 12,
    color: '#777',
    marginBottom: 4,
  },
  productNameValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginBottom: 6,
  },
  required: {
    color: '#d9534f',
  },
  input: {
    backgroundColor: '#f8f8f8',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#333',
  },
  inputError: {
    borderColor: '#d9534f',
  },
  errorText: {
    color: '#d9534f',
    fontSize: 12,
    marginTop: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    backgroundColor: '#f8f8f8',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#555',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2e8b57',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#fff',
  }
});

export default AddVariationModal;