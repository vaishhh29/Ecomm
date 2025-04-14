import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ScrollView
} from 'react-native';
import { Calendar } from 'react-native-calendars';

// Header component with hamburger menu using emoji instead of icon
const Header = ({ title, onMenuPress }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
        <Text style={styles.emoji}>☰</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.profileContainer}>
        <TouchableOpacity style={styles.profileButton}>
          <Text style={styles.emoji}>👤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Order Card component
const OrderCard = ({ order }) => {
  const statusColor = order.status === 'completed' ? '#4CAF50' : '#F44336';
  
  return (
    <View style={[styles.orderCard, { borderLeftColor: statusColor, borderLeftWidth: 4 }]}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderName}>{order.customerName}</Text>
        <Text style={styles.orderTime}>{order.time}</Text>
      </View>
      
      <View style={styles.orderDetails}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderItems}>Items: {order.itemCount}</Text>
          <Text style={styles.orderProducts}>{order.products}</Text>
        </View>
        
        <View style={styles.orderPriceContainer}>
          <Text style={styles.orderPrice}>₹{order.totalPrice}</Text>
          <View style={[styles.paymentStatus, 
            {backgroundColor: order.isPaid ? '#E0F2F1' : '#FFEBEE'}]}>
            <Text style={{
              color: order.isPaid ? '#00897B' : '#D32F2F',
              fontWeight: '600'
            }}>
              {order.isPaid ? 'PAID' : 'UNPAID'}
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.orderActions}>
        <TouchableOpacity style={styles.addressButton}>
          <Text style={styles.emoji}>📍</Text>
          <Text style={styles.addressText}>Address</Text>
        </TouchableOpacity>
        
        {order.status !== 'completed' && order.status !== 'cancelled' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.deliveryButton}>
              <Text style={styles.buttonText}>Take Delivery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.onstoreButton}>
              <Text style={styles.buttonText}>Take Onstore</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

// Main History Screen component
const History = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Sample order data
  const orders = [
    {
      id: '1',
      customerName: 'Rahul Kumar',
      date: '2025-04-14',
      time: '10:30 AM',
      products: 'Onion 1kg, Potato 2kg, Milk 500ml',
      itemCount: 3,
      totalPrice: 250,
      isPaid: true,
      status: 'completed',
      address: '123 Main St, Green Park'
    },
    {
      id: '2',
      customerName: 'Priya Singh',
      date: '2025-04-14',
      time: '11:45 AM',
      products: 'Bread, Eggs, Butter',
      itemCount: 3,
      totalPrice: 180,
      isPaid: false,
      status: 'pending',
      address: '456 Park Avenue, Rohini'
    },
    {
      id: '3',
      customerName: 'Amit Sharma',
      date: '2025-04-14',
      time: '1:15 PM',
      products: 'Rice 5kg, Dal 1kg',
      itemCount: 2,
      totalPrice: 450,
      isPaid: true,
      status: 'cancelled',
      address: '789 Green Road, Dwarka'
    },
    {
      id: '4',
      customerName: 'Neha Gupta',
      date: '2025-04-14',
      time: '3:30 PM',
      products: 'Apples 1kg, Oranges 1kg, Bananas 1kg',
      itemCount: 3,
      totalPrice: 320,
      isPaid: true,
      status: 'completed',
      address: '222 Lake View, Noida'
    }
  ];
  
  // Filter orders by selected date
  const filteredOrders = selectedDate 
    ? orders.filter(order => order.date === selectedDate)
    : orders;
  
  // Handle date selection from calendar
  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
  };
  
  // Mark dates with orders
  const getMarkedDates = () => {
    const markedDates = {};
    orders.forEach(order => {
      markedDates[order.date] = {marked: true, dotColor: '#FFC300'};
    });
    
    if (selectedDate) {
      markedDates[selectedDate] = {
        ...markedDates[selectedDate],
        selected: true,
        selectedColor: '#FFC300',
      };
    }
    
    return markedDates;
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Order History" 
        onMenuPress={() => setIsMenuOpen(!isMenuOpen)}
      />
      
      <ScrollView style={styles.content}>
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={getMarkedDates()}
            theme={{
              todayTextColor: '#FFC300',
              selectedDayBackgroundColor: '#FFC300',
              selectedDayTextColor: '#ffffff',
              arrowColor: '#FFC300',
            }}
          />
        </View>
        
        {selectedDate && (
          <View style={styles.dateHeader}>
            <Text style={styles.dateText}>
              Orders for {new Date(selectedDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
            <Text style={styles.orderCount}>{filteredOrders.length} Orders</Text>
          </View>
        )}
        
        <View style={styles.ordersContainer}>
          {filteredOrders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </View>
      </ScrollView>
      
      {/* Sidebar Menu - will show conditionally */}
      {isMenuOpen && (
        <View style={styles.sidebar}>
          <View style={styles.profileSection}>
            <View style={styles.profileImage}>
              <Text style={styles.profileInitial}>A</Text>
            </View>
            <Text style={styles.profileName}>Admin User</Text>
            <Text style={styles.profileEmail}>admin@blinkitclone.com</Text>
          </View>
          
          <View style={styles.menuItems}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('Dashboard');
                setIsMenuOpen(false);
              }}
            >
              <Text style={styles.emoji}>📊</Text>
              <Text style={styles.menuText}>Dashboard</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.emoji}>🏷️</Text>
              <Text style={styles.menuText}>Add Categories</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.emoji}>➕</Text>
              <Text style={styles.menuText}>Add Product</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.emoji}>📦</Text>
              <Text style={styles.menuText}>Add Stock</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.menuItem, styles.activeMenuItem]}
              onPress={() => {
                setIsMenuOpen(false);
              }}
            >
              <Text style={[styles.emoji, styles.activeEmoji]}>🕒</Text>
              <Text style={[styles.menuText, styles.activeMenuText]}>History</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.menuItem, styles.logoutItem]}>
              <Text style={[styles.emoji, styles.logoutEmoji]}>🚪</Text>
              <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Overlay to close sidebar when clicked outside */}
      {isMenuOpen && (
        <TouchableOpacity 
          style={styles.overlay}
          activeOpacity={0.5}
          onPress={() => setIsMenuOpen(false)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    zIndex: 1,
  },
  menuButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 16,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  calendarContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  orderCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  ordersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  orderName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  orderTime: {
    fontSize: 14,
    color: '#666',
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  orderInfo: {
    flex: 2,
  },
  orderItems: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  orderProducts: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  orderPriceContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  orderPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  paymentStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  orderActions: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  addressText: {
    marginLeft: 4,
    color: '#333',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  deliveryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  onstoreButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  cancelButton: {
    borderColor: '#F44336',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 12,
  },
  cancelText: {
    color: '#F44336',
    fontWeight: '500',
    fontSize: 12,
  },
  // Sidebar styles
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '70%',
    backgroundColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    zIndex: 10,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 5,
  },
  profileSection: {
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFC300',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
  },
  menuItems: {
    flex: 1,
    paddingTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  activeMenuItem: {
    backgroundColor: '#FFF9E6',
  },
  emoji: {
    fontSize: 20,
    width: 24,
    textAlign: 'center',
  },
  activeEmoji: {
    color: '#FFC300',
  },
  logoutEmoji: {
    color: '#F44336',
  },
  menuText: {
    marginLeft: 32,
    fontSize: 16,
    color: '#333',
  },
  activeMenuText: {
    fontWeight: '600',
    color: '#FFC300',
  },
  logoutItem: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 'auto',
  },
  logoutText: {
    color: '#F44336',
  },
});

export default History;