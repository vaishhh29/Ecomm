import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Animated, 
  Platform, 
  Linking, 
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext'; // Assuming you have an AuthContext for user authentication

// Animated Button Component for blinking effect
const AnimatedButton = ({ style, textStyle, onPress, children }) => {
  const [fadeAnim] = useState(new Animated.Value(1));
  const navigation = useNavigation();
  const { user } = useAuth(); // Assuming you have a userId in your AuthContext
  const userId = user ? user.id : null; // Get user ID from context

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

// Updated function to accept an order via API
const acceptOrderAPI = async (orderId, userId) => {
  try {
    // Get authentication token from secure storage
    // This could be AsyncStorage, SecureStore, or your preferred method
    const authToken = await getAuthToken();
    
    const response = await fetch(
      `https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app//ecomapp/orders/${orderId}/acceptt/?user_id=${userId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authToken ? `Bearer ${authToken}` : '',
        },
        // You can add request body here if required by your API
        // body: JSON.stringify({ someData: 'value' }),
      }
    );
    console.log('orderId:', orderId);
    console.log('userId:', userId);
    console.log('response:', response);
              
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! Status: ${response.status}, Message: ${errorText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error accepting order:", error);
    throw error;
  }
};

// Updated function to deny an order via API - now sends 'cancelled' status
const denyOrderAPI = async (orderId, userId) => {
  try {
    // Get authentication token from secure storage
    const authToken = await getAuthToken();
    
    const response = await fetch(
      `https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app//ecomapp/orders/${orderId}/deny/?user_id=${userId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authToken ? `Bearer ${authToken}` : '',
        },
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! Status: ${response.status}, Message: ${errorText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error denying order:", error);
    throw error;
  }
};

// Helper function to get auth token - replace with your actual auth implementation
const getAuthToken = async () => {
  // In a real app, this would fetch from secure storage
  // Example for AsyncStorage:
  // return await AsyncStorage.getItem('authToken');
  
  // Example for expo-secure-store:
  // return await SecureStore.getItemAsync('authToken');
  
  // Placeholder - replace with your actual implementation
  return null; // Replace with your actual auth token retrieval
};

// OrderCard Component
const OrderCard = ({ 
  order, 
  navigation, 
  onTakeDelivery, 
  onTakeOnStore, 
  onCancelOrder,
  onAcceptOrder,
  onDenyOrder,
  onExpire
}) => {
  const [locationName, setLocationName] = useState("Fetching location...");
  const [isLoading, setIsLoading] = useState(true);
  const [countdown, setCountdown] = useState(60); // 60 seconds countdown
  const [visible, setVisible] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDenying, setIsDenying] = useState(false);
  const [isOrderAccepted, setIsOrderAccepted] = useState(
    order.status === 'accepted' || 
    order.status === 'delivery' || 
    order.status === 'store' || 
    order.status === 'shipped' ||
    order.status === 'delivered'
  );
  const [isTimerExpired, setIsTimerExpired] = useState(false);

  const { user } = useAuth(); // ✅ Use the hook at the top level of the component
  const userId = user ? user.id : null;
  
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

  // Set up countdown timer for orders that haven't been accepted yet
  useEffect(() => {
    // Only run countdown if order is not accepted
    if (!isOrderAccepted && order.status === 'new') {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            // Show expired message instead of hiding the card
            setIsTimerExpired(true);
            
            // Trigger the expire callback
            onExpire && onExpire(order.id);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      // Clean up timer on unmount
      return () => clearInterval(timer);
    }
  }, [order.id, order.status, onExpire, isOrderAccepted]);

  // If the card is not visible, don't render anything
  if (!visible) {
    return null;
  }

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

  // Format countdown time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Handle order acceptance
  const handleAcceptOrder = async () => {
    try {
      setIsAccepting(true);
      
      // Call API to accept the order
      const result = await acceptOrderAPI(order.id, user.id);
      
      // Update local state to show order as accepted
      setIsOrderAccepted(true);
      
      // Call the parent callback with the API response data
      if (onAcceptOrder) {
        onAcceptOrder(order.id, result);
      }
      
    } catch (error) {
      console.error("Failed to accept order:", error);
    } finally {
      setIsAccepting(false);
    }
  };

  // Handle order denial
  const handleDenyOrder = async () => {
    try {
      setIsDenying(true);
      
      // Call API to deny the order - which now sets status to 'cancelled'
      const result = await denyOrderAPI(order.id, user.id);
      
      // Hide the card
      setVisible(false);
      
      // Call the parent callback with the API response data
      if (onDenyOrder) {
        onDenyOrder(order.id, result);
      }
      
    } catch (error) {
      console.error("Failed to deny order:", error);
    } finally {
      setIsDenying(false);
    }
  };

  // Get UI-friendly status label based on API status
  const getStatusLabel = (status) => {
    switch(status) {
      case 'new': return '🔔 New Order';
      case 'pending': return '⏳ Pending';
      case 'accepted': return '👍 Accepted';
      case 'shipped': return '🚚 Out for Delivery'; // Maps to 'delivery' or 'store' in UI
      case 'delivered': return '✅ Completed'; // Maps to 'completed' in UI
      case 'cancelled': return '❌ Cancelled';
      case 'delivery': return '🚚 Out for Delivery'; // Keep for backward compatibility
      case 'store': return '🏪 Ready for Pickup'; // Keep for backward compatibility
      case 'completed': return '✅ Completed'; // Keep for backward compatibility
      default: return '⏳ Pending';
    }
  };

  return (
    <View style={styles.orderCardContainer}>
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

        {/* Status Badge */}
        {order.status && (
          <View style={[
            styles.statusBadge,
            order.status === 'delivery' || order.status === 'shipped' ? styles.deliveryStatusBadge :
            order.status === 'store' ? styles.storeStatusBadge :
            order.status === 'cancelled' ? styles.cancelledStatusBadge :
            order.status === 'completed' || order.status === 'delivered' ? styles.completedStatusBadge :
            order.status === 'new' ? styles.newStatusBadge :
            order.status === 'accepted' ? styles.acceptedStatusBadge :
            styles.pendingStatusBadge
          ]}>
            <Text style={styles.statusText}>
              {getStatusLabel(order.status)}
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
            <Text style={styles.addressText} numberOfLines={2}>{locationName}</Text>
          )}
          <TouchableOpacity 
            style={styles.directionsButton}
            onPress={openMapsWithCoords}
          >
            <Text style={styles.emojiIcon}>🗺️</Text>
            <Text style={styles.directionsButtonText}>Open in Maps</Text>
          </TouchableOpacity>
        </View>

        {/* Countdown Timer now displayed below delivery location */}
        {order.status === 'new' && !isOrderAccepted && (
          <View style={styles.countdownContainer}>
            {isTimerExpired ? (
              <Text style={styles.expiredText}>
                This order has been redirected to another shop
              </Text>
            ) : (
              <Text style={styles.countdownText}>
                Time remaining: {formatTime(countdown)}
              </Text>
            )}
          </View>
        )}

        <View style={styles.orderFooter}>
          <View style={styles.actionButtons}>
            {/* Show Accept and Deny buttons side by side for new orders */}
            {order.status === 'new' && !isOrderAccepted && !isTimerExpired && (
              <View style={styles.acceptDenyContainer}>
                <TouchableOpacity 
                  style={styles.acceptButton}
                  onPress={handleAcceptOrder}
                  disabled={isAccepting || isDenying}
                >
                  {isAccepting ? (
                    <View style={styles.loadingButtonContent}>
                      <ActivityIndicator size="small" color="#ffffff" />
                      <Text style={[styles.acceptButtonText, styles.processingText]}>Accepting...</Text>
                    </View>
                  ) : (
                    <Text style={styles.acceptButtonText}>Accept</Text>
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.denyButton}
                  onPress={handleDenyOrder}
                  disabled={isAccepting || isDenying}
                >
                  {isDenying ? (
                    <View style={styles.loadingButtonContent}>
                      <ActivityIndicator size="small" color="#ffffff" />
                      <Text style={[styles.denyButtonText, styles.processingText]}>Denying...</Text>
                    </View>
                  ) : (
                    <Text style={styles.denyButtonText}>Deny</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
            
            {/* Action buttons for accepted orders */}
            {isOrderAccepted && order.status === 'accepted' && (
              <View style={styles.actionButtonsContainer}>
                {/* Blinking Delivery button - now bigger */}
                <AnimatedButton 
                  style={[styles.actionButton, styles.deliveryButton, styles.largeActionButton]}
                  textStyle={[styles.actionButtonText, styles.largeButtonText, {color: '#2e8b57'}]}
                  onPress={() => onTakeDelivery(order.id)}
                >
                  Delivery
                </AnimatedButton>

                {/* Blinking Store button - now bigger */}
                <AnimatedButton 
                  style={[styles.actionButton, styles.storeButton, styles.largeActionButton]}
                  textStyle={[styles.actionButtonText, styles.largeButtonText, {color: '#4285f4'}]}
                  onPress={() => onTakeOnStore(order.id)}
                >
                  Store
                </AnimatedButton>

                {/* Non-blinking Cancel button - now smaller */}
                <TouchableOpacity 
                  style={[styles.actionButton, styles.cancelButton, styles.smallActionButton]}
                  onPress={() => onCancelOrder(order.id)}
                >
                  <Text style={[styles.actionButtonText, {color: '#d9534f'}]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            
            {(order.status === 'delivery' || order.status === 'shipped') && (
              <AnimatedButton 
                style={styles.completeButton}
                textStyle={styles.completeButtonText}
                onPress={() => onCancelOrder(order.id)}
              >
                Mark Delivered
              </AnimatedButton>
            )}
            
            {order.status === 'store' && (
              <AnimatedButton 
                style={styles.completeButton}
                textStyle={styles.completeButtonText}
                onPress={() => onCancelOrder(order.id)}
              >
                Mark Completed
              </AnimatedButton>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  orderCardContainer: {
    width: '100%',
    alignSelf: 'center',
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  orderName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  orderTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  orderAmount: {
    alignItems: 'flex-end',
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  paymentStatus: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 3,
  },
  paymentStatusText: {
    fontSize: 10,
    fontWeight: '500',
  },
  orderDetails: {
    marginBottom: 8,
  },
  orderItems: {
    fontSize: 12,
    color: '#555',
    lineHeight: 16,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 8,
    backgroundColor: '#e6e6e6',
  },
  deliveryStatusBadge: {
    backgroundColor: '#e6f7ed',
  },
  storeStatusBadge: {
    backgroundColor: '#e6f0ff',
  },
  cancelledStatusBadge: {
    backgroundColor: '#ffe6e6',
  },
  completedStatusBadge: {
    backgroundColor: '#e6f7ed',
  },
  newStatusBadge: {
    backgroundColor: '#fff0e6',
  },
  acceptedStatusBadge: {
    backgroundColor: '#e6f7ed',
  },
  pendingStatusBadge: {
    backgroundColor: '#f2f2f2',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#555',
  },
  addressSection: {
    backgroundColor: '#f9f9f9',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  addressLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#444',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 12,
    color: '#555',
    marginBottom: 6,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  directionsButtonText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#4285F4',
  },
  emojiIcon: {
    marginRight: 3,
    fontSize: 10,
  },
  orderFooter: {
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'column',
  },
  // Container for accept and deny buttons side by side
  acceptDenyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  acceptButton: {
    backgroundColor: '#2e8b57',
    borderColor: '#2e8b57',
    paddingVertical: 8,
    flex: 1,
    marginRight: 5,
    borderRadius: 5,
    alignItems: 'center',
  },
  denyButton: {
    backgroundColor: '#d9534f',
    borderColor: '#d9534f',
    paddingVertical: 8,
    flex: 1,
    marginLeft: 5,
    borderRadius: 5,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  denyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginHorizontal: 3,
  },
  largeActionButton: {
    flex: 3,
    paddingVertical: 10,
  },
  largeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  smallActionButton: {
    flex: 1,
    paddingVertical: 6,
  },
  actionButtonText: {
    fontWeight: '500',
    fontSize: 12,
    textAlign: 'center',
  },
  loadingButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingText: {
    marginLeft: 8,
  },
  deliveryButton: {
    backgroundColor: '#e6f7ed',
    borderColor: '#c3e6cb',
  },
  storeButton: {
    backgroundColor: '#e6f0ff',
    borderColor: '#b8daff',
  },
  cancelButton: {
    backgroundColor: '#fff5f5',
    borderColor: '#f5c6cb',
  },
  completeButton: {
    backgroundColor: '#e6f7ed',
    borderColor: '#c3e6cb',
    paddingVertical: 8,
    width: '100%',
    borderRadius: 5,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#2e8b57',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  loadingText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#666',
  },
  // Moved countdown container below delivery location
  countdownContainer: {
    backgroundColor: '#fff0e6',
    borderRadius: 4,
    padding: 6,
    marginBottom: 10,
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#dc3545',
  },
  expiredText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#dc3545',
    textAlign: 'center',
  },
});

export default OrderCard;