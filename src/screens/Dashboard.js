// screens/Dashboard.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  Animated, 
  Platform, 
  Linking, 
  ActivityIndicator,
  Alert
} from 'react-native';
import Header from '../components/Header';
import AddOrderForm from '../components/AddOrderForm';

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

// Countdown Timer Component
const CountdownTimer = ({ seconds, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(seconds);
  
  useEffect(() => {
    if (timeLeft <= 0) {
      onComplete();
      return;
    }
    
    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [timeLeft, onComplete]);
  
  // Format seconds to MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  
  return (
    <View style={styles.countdownContainer}>
      <Text style={styles.countdownText}>
        Expires in: {formatTime(timeLeft)}
      </Text>
    </View>
  );
};

// Order Card Component
const OrderCard = ({ 
  order, 
  navigation, 
  onTakeDelivery, 
  onTakeOnStore, 
  onCancelOrder,
  onAcceptOrder,
  onExpire
}) => {
  const [locationName, setLocationName] = useState("Fetching location...");
  const [isLoading, setIsLoading] = useState(true);

  // Fetch location name when component mounts
  useEffect(() => {
    const getLocationName = async () => {
      if (order.latitude && order.longitude) {
        setIsLoading(true);
        const name = await fetchLocationFromCoords(order.latitude, order.longitude);
        setLocationName(name);
        setIsLoading(false);
      }
    };
    
    getLocationName();
  }, [order.latitude, order.longitude]);

  // Function to handle opening Maps app with coordinates
  const openMapsWithCoords = () => {
    const { latitude, longitude } = order;
    const label = encodeURIComponent(locationName);
    
    const url = Platform.select({
      ios: `maps:0,0?q=${latitude},${longitude}(${label})`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`
    });
    
    Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          // Fallback to Google Maps web
          return Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
        }
      })
      .catch(err => console.error('An error occurred', err));
  };

  // Determine if buttons should be disabled based on order status
  const isActionDisabled = order.status !== 'pending' || order.status === 'expired';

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

      {/* Countdown Timer for New Orders */}
      {order.status === 'new' && (
        <CountdownTimer 
          seconds={60} 
          onComplete={() => onExpire(order.id)}
        />
      )}

      <View style={styles.orderDetails}>
        <Text style={styles.orderItems}>
          {order.items.map((item, index) => (
            `${item.quantity}x ${item.name}${index < order.items.length - 1 ? ', ' : ''}`
          ))}
        </Text>
      </View>

      {/* Status Badge */}
      {order.status && (
        <View style={[
          styles.statusBadge,
          order.status === 'delivery' ? styles.deliveryStatusBadge :
          order.status === 'store' ? styles.storeStatusBadge :
          order.status === 'cancelled' ? styles.cancelledStatusBadge :
          order.status === 'completed' ? styles.completedStatusBadge :
          order.status === 'new' ? styles.newStatusBadge :
          styles.pendingStatusBadge
        ]}>
          <Text style={styles.statusText}>
            {order.status === 'delivery' ? '🚚 Out for Delivery' :
             order.status === 'store' ? '🏪 Ready for Pickup' :
             order.status === 'cancelled' ? '❌ Cancelled' :
             order.status === 'completed' ? '✅ Completed' :
             order.status === 'new' ? '🔔 New Order' :
             '⏳ Pending'}
          </Text>
        </View>
      )}

      {/* Address Section with Coordinates */}
      <View style={styles.addressSection}>
        <Text style={styles.addressLabel}>Delivery Location:</Text>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#2e8b57" />
            <Text style={styles.loadingText}>Fetching location...</Text>
          </View>
        ) : (
          <Text style={styles.addressText}>{locationName}</Text>
        )}
        <TouchableOpacity 
          style={styles.directionsButton}
          onPress={openMapsWithCoords}
        >
          <Text style={styles.emojiIcon}>🗺️</Text>
          <Text style={styles.directionsButtonText}>Open in Maps</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.orderFooter}>
        <View style={styles.actionButtons}>
          {/* Accept Button for New Orders */}
          {order.status === 'new' && (
            <AnimatedButton 
              style={[styles.actionButton, styles.acceptButton]}
              textStyle={styles.acceptButtonText}
              onPress={() => onAcceptOrder(order.id)}
            >
              Accept Order
            </AnimatedButton>
          )}
          
          {/* Action buttons for pending orders */}
          {order.status === 'pending' && (
            <>
              {/* Animated Take Delivery Button */}
              <AnimatedButton 
                style={[styles.actionButton, styles.deliveryButton]}
                textStyle={styles.actionButtonText}
                onPress={() => onTakeDelivery(order.id)}
              >
                Take Delivery
              </AnimatedButton>

              {/* Animated Take On Store Button */}
              <AnimatedButton 
                style={[styles.actionButton, styles.storeButton]}
                textStyle={styles.actionButtonText}
                onPress={() => onTakeOnStore(order.id)}
              >
                Take On Store
              </AnimatedButton>

              <TouchableOpacity 
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => onCancelOrder(order.id)}
              >
                <Text style={[styles.actionButtonText, styles.cancelButtonText]}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
          
          {order.status === 'delivery' && (
            <TouchableOpacity 
              style={[styles.actionButton, styles.completeButton]}
              onPress={() => onCancelOrder(order.id)}
            >
              <Text style={[styles.actionButtonText, { color: '#2e8b57' }]}>Mark Delivered</Text>
            </TouchableOpacity>
          )}
          
          {order.status === 'store' && (
            <TouchableOpacity 
              style={[styles.actionButton, styles.completeButton]}
              onPress={() => onCancelOrder(order.id)}
            >
              <Text style={[styles.actionButtonText, { color: '#2e8b57' }]}>Mark Completed</Text>
            </TouchableOpacity>
          )}
          
          {order.status === 'cancelled' && (
            <Text style={styles.cancelledText}>This order has been cancelled</Text>
          )}
        </View>
      </View>
    </View>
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
      latitude: 11.4475044,
      longitude: 77.4547062,
      status: 'new' // Changed to 'new' for demonstration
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
      latitude: 11.4475044,
      longitude: 77.4547062,
      status: 'new' // Changed to 'new' for demonstration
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
      latitude: 11.4475044,
      longitude: 77.4547062,
      status: 'new' // Changed to 'new' for demonstration
    }
  ]);

  // Add new order handler
  const handleAddOrder = (newOrder) => {
    // Add status field to new order
    const orderWithStatus = {
      ...newOrder,
      status: 'new' // Set status to 'new' initially
    };
    setOrders([orderWithStatus, ...orders]);
    setShowAddOrderModal(false);
  };

  // Accept Order handler
  const handleAcceptOrder = (orderId) => {
    Alert.alert(
      "Accept Order",
      "Are you sure you want to accept this order?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Yes, Accept",
          onPress: () => {
            setOrders(orders.map(order => 
              order.id === orderId 
                ? { ...order, status: 'pending' } 
                : order
            ));
            Alert.alert("Success", "Order has been accepted!");
          }
        }
      ]
    );
  };

  // Order expiration handler (after countdown)
  const handleOrderExpire = (orderId) => {
    setOrders(orders.filter(order => order.id !== orderId));
    // Optional: You could also change the status to 'expired' instead of removing it
    // setOrders(orders.map(order => 
    //   order.id === orderId 
    //     ? { ...order, status: 'expired' } 
    //     : order
    // ));
  };

  // Take Delivery handler
  const handleTakeDelivery = (orderId) => {
    Alert.alert(
      "Confirm Delivery",
      "Are you sure you want to take this order for delivery?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Yes, Take Delivery",
          onPress: () => {
            setOrders(orders.map(order => 
              order.id === orderId 
                ? { ...order, status: 'delivery' } 
                : order
            ));
            // Here you could potentially send notification to customer
            Alert.alert("Success", "Order has been assigned for delivery!");
          }
        }
      ]
    );
  };

  // Take On Store handler
  const handleTakeOnStore = (orderId) => {
    Alert.alert(
      "Confirm Store Pickup",
      "Are you sure you want to mark this order for in-store pickup?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Yes, Prepare for Pickup",
          onPress: () => {
            setOrders(orders.map(order => 
              order.id === orderId 
                ? { ...order, status: 'store' } 
                : order
            ));
            // Here you could potentially send notification to customer
            Alert.alert("Success", "Order has been prepared for in-store pickup!");
          }
        }
      ]
    );
  };

  // Cancel Order handler
  const handleCancelOrder = (orderId) => {
    // First find the order to get its current status
    const targetOrder = orders.find(order => order.id === orderId);
    
    if (!targetOrder) return;
    
    // Different behaviors based on current status
    if (targetOrder.status === 'pending') {
      Alert.alert(
        "Cancel Order",
        "Are you sure you want to cancel this order?",
        [
          {
            text: "No",
            style: "cancel"
          },
          {
            text: "Yes, Cancel Order",
            onPress: () => {
              setOrders(orders.map(order => 
                order.id === orderId 
                  ? { ...order, status: 'cancelled' } 
                  : order
              ));
              Alert.alert("Order Cancelled", "The order has been cancelled.");
            }
          }
        ]
      );
    } else if (targetOrder.status === 'delivery') {
      // Mark as delivered/completed
      Alert.alert(
        "Complete Delivery",
        "Has this order been successfully delivered?",
        [
          {
            text: "Not Yet",
            style: "cancel"
          },
          {
            text: "Yes, Mark as Delivered",
            onPress: () => {
              setOrders(orders.map(order => 
                order.id === orderId 
                  ? { ...order, status: 'completed' } 
                  : order
              ));
              Alert.alert("Success", "Order has been marked as delivered!");
            }
          }
        ]
      );
    } else if (targetOrder.status === 'store') {
      // Mark as picked up/completed
      Alert.alert(
        "Complete Pickup",
        "Has this order been picked up by the customer?",
        [
          {
            text: "Not Yet",
            style: "cancel"
          },
          {
            text: "Yes, Mark as Completed",
            onPress: () => {
              setOrders(orders.map(order => 
                order.id === orderId 
                  ? { ...order, status: 'completed' } 
                  : order
              ));
              Alert.alert("Success", "Order has been marked as completed!");
            }
          }
        ]
      );
    }
  };

  // Filter orders to display based on status
  const filteredOrders = orders.filter(order => {
    if (!isShopOpen) return false; // Don't show any orders if shop is closed
    
    // Filter by delivery method settings
    if (order.status === 'delivery' && !isDoorDelivery) return false;
    if (order.status === 'store' && !isOnSiteDelivery) return false;
    
    return true;
  });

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
        
        {filteredOrders.length > 0 ? (
          <>
            {/* New Orders Section */}
            {filteredOrders.filter(order => order.status === 'new').length > 0 && (
              <View style={styles.orderSection}>
                <Text style={styles.orderSectionTitle}>New Orders</Text>
                {filteredOrders
                  .filter(order => order.status === 'new')
                  .map(order => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      navigation={navigation}
                      onTakeDelivery={handleTakeDelivery}
                      onTakeOnStore={handleTakeOnStore}
                      onCancelOrder={handleCancelOrder}
                      onAcceptOrder={handleAcceptOrder}
                      onExpire={handleOrderExpire}
                    />
                  ))
                }
              </View>
            )}
            
            {/* Accepted/Pending Orders Section */}
            {filteredOrders.filter(order => order.status !== 'new').length > 0 && (
              <View style={styles.orderSection}>
                <Text style={styles.orderSectionTitle}>Processing Orders</Text>
                {filteredOrders
                  .filter(order => order.status !== 'new')
                  .map(order => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      navigation={navigation}
                      onTakeDelivery={handleTakeDelivery}
                      onTakeOnStore={handleTakeOnStore}
                      onCancelOrder={handleCancelOrder}
                      onAcceptOrder={handleAcceptOrder}
                      onExpire={handleOrderExpire}
                    />
                  ))
                }
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyOrdersContainer}>
            <Text style={styles.emptyOrdersText}>No orders available</Text>
          </View>
        )}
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
  orderSection: {
    marginBottom: 20,
  },
  orderSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#444',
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
  countdownContainer: {
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#fff3cd',
    borderRadius: 5,
    borderLeftWidth: 3,
    borderLeftColor: '#ffc107',
  },
  countdownText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#856404',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 10,
  },
  deliveryStatusBadge: {
    backgroundColor: '#e3f2fd',
  },
  storeStatusBadge: {
    backgroundColor: '#fff3cd',
  },
  cancelledStatusBadge: {
    backgroundColor: '#ffe6e6',
  },
  pendingStatusBadge: {
    backgroundColor: '#f2f2f2',
  },
  completedStatusBadge: {
    backgroundColor: '#d4edda',
  },
  newStatusBadge: {
    backgroundColor: '#e8f0fe',
  },
  statusText: {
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
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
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
  acceptButton: {
    backgroundColor: '#4287f5',
    flex: 1,
  },
  acceptButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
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
  completeButton: {
    backgroundColor: '#e3f2fd',
    flex: 1,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '500',
    fontSize: 12,
  },
  cancelButtonText: {
    color: 'white',
  },
  cancelledText: {
    textAlign: 'center',
    color: '#777',
    fontStyle: 'italic',
    fontSize: 14,
    padding: 10,
  },
  emptyOrdersContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  emptyOrdersText: {
    fontSize: 16,
    color: '#666',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    marginTop: 5,
  },
  circleButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    
  },
  deliveryButton: {
    backgroundColor: '#2e8b57', // Stronger green color for visibility
  },
  storeButton: {
    backgroundColor: '#4285f4', // Blue color for store pickup
  },
  cancelButton: {
    backgroundColor: '#f44336', // Red color for cancel
  },
  buttonIcon: {
    fontSize: 24,
    color: '#fff',
    marginBottom: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default Dashboard;