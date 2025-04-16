// components/AddOrderForm.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  Modal, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  Platform,
  ActivityIndicator
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

// Function to reverse geocode coordinates to get address
const fetchLocationFromCoords = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    );
    const data = await response.json();
    return data.display_name || "Unknown location";
  } catch (error) {
    console.error("Error fetching location:", error);
    return "Location unavailable";
  }
};

const AddOrderForm = ({ visible, onClose, onSave }) => {
  // Form state
  const [customerName, setCustomerName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [total, setTotal] = useState('0.00');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [locationName, setLocationName] = useState('');
  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  
  // Items state
  const [items, setItems] = useState([
    { id: 1, name: '', quantity: '', price: '' }
  ]);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      setCustomerName('');
      setLatitude('');
      setLongitude('');
      setLocationName('');
      setPhoneNumber('');
      setIsPaid(false);
      setTotal('0.00');
      setDate(new Date());
      setTime(new Date());
      setItems([{ id: 1, name: '', quantity: '', price: '' }]);
    }
  }, [visible]);

  // Fetch location name when coordinates change
  useEffect(() => {
    const getLocationName = async () => {
      if (latitude && longitude) {
        try {
          setIsCheckingLocation(true);
          const lat = parseFloat(latitude);
          const lon = parseFloat(longitude);
          if (!isNaN(lat) && !isNaN(lon)) {
            const name = await fetchLocationFromCoords(lat, lon);
            setLocationName(name);
          } else {
            setLocationName('Invalid coordinates');
          }
        } catch (error) {
          setLocationName('Error fetching location');
        } finally {
          setIsCheckingLocation(false);
        }
      } else {
        setLocationName('');
      }
    };
    
    getLocationName();
  }, [latitude, longitude]);

  // Add new item row
  const addItem = () => {
    const newItem = {
      id: items.length + 1,
      name: '',
      quantity: '',
      price: ''
    };
    setItems([...items, newItem]);
  };

  // Remove item row
  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
      calculateTotal(items.filter(item => item.id !== id));
    }
  };

  // Update item values
  const updateItem = (id, field, value) => {
    const updatedItems = items.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setItems(updatedItems);
    
    // Recalculate total when price or quantity changes
    if (field === 'price' || field === 'quantity') {
      calculateTotal(updatedItems);
    }
  };
  
  // Calculate order total
  const calculateTotal = (currentItems) => {
    const sum = currentItems.reduce((acc, item) => {
      const itemTotal = parseFloat(item.price || 0) * parseFloat(item.quantity || 0);
      return acc + itemTotal;
    }, 0);
    setTotal(sum.toFixed(2));
  };

  // Date and time picker handlers
  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };

  const onTimeChange = (event, selectedTime) => {
    const currentTime = selectedTime || time;
    setShowTimePicker(Platform.OS === 'ios');
    setTime(currentTime);
  };

  // Handle form submission
  const saveOrder = () => {
    // Format date and time
    const formattedDate = date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    
    const formattedTime = time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    
    // Create order object
    const newOrder = {
      id: Date.now().toString(),
      customerName,
      phoneNumber,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      date: formattedDate,
      time: formattedTime,
      items: items.map(item => ({
        name: item.name,
        quantity: parseInt(item.quantity, 10),
        price: parseFloat(item.price)
      })),
      total: parseFloat(total),
      isPaid
    };
    
    // Call the onSave function passed from parent
    onSave(newOrder);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Add New Order</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Customer Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Customer Name *</Text>
              <TextInput 
                style={styles.input}
                value={customerName}
                onChangeText={setCustomerName}
                placeholder="Enter customer name"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number *</Text>
              <TextInput 
                style={styles.input}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="Enter phone number"
                keyboardType="phone-pad"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Delivery Location Coordinates *</Text>
              <View style={styles.coordInputContainer}>
                <View style={styles.coordInput}>
                  <Text style={styles.coordLabel}>Latitude</Text>
                  <TextInput 
                    style={styles.input}
                    value={latitude}
                    onChangeText={setLatitude}
                    placeholder="e.g. 12.9716"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.coordInput}>
                  <Text style={styles.coordLabel}>Longitude</Text>
                  <TextInput 
                    style={styles.input}
                    value={longitude}
                    onChangeText={setLongitude}
                    placeholder="e.g. 77.5946"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              {/* Display fetched location name */}
              {isCheckingLocation ? (
                <View style={styles.locationStatusContainer}>
                  <ActivityIndicator size="small" color="#2e8b57" />
                  <Text style={styles.locationStatus}>Checking location...</Text>
                </View>
              ) : locationName ? (
                <View style={styles.locationStatusContainer}>
                  <Text style={styles.locationStatus}>
                    Found: {locationName}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
          
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Order Details</Text>
            
            <View style={styles.dateTimeContainer}>
              <View style={styles.dateTimeGroup}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity 
                  style={styles.dateTimePicker}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text>{date.toLocaleDateString()}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                  />
                )}
              </View>
              
              <View style={styles.dateTimeGroup}>
                <Text style={styles.label}>Time</Text>
                <TouchableOpacity 
                  style={styles.dateTimePicker}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text>{time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
                </TouchableOpacity>
                {showTimePicker && (
                  <DateTimePicker
                    value={time}
                    mode="time"
                    display="default"
                    onChange={onTimeChange}
                  />
                )}
              </View>
            </View>
            
            <View style={styles.paymentSection}>
              <Text style={styles.label}>Payment Status</Text>
              <View style={styles.paymentToggle}>
                <Text>Unpaid</Text>
                <Switch
                  value={isPaid}
                  onValueChange={setIsPaid}
                  trackColor={{ false: '#ccc', true: '#a3e4a3' }}
                  thumbColor={isPaid ? '#2e8b57' : '#f4f3f4'}
                  style={styles.switch}
                />
                <Text>Paid</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.formSection}>
            <View style={styles.itemsHeader}>
              <Text style={styles.sectionTitle}>Order Items</Text>
              <TouchableOpacity style={styles.addItemButton} onPress={addItem}>
                <Text style={styles.addItemButtonText}>+ Add Item</Text>
              </TouchableOpacity>
            </View>
            
            {items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemInputGroup}>
                  <Text style={styles.label}>Item Name</Text>
                  <TextInput 
                    style={styles.itemInput}
                    value={item.name}
                    onChangeText={(value) => updateItem(item.id, 'name', value)}
                    placeholder="Item name"
                  />
                </View>
                
                <View style={styles.itemInputGroup}>
                  <Text style={styles.label}>Qty</Text>
                  <TextInput 
                    style={[styles.itemInput, styles.smallInput]}
                    value={item.quantity}
                    onChangeText={(value) => updateItem(item.id, 'quantity', value)}
                    placeholder="Qty"
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.itemInputGroup}>
                  <Text style={styles.label}>Price (₹)</Text>
                  <TextInput 
                    style={[styles.itemInput, styles.smallInput]}
                    value={item.price}
                    onChangeText={(value) => updateItem(item.id, 'price', value)}
                    placeholder="Price"
                    keyboardType="numeric"
                  />
                </View>
                
                {items.length > 1 && (
                  <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={() => removeItem(item.id)}
                  >
                    <Text style={styles.removeButtonText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total Amount:</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.saveButton} onPress={saveOrder}>
            <Text style={styles.saveButtonText}>Save Order</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    backgroundColor: '#2e8b57',
    paddingTop: 40,
    paddingBottom: 15,
    paddingHorizontal: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    padding: 15,
  },
  formSection: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  coordInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coordInput: {
    flex: 1,
    marginRight: 5,
  },
  coordLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 3,
  },
  locationStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  locationStatus: {
    fontSize: 12,
    color: '#666',
    marginLeft: 5,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateTimeGroup: {
    flex: 1,
    marginRight: 10,
  },
  dateTimePicker: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
  },
  paymentSection: {
    marginTop: 15,
  },
  paymentToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  switch: {
    marginHorizontal: 10,
  },
  itemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  addItemButton: {
    backgroundColor: '#2e8b57',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  addItemButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemInputGroup: {
    flex: 1,
    marginRight: 5,
  },
  itemInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
  },
  smallInput: {
    maxWidth: 80,
  },
  removeButton: {
    width: 24,
    height: 24,
    backgroundColor: '#f8d7da',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
    marginBottom: 5,
  },
  removeButtonText: {
    color: '#d9534f',
    fontSize: 12,
    fontWeight: 'bold',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginRight: 10,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e8b57',
  },
  saveButton: {
    backgroundColor: '#2e8b57',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 30,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddOrderForm;