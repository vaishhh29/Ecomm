import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  ActivityIndicator 
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import Header from '../components/Header';

// Order Card component with geocoordinates
const OrderCard = ({ order }) => {
  const statusColor = order.status === 'completed' ? '#4CAF50' : 
                      order.status === 'cancelled' ? '#F44336' : '#FFC107';
  const statusText = order.status.charAt(0).toUpperCase() + order.status.slice(1);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Fetch address from latitude and longitude
  useEffect(() => {
    const getAddressFromCoordinates = async () => {
      try {
        setLoading(true);
        // Add a delay to prevent API rate limiting
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${order.latitude}&lon=${order.longitude}&zoom=18&addressdetails=1`,
          {
            headers: {
              'User-Agent': 'YourAppName/1.0 (your@email.com)', // Nominatim requires a user agent
              'Accept-Language': 'en' // Request English language results
            }
          }
        );
        
        const data = await response.json();
        
        // Nominatim returns address in 'display_name' property
        if (data && data.display_name) {
          setAddress(data.display_name);
        } else {
          setAddress('Address not available');
        }
      } catch (error) {
        console.error('Error fetching address:', error);
        setAddress('Failed to load address');
      } finally {
        setLoading(false);
      }
    };

    getAddressFromCoordinates();
  }, [order.latitude, order.longitude]);
  
  return (
    <View style={[styles.orderCard, { borderLeftColor: statusColor, borderLeftWidth: 4 }]}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderName}>{order.customerName}</Text>
        <Text style={{color: statusColor, fontSize: 14, fontWeight: '600'}}>{statusText}</Text>
      </View>
      
      <View style={styles.orderDetails}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderTime}>{order.time}</Text>
          <Text style={styles.orderItems}>Items: {order.itemCount}</Text>
          <Text style={styles.orderProducts}>{order.products}</Text>
        </View>
        
        <View style={styles.orderPriceContainer}>
          <Text style={styles.orderPrice}>₹{order.totalPrice}</Text>
          <View style={[styles.paymentStatus, 
            {backgroundColor: order.isPaid ? '#E0F2F1' : '#FFEBEE'}]}>
            <Text style={{
              color: order.isPaid ? '#00897B' : '#D32F2F',
              fontWeight: '600',
              fontSize: 12
            }}>
              {order.isPaid ? 'PAID' : 'UNPAID'}
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.addressContainer}>
        <Text style={styles.addressLabel}>Delivery Address:</Text>
        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color="#2196F3" />
            <Text style={styles.loadingText}>Fetching address...</Text>
          </View>
        ) : (
          <Text style={styles.addressText}>{address}</Text>
        )}
        <Text style={styles.coordinatesText}>
          Coordinates: {order.latitude.toFixed(6)}, {order.longitude.toFixed(6)}
        </Text>
      </View>
    </View>
  );
};

// Main History Screen component
const History = ({ navigation }) => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  const [selectedDate, setSelectedDate] = useState(today);
  
  // Sample order data with latitude and longitude instead of address
  const generateOrders = () => {
    const baseOrders = [
      {
        id: '1',
        customerName: 'Rahul Kumar',
        date: '2025-04-13', // Past date
        time: '10:30 AM',
        products: 'Onion 1kg, Potato 2kg, Milk 500ml',
        itemCount: 3,
        totalPrice: 250,
        isPaid: true,
        status: 'completed', // Past order is completed
        latitude: 28.5604,
        longitude: 77.2748 // Green Park, New Delhi coordinates
      },
      {
        id: '2',
        customerName: 'Priya Singh',
        date: today, // Current date - can be pending
        time: '11:45 AM',
        products: 'Bread, Eggs, Butter',
        itemCount: 3,
        totalPrice: 180,
        isPaid: false,
        status: 'pending', // Current date can have pending orders
        latitude: 28.7164,
        longitude: 77.1143 // Rohini, Delhi coordinates
      },
      {
        id: '3',
        customerName: 'Amit Sharma',
        date: '2025-04-12', // Past date
        time: '1:15 PM',
        products: 'Rice 5kg, Dal 1kg',
        itemCount: 2,
        totalPrice: 450,
        isPaid: true,
        status: 'cancelled', // Past order is cancelled
        latitude: 28.5851,
        longitude: 77.0464 // Dwarka, New Delhi coordinates
      },
      {
        id: '4',
        customerName: 'Neha Gupta',
        date: today, // Current date
        time: '3:30 PM',
        products: 'Apples 1kg, Oranges 1kg, Bananas 1kg',
        itemCount: 3,
        totalPrice: 320,
        isPaid: true,
        status: 'completed', // Current date completed order
        latitude: 28.5543,
        longitude: 77.3965 // Noida Sector 93 coordinates
      },
      {
        id: '5',
        customerName: 'Vikram Malhotra',
        date: today, // Current date
        time: '4:15 PM',
        products: 'Tomatoes 2kg, Cucumber 1kg, Spinach 500g',
        itemCount: 3,
        totalPrice: 190,
        isPaid: false,
        status: 'pending', // Current date pending order
        latitude: 28.5312,
        longitude: 77.1571 // Vasant Kunj coordinates
      },
      {
        id: '6',
        customerName: 'Ananya Patel',
        date: '2025-04-11', // Past date
        time: '2:00 PM',
        products: 'Chicken 1kg, Yogurt 500g, Lemon 250g',
        itemCount: 3,
        totalPrice: 420,
        isPaid: true,
        status: 'completed', // Past order is completed
        latitude: 11.4475044,
        longitude: 77.4547062, // Tamil Nadu coordinates
      }
    ];
    
    // Make sure past orders are only completed or cancelled
    return baseOrders.map(order => {
      const orderDate = new Date(order.date);
      const currentDate = new Date(today);
      
      // If order date is in the past and status is pending, change to completed
      if (orderDate < currentDate && order.status === 'pending') {
        return {...order, status: 'completed'};
      }
      return order;
    });
  };
  
  const orders = generateOrders();
  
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
    
    // Group orders by date and status
    const ordersByDate = {};
    orders.forEach(order => {
      if (!ordersByDate[order.date]) {
        ordersByDate[order.date] = [];
      }
      ordersByDate[order.date].push(order.status);
    });
    
    // Set dots for each date based on order statuses
    Object.keys(ordersByDate).forEach(date => {
      const statuses = ordersByDate[date];
      const hasCompleted = statuses.includes('completed');
      const hasPending = statuses.includes('pending');
      const hasCancelled = statuses.includes('cancelled');
      
      // Date with dots to show order status
      markedDates[date] = {
        dots: [
          ...(hasCompleted ? [{ key: 'completed', color: '#4CAF50' }] : []),
          ...(hasPending ? [{ key: 'pending', color: '#FFC107' }] : []),
          ...(hasCancelled ? [{ key: 'cancelled', color: '#F44336' }] : [])
        ],
        marked: true
      };
    });
    
    // Highlight selected date
    if (selectedDate) {
      markedDates[selectedDate] = {
        ...markedDates[selectedDate],
        selected: true,
        selectedColor: '#2196F3',
      };
    }
    
    return markedDates;
  };

  // Add a utility function to add a delay
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Set today's date as default selection on component mount
  useEffect(() => {
    setSelectedDate(today);
  }, []);

  return (
    <View style={styles.container}>
      <Header 
        title="Order History" 
        onMenuPress={() => navigation.openDrawer()}
      />
      
      <ScrollView style={styles.content}>
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={getMarkedDates()}
            markingType={'multi-dot'}
            current={today}
            theme={{
              todayTextColor: '#2196F3',
              selectedDayBackgroundColor: '#2196F3',
              selectedDayTextColor: '#ffffff',
              arrowColor: '#2196F3',
              calendarBackground: '#FFFFFF',
              textSectionTitleColor: '#424242',
              dayTextColor: '#424242',
              monthTextColor: '#424242',
            }}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <View style={styles.dateHeader}>
            <Text style={styles.orderCount}>{filteredOrders.length} Orders</Text>
          </View>
          
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, {backgroundColor: '#4CAF50'}]} />
              <Text style={styles.legendText}>Completed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, {backgroundColor: '#FFC107'}]} />
              <Text style={styles.legendText}>Pending</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, {backgroundColor: '#F44336'}]} />
              <Text style={styles.legendText}>Cancelled</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.ordersContainer}>
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order, index) => (
              // Add a key to each OrderCard and stagger API calls to prevent rate limiting
              <OrderCard key={order.id} order={{...order, fetchDelay: index * 300}} />
            ))
          ) : (
            <View style={styles.noOrdersContainer}>
              <Text style={styles.noOrdersText}>No orders found for this date</Text>
            </View>
          )}
        </View>
      </ScrollView>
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
  },
  calendarContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    overflow: 'hidden',
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderCount: {
    fontSize: 16,
    color: '#424242',
    fontWeight: '500',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 4,
  },
  legendText: {
    fontSize: 12,
    color: '#757575',
  },
  ordersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  orderInfo: {
    flex: 2,
  },
  orderTime: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
  },
  orderItems: {
    fontSize: 14,
    fontWeight: '500',
    color: '#424242',
    marginBottom: 4,
  },
  orderProducts: {
    fontSize: 13,
    color: '#757575',
    lineHeight: 18,
  },
  orderPriceContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  orderPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  paymentStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  addressContainer: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 12,
    marginTop: 4,
  },
  addressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#616161',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    color: '#757575',
    lineHeight: 18,
    marginBottom: 4,
  },
  coordinatesText: {
    fontSize: 11,
    color: '#9E9E9E',
    fontStyle: 'italic',
  },
  loaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  loadingText: {
    fontSize: 13,
    color: '#757575',
    marginLeft: 8,
  },
  noOrdersContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noOrdersText: {
    fontSize: 16,
    color: '#9E9E9E',
    textAlign: 'center',
  }
});

export default History;