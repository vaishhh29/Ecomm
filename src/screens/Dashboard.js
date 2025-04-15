// screens/Dashboard.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  Animated,
  TextInput,
  Modal,
  Platform,
  Linking
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Header from '../components/Header';

// Animated Button Component for blinking effect
const AnimatedButton = ({ style, textStyle, onPress, children }) => {
  const [fadeAnim] = useState(new Animated.Value(1));
  
  useEffect(() => {
    // Create a blinking animation sequence
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.5,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, []);

  return (
    <TouchableOpacity onPress={onPress}>
      <Animated.View style={[style, { opacity: fadeAnim }]}>
        <Text style={textStyle}>{children}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

// Order Card Component
const OrderCard = ({ order, navigation }) => {
  // Function to handle opening Google Maps
  const openGoogleMaps = () => {
    const address = encodeURIComponent(order.address);
    const url = Platform.select({
      ios: `maps://app?q=${address}`,
      android: `geo:0,0?q=${address}`
    });
    
    // Try to open native maps app first
    Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          // Fallback to Google Maps web
          return Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${address}`);
        }
      })
      .catch(err => console.error('An error occurred', err));
  };

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderName}>{order.customerName}</Text>
          <Text style={styles.orderTime}>
            {order.date} • {order.time}
          </Text>
        </View>
        <View style={styles.orderAmount}>
          <Text style={styles.orderTotal}>₹{order.total}</Text>
          <View style={[
            styles.paymentStatus, 
            { backgroundColor: order.isPaid ? '#e6f7ed' : '#ffe6e6' }
          ]}>
            <Text style={[
              styles.paymentStatusText, 
              { color: order.isPaid ? '#2e8b57' : '#d9534f' }
            ]}>
              {order.isPaid ? 'Paid' : 'Unpaid'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <Text style={styles.orderItems}>
          {order.items.map((item, index) => (
            `${item.quantity}x ${item.name}${index < order.items.length - 1 ? ', ' : ''}`
          ))}
        </Text>
      </View>

      {/* Address Section */}
      <View style={styles.addressSection}>
        <Text style={styles.addressLabel}>Delivery Address:</Text>
        <Text style={styles.addressText}>{order.address}</Text>
        <TouchableOpacity 
          style={styles.directionsButton}
          onPress={openGoogleMaps}
        >
          <Text style={styles.emojiIcon}>🗺️</Text>
          <Text style={styles.directionsButtonText}>Open in Google Maps</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.orderFooter}>
        <View style={styles.actionButtons}>
          {/* Animated Take Delivery Button */}
          <AnimatedButton 
            style={[styles.actionButton, styles.deliveryButton]}
            textStyle={styles.actionButtonText}
            onPress={() => console.log('Take Delivery clicked for order:', order.id)}
          >
            Take Delivery
          </AnimatedButton>

          {/* Animated Take On Store Button */}
          <AnimatedButton 
            style={[styles.actionButton, styles.storeButton]}
            textStyle={styles.actionButtonText}
            onPress={() => console.log('Take On Store clicked for order:', order.id)}
          >
            Take On Store
          </AnimatedButton>

          <TouchableOpacity 
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => console.log('Cancel clicked for order:', order.id)}
          >
            <Text style={[styles.actionButtonText, styles.cancelButtonText]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Add Order Form Component
const AddOrderForm = ({ visible, onClose, onSave }) => {
  // Form state
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [total, setTotal] = useState('0.00');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  // Items state
  const [items, setItems] = useState([
    { id: 1, name: '', quantity: '', price: '' }
  ]);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      setCustomerName('');
      setAddress('');
      setPhoneNumber('');
      setIsPaid(false);
      setTotal('0.00');
      setDate(new Date());
      setTime(new Date());
      setItems([{ id: 1, name: '', quantity: '', price: '' }]);
    }
  }, [visible]);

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
      address,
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
              <Text style={styles.label}>Delivery Address *</Text>
              <TextInput 
                style={[styles.input, styles.textArea]}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter delivery address"
                multiline={true}
                numberOfLines={3}
              />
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

// Main Dashboard Component
const Dashboard = ({ navigation }) => {
  const [isShopOpen, setIsShopOpen] = useState(true);
  const [isDoorDelivery, setIsDoorDelivery] = useState(true);
  const [isOnSiteDelivery, setIsOnSiteDelivery] = useState(true);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [orders, setOrders] = useState([
    {
      id: '1',
      customerName: 'John Doe',
      phoneNumber: '9876543210',
      date: '14 Apr 2025',
      time: '10:30 AM',
      items: [
        { name: 'Milk 1L', quantity: 2, price: 60 },
        { name: 'Bread', quantity: 1, price: 40 },
        { name: 'Eggs', quantity: 12, price: 10 }
      ],
      total: 250,
      isPaid: true,
      address: '123 Main St, Bangalore, Karnataka',
    },
    {
      id: '2',
      customerName: 'Jane Smith',
      phoneNumber: '8765432109',
      date: '14 Apr 2025',
      time: '11:15 AM',
      items: [
        { name: 'Rice 5kg', quantity: 1, price: 350 },
        { name: 'Cooking Oil 1L', quantity: 2, price: 100 }
      ],
      total: 550,
      isPaid: false,
      address: '456 Second Ave, Mumbai, Maharashtra',
    },
    {
      id: '3',
      customerName: 'Mike Johnson',
      phoneNumber: '7654321098',
      date: '14 Apr 2025',
      time: '12:45 PM',
      items: [
        { name: 'Chocolate Bar', quantity: 5, price: 30 },
        { name: 'Chips', quantity: 2, price: 40 },
        { name: 'Soda 2L', quantity: 1, price: 70 }
      ],
      total: 320,
      isPaid: true,
      address: '789 Park Road, New Delhi, Delhi',
    }
  ]);

  // Add new order handler
  const handleAddOrder = (newOrder) => {
    setOrders([newOrder, ...orders]);
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Dashboard" 
        onMenuPress={() => navigation.openDrawer()} 
      />
      
      <ScrollView style={styles.content}>
        <View style={styles.toggleContainer}>
          <View style={styles.toggleItem}>
            <Text style={styles.toggleLabel}>Shop</Text>
            <Switch
              value={isShopOpen}
              onValueChange={setIsShopOpen}
              trackColor={{ false: '#ccc', true: '#a3e4a3' }}
              thumbColor={isShopOpen ? '#2e8b57' : '#f4f3f4'}
            />
            <Text style={styles.toggleStatus}>{isShopOpen ? 'Open' : 'Closed'}</Text>
          </View>
          
          <View style={styles.toggleItem}>
            <Text style={styles.toggleLabel}>Door Delivery</Text>
            <Switch
              value={isDoorDelivery}
              onValueChange={setIsDoorDelivery}
              trackColor={{ false: '#ccc', true: '#a3e4a3' }}
              thumbColor={isDoorDelivery ? '#2e8b57' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.toggleItem}>
            <Text style={styles.toggleLabel}>On Shop Delivery</Text>
            <Switch
              value={isOnSiteDelivery}
              onValueChange={setIsOnSiteDelivery}
              trackColor={{ false: '#ccc', true: '#a3e4a3' }}
              thumbColor={isOnSiteDelivery ? '#2e8b57' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.headerActions}>
          <Text style={styles.sectionTitle}>Today's Orders</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowAddOrderModal(true)}
          >
            <Text style={styles.addButtonText}>+ Add Order</Text>
          </TouchableOpacity>
        </View>
        
        {orders.map(order => (
          <OrderCard key={order.id} order={order} navigation={navigation} />
        ))}
      </ScrollView>

      {/* Add Order Modal Form */}
      <AddOrderForm 
        visible={showAddOrderModal}
        onClose={() => setShowAddOrderModal(false)}
        onSave={handleAddOrder}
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
  toggleContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingVertical: 5,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  toggleStatus: {
    marginLeft: 10,
    fontSize: 14,
    color: '#666',
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#2e8b57',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  orderAmount: {
    alignItems: 'flex-end',
  },
  orderTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  paymentStatus: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  paymentStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  orderDetails: {
    marginBottom: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  orderItems: {
    fontSize: 14,
    color: '#444',
  },
  addressSection: {
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 5,
  },
  addressText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  directionsButtonText: {
    color: '#2e8b57',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 5,
  },
  emojiIcon: {
    fontSize: 16,
  },
  orderFooter: {
    flexDirection: 'column',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 5,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  deliveryButton: {
    backgroundColor: '#e6f7ed',
  },
  storeButton: {
    backgroundColor: '#e6f7ed',
  },
  cancelButton: {
    backgroundColor: '#ffe6e6',
  },
  actionButtonText: {
    color: '#2e8b57',
    fontWeight: '500',
    fontSize: 12,
  },
  cancelButtonText: {
    color: '#d9534f',
  },
  
  // Modal and form styles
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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

export default Dashboard;