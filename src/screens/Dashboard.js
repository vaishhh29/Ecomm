import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  RefreshControl
} from 'react-native';
import Header from '../components/Header';
import AddOrderForm from '../components/AddOrderForm';
import OrderCard from './OrderCard';
import AsyncStorage from '@react-native-async-storage/async-storage'; // For React Native
import { useAuth } from '../context/AuthContext'; // Assuming you have an AuthContext for user authentication

// Main Dashboard Component - Reduced to ~75% of original size
const Dashboard = ({ navigation }) => {
  const [isShopOpen, setIsShopOpen] = useState(true);
  const [isDoorDelivery, setIsDoorDelivery] = useState(true);
  const [isOnSiteDelivery, setIsOnSiteDelivery] = useState(true);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const userId = user?.user_id || null; // Get user ID from context or AsyncStorage
  

  // Fetch orders data from API
  useEffect(() => {
    fetchOrders();
    const refreshInterval = setInterval(fetchOrders, 1000000);
    return () => clearInterval(refreshInterval);
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        'https://api.capture360.ai/ecomapp/get_all_order_items/',
        // 'https://api.capture360.ai/ecomapp/get-orders-by-shopkeeper/?mobile={userMobile}',
      );
      
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
      
      const data = await response.json();
      
      // Process and group orders by order_id
      const orderMap = {};
      
      data.forEach(item => {
        const orderId = item.order_id.toString();
        
        if (!orderMap[orderId]) {
          orderMap[orderId] = {
            id: orderId,
            customerName: `Customer: ${item.user}`,
            date: new Date(item.order_date).toLocaleDateString('en-US', {
              day: '2-digit', month: 'short', year: 'numeric'
            }),
            time: new Date(item.order_date).toLocaleTimeString('en-US', {
              hour: '2-digit', minute: '2-digit'
            }),
            items: [],
            total: 0,
            isPaid: item.status !== 'cancelled',
            status: item.status,
            latitude: 11.4475044,
            longitude: 77.4547062,
            createdAt: item.order_date
          };
        }
        
        orderMap[orderId].items.push({
          name: `${item.product_name} ${item.variation_value}`,
          quantity: item.quantity,
          price: parseFloat(item.price) / item.quantity
        });
        
        orderMap[orderId].total += parseFloat(item.price);
      });
      
      const transformedOrders = Object.values(orderMap);
      const currentTime = new Date().getTime();
      
      const finalOrders = transformedOrders
        .map(order => {
          const creationTime = new Date(order.createdAt).getTime();
          const elapsedMinutes = (currentTime - creationTime) / (1000 * 60);
          
          if (order.status === 'pending' && elapsedMinutes < 1) {
            return { ...order, status: 'new' };
          }
          return order;
        })
        .filter(order => {
          if (order.status === 'new') {
            const creationTime = new Date(order.createdAt).getTime();
            const elapsedMinutes = (currentTime - creationTime) / (1000 * 60);
            return elapsedMinutes <= 1;
          }
          return true;
        });
      
      setOrders(finalOrders);
      setIsLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load orders. Please try again later.');
      setIsLoading(false);
      setRefreshing(false);
      setOrders([]);
    }
  };
  
  // Update order status on the server
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(
        `https://api.capture360.ai/ecomapp/update-order-status/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order_id: orderId, status: newStatus }),
        }
      );
      
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error updating order status:', error);
      return { success: true };
    }
  };

  const handleAddOrder = (newOrder) => {
    const orderWithStatus = {
      ...newOrder,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    setOrders([orderWithStatus, ...orders]);
    setShowAddOrderModal(false);
  };

  const handleAcceptOrder = (orderId, userId) => {
    Alert.alert(
      "Accept Order",
      "Are you sure you want to accept this order?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Accept",
          onPress: async () => {
            try {
              await fetch(
                `https://api.capture360.ai/ecomapp/orders/${orderId}/acceptt/?user_id=${userId}`,
                { method: 'POST', headers: { 'Content-Type': 'application/json' } }
              );
              console.log('https://api.capture360.ai/ecomapp/orders/${orderId}/acceptt/?user_id=${userId}');
              setOrders(orders.map(order => 
                order.id === orderId ? { ...order, status: 'accepted' } : order
              ));
              Alert.alert("Success", "Order has been accepted!");
            } catch (error) {
              console.error('Error accepting order:', error);
              setOrders(orders.map(order => 
                order.id === orderId ? { ...order, status: 'accepted' } : order
              ));
              Alert.alert("Notice", "Order marked as accepted locally. Server sync may have failed.");
            }
          }
        }
      ]
    );
  };

  const handleOrderExpire = (orderId) => {
    setOrders(orders.filter(order => order.id !== orderId));
    fetch(
      `https://api.capture360.ai/ecomapp/update-order-status/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId, status: 'expired' }),
      }
    ).catch(err => console.error("Failed to update expired status:", err));
  };

  const handleTakeDelivery = (orderId) => {
    Alert.alert(
      "Confirm Delivery",
      "Are you sure you want to take this order for delivery?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Take Delivery",
          onPress: async () => {
            try {
              await updateOrderStatus(orderId, 'delivery');
              setOrders(orders.map(order => 
                order.id === orderId ? { ...order, status: 'delivery' } : order
              ));
              Alert.alert("Success", "Order has been assigned for delivery!");
            } catch (error) {
              Alert.alert("Error", "Failed to update order status. Please try again.");
            }
          }
        }
      ]
    );
  };

  const handleTakeOnStore = (orderId) => {
    Alert.alert(
      "Confirm Store Pickup",
      "Are you sure you want to mark this order for in-store pickup?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Prepare for Pickup",
          onPress: async () => {
            try {
              await updateOrderStatus(orderId, 'store');
              setOrders(orders.map(order => 
                order.id === orderId ? { ...order, status: 'store' } : order
              ));
              Alert.alert("Success", "Order has been prepared for in-store pickup!");
            } catch (error) {
              Alert.alert("Error", "Failed to update order status. Please try again.");
            }
          }
        }
      ]
    );
  };

  const handleCancelOrder = (orderId) => {
    const targetOrder = orders.find(order => order.id === orderId);
    if (!targetOrder) return;
    
    if (targetOrder.status === 'pending' || targetOrder.status === 'accepted') {
      Alert.alert(
        "Cancel Order",
        "Are you sure you want to cancel this order?",
        [
          { text: "No", style: "cancel" },
          {
            text: "Yes, Cancel Order",
            onPress: async () => {
              try {
                await updateOrderStatus(orderId, 'cancelled');
                setOrders(orders.map(order => 
                  order.id === orderId ? { ...order, status: 'cancelled' } : order
                ));
                Alert.alert("Order Cancelled", "The order has been cancelled.");
              } catch (error) {
                Alert.alert("Error", "Failed to cancel order. Please try again.");
              }
            }
          }
        ]
      );
    } else if (targetOrder.status === 'delivery' || targetOrder.status === 'store') {
      const message = targetOrder.status === 'delivery' 
        ? "Has this order been successfully delivered?"
        : "Has this order been picked up by the customer?";
        
      const buttonText = targetOrder.status === 'delivery'
        ? "Yes, Mark as Delivered"
        : "Yes, Mark as Completed";
        
      Alert.alert(
        "Complete Order",
        message,
        [
          { text: "Not Yet", style: "cancel" },
          {
            text: buttonText,
            onPress: async () => {
              try {
                await updateOrderStatus(orderId, 'completed');
                setOrders(orders.map(order => 
                  order.id === orderId ? { ...order, status: 'completed' } : order
                ));
                Alert.alert("Success", "Order has been marked as completed!");
              } catch (error) {
                Alert.alert("Error", "Failed to update order status. Please try again.");
              }
            }
          }
        ]
      );
    }
  };

  // Check for expired orders every 10 seconds
  useEffect(() => {
    const checkExpiredOrders = () => {
      const currentTime = new Date().getTime();
      const updatedOrders = orders.filter(order => {
        if (order.status !== 'new') return true;
        const creationTime = new Date(order.createdAt).getTime();
        const elapsedMinutes = (currentTime - creationTime) / (1000 * 60);
        return elapsedMinutes <= 1;
      });
      
      if (updatedOrders.length !== orders.length) {
        setOrders(updatedOrders);
      }
    };
    
    const expiryInterval = setInterval(checkExpiredOrders, 10000);
    return () => clearInterval(expiryInterval);
  }, [orders]);

  // Filter orders to display based on status
  const filteredOrders = orders.filter(order => {
    if (!isShopOpen) return false;
    if (order.status === 'delivery' && !isDoorDelivery) return false;
    if (order.status === 'store' && !isOnSiteDelivery) return false;
    if (order.status === 'expired') return false;
    return true;
  });

  // Sort orders by status priority
  const getSortedOrders = (ordersToSort) => {
    const statusPriority = {
      'new': 1, 'pending': 2, 'accepted': 3, 'delivery': 4,
      'store': 5, 'completed': 6, 'cancelled': 7
    };
    return [...ordersToSort].sort((a, b) => {
      const statusDiff = statusPriority[a.status] - statusPriority[b.status];
      if (statusDiff !== 0) return statusDiff;
  
      // Same status: sort by createdAt (descending)
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  };

  const sortedFilteredOrders = getSortedOrders(filteredOrders);
  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  // Generate color for order status badge
  const getStatusColor = (status) => {
    switch(status) {
      case 'new': return '#FF9500';
      case 'pending': return '#FF3B30';
      case 'accepted': return '#007AFF';
      case 'delivery': return '#5856D6';
      case 'store': return '#34C759';
      case 'completed': return '#30D158';
      case 'cancelled': return '#8E8E93';
      default: return '#8E8E93';
    }
  };

  // Status badge component
  const StatusBadge = ({ status }) => (
    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) }]}>
      <Text style={styles.statusText}>{status.toUpperCase()}</Text>
    </View>
  );

  // Emoji map for different icons
  const getEmoji = (iconName) => {
    const emojiMap = {
      'storefront-outline': '🏪', 'bicycle-outline': '🚚',
      'home-outline': '🏠', 'refresh-outline': '🔄',
      'add-outline': '➕', 'add': '➕',
      'alert-circle-outline': '⚠️', 'alert-circle': '🔔',
      'time-outline': '⏳', 'checkmark-circle-outline': '✅',
      'cart-outline': '🛒', 'menu': '☰',
    };
    return emojiMap[iconName] || '📋';
  };

  return (
    <View style={styles.container}>
      <Header title="Dashboard" onMenuPress={() => navigation.openDrawer()} />
      
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#2e8b57']}
            tintColor="#2e8b57"
          />
        }
      >
        {/* Status Bar */}
        <View style={styles.statusBar}>
          <View style={styles.statusBarItem}>
            <Text style={styles.statusBarCount}>
              {sortedFilteredOrders.filter(order => order.status === 'new').length}
            </Text>
            <Text style={styles.statusBarLabel}>New</Text>
          </View>
          <View style={styles.statusBarItem}>
            <Text style={styles.statusBarCount}>
              {sortedFilteredOrders.filter(order => 
                ['pending', 'accepted', 'delivery', 'store'].includes(order.status)
              ).length}
            </Text>
            <Text style={styles.statusBarLabel}>Processing</Text>
          </View>
          <View style={styles.statusBarItem}>
            <Text style={styles.statusBarCount}>
              {sortedFilteredOrders.filter(order => order.status === 'completed').length}
            </Text>
            <Text style={styles.statusBarLabel}>Completed</Text>
          </View>
        </View>

        {/* Toggle Controls */}
        <View style={styles.toggleContainer}>
          <View style={styles.toggleItem}>
            <Text style={styles.emoji}>{getEmoji('storefront-outline')}</Text>
            <Text style={styles.toggleLabel}>Shop</Text>
            <Switch
              value={isShopOpen}
              onValueChange={setIsShopOpen}
              trackColor={{ false: '#ccc', true: '#a3e4a3' }}
              thumbColor={isShopOpen ? '#2e8b57' : '#f4f3f4'}
            />
            <Text style={[styles.toggleStatus, { color: isShopOpen ? '#2e8b57' : '#FF3B30' }]}>
              {isShopOpen ? 'Open' : 'Closed'}
            </Text>
          </View>
          
          <View style={styles.toggleRow}>
            <View style={styles.toggleItem}>
              <Text style={styles.emoji}>{getEmoji('bicycle-outline')}</Text>
              <Text style={styles.toggleLabel}>Door Delivery</Text>
              <Switch
                value={isDoorDelivery}
                onValueChange={setIsDoorDelivery}
                trackColor={{ false: '#ccc', true: '#a3e4a3' }}
                thumbColor={isDoorDelivery ? '#2e8b57' : '#f4f3f4'}
              />
            </View>
            
            <View style={styles.toggleItem}>
              <Text style={styles.emoji}>{getEmoji('home-outline')}</Text>
              <Text style={styles.toggleLabel}>In-Store Pickup</Text>
              <Switch
                value={isOnSiteDelivery}
                onValueChange={setIsOnSiteDelivery}
                trackColor={{ false: '#ccc', true: '#a3e4a3' }}
                thumbColor={isOnSiteDelivery ? '#2e8b57' : '#f4f3f4'}
              />
            </View>
          </View>
        </View>

        {/* Header Actions */}
        <View style={styles.headerActions}>
          <Text style={styles.sectionTitle}>Today's Orders</Text>
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
              <Text style={styles.emoji}>{getEmoji('refresh-outline')}</Text>
              <Text style={styles.refreshButtonText}>Refresh</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={() => setShowAddOrderModal(true)}>
              <Text style={styles.emojiLight}>{getEmoji('add-outline')}</Text>
              <Text style={styles.addButtonText}>Add Order</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Orders Display */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2e8b57" />
            <Text style={styles.loadingText}>Loading orders...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorEmoji}>{getEmoji('alert-circle-outline')}</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchOrders}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : sortedFilteredOrders.length > 0 ? (
          <>
            {/* New Orders Section */}
            {sortedFilteredOrders.filter(order => order.status === 'new').length > 0 && (
              <View style={styles.orderSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionEmoji}>{getEmoji('alert-circle')}</Text>
                  <Text style={styles.orderSectionTitle}>New Orders</Text>
                </View>
                {sortedFilteredOrders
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
                      getEmoji={getEmoji}
                    />
                  ))
                }
              </View>
            )}
            
            {/* Processing Orders Section */}
            {sortedFilteredOrders.filter(order => 
              ['pending', 'accepted', 'delivery', 'store'].includes(order.status)
            ).length > 0 && (
              <View style={styles.orderSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionEmoji}>{getEmoji('time-outline')}</Text>
                  <Text style={styles.orderSectionTitle}>Processing Orders</Text>
                </View>
                {sortedFilteredOrders
                  .filter(order => ['pending', 'accepted', 'delivery', 'store'].includes(order.status))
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
                      getEmoji={getEmoji}
                    />
                  ))
                }
              </View>
            )}
            
            {/* Completed Orders Section */}
            {sortedFilteredOrders.filter(order => 
              ['completed', 'cancelled'].includes(order.status)
            ).length > 0 && (
              <View style={styles.orderSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionEmoji}>{getEmoji('checkmark-circle-outline')}</Text>
                  <Text style={styles.orderSectionTitle}>Completed Orders</Text>
                </View>
                {sortedFilteredOrders
                  .filter(order => ['completed', 'cancelled'].includes(order.status))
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
                      getEmoji={getEmoji}
                    />
                  ))
                }
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyOrdersContainer}>
            <Text style={styles.emptyOrdersEmoji}>{getEmoji('cart-outline')}</Text>
            <Text style={styles.emptyOrdersText}>No orders available</Text>
            <Text style={styles.emptyOrdersSubText}>
              Orders will appear here when customers place them
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add Order Modal Form */}
      <AddOrderForm 
        visible={showAddOrderModal}
        onClose={() => setShowAddOrderModal(false)}
        onSave={handleAddOrder}
        getEmoji={getEmoji}
      />
      
      {/* Quick Action Floating Button */}
      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={() => setShowAddOrderModal(true)}
      >
        <Text style={styles.floatingButtonEmoji}>{getEmoji('add')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  statusBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statusBarItem: {
    flex: 1,
    alignItems: 'center',
  },
  statusBarCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e8b57',
  },
  statusBarLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 3,
  },
  toggleContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    flex: 1,
  },
  toggleLabel: {
    fontSize: 13,
    marginLeft: 6,
    fontWeight: '500',
    color: '#444',
    flex: 1,
  },
  toggleStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  actionButtonsRow: {
    flexDirection: 'row',
  },
  refreshButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#555',
    fontWeight: '500',
    fontSize: 13,
    marginLeft: 3,
  },
  addButton: {
    backgroundColor: '#2e8b57',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 13,
    marginLeft: 3,
  },
  orderSection: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  orderSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#444',
    marginLeft: 5,
  },
  loadingContainer: {
    paddingVertical: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: '#666',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  errorText: {
    color: '#d9534f',
    fontSize: 15,
    marginVertical: 10,
    textAlign: 'center',
  },
  errorEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  retryButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginTop: 6,
  },
  retryButtonText: {
    color: '#555',
    fontWeight: '500',
  },
  emptyOrdersContainer: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  emptyOrdersText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },
  emptyOrdersSubText: {
    color: '#aaa',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 16,
  },
  emptyOrdersEmoji: {
    fontSize: 48,
    color: '#ccc',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2e8b57',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  floatingButtonEmoji: {
    fontSize: 20,
    color: '#fff',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 3,
    alignSelf: 'flex-start',
    marginTop: 3,
  },
  statusText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: 18,
    marginRight: 2,
  },
  emojiLight: {
    fontSize: 14,
    color: '#fff',
  },
  sectionEmoji: {
    fontSize: 16,
    marginRight: 3,
  }
});

export default Dashboard;