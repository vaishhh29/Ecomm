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
  
  // Define API status to UI status mapping
  const apiToUiStatusMap = {
    'pending': 'pending',
    'shipped': 'delivery', // Map API 'shipped' to UI 'delivery'
    'delivered': 'completed', // Map API 'delivered' to UI 'completed'
    'cancelled': 'cancelled',
    'accepted': 'accepted'
  };
  
  // Define UI status to API status mapping
  const uiToApiStatusMap = {
    'new': 'pending',
    'pending': 'pending',
    'accepted': 'accepted',
    'delivery': 'shipped', // Map UI 'delivery' to API 'shipped'
    'store': 'shipped', // Map UI 'store' to API 'shipped'
    'completed': 'delivered', // Map UI 'completed' to API 'delivered'
    'cancelled': 'cancelled'
  };

  // Fetch orders data from API
  useEffect(() => {
    fetchOrders();
    const refreshInterval = setInterval(fetchOrders, 1000000);
    return () => clearInterval(refreshInterval);
  }, []);

 const fetchOrders = async () => {
  setIsLoading(true);
  try {
    // 1) ALL ORDERS
    const allOrdersRes = await fetch(
      "https://39946e6edbbb.ngrok-free.app/ecomapp/get_all_order_items/"
    );
    const allOrders = await allOrdersRes.json();

    // 2) SHOPKEEPER ACCEPTED / DENIED LIST
    const shopRes = await fetch(
      `https://39946e6edbbb.ngrok-free.app/ecomapp/get-orders-by-shopkeeper/?mobile=${user.mobile}`
    );
    const shopkeeperData = await shopRes.json();

    // BUILD MAP (key = id from shopkeeper API)
    const shopStatusMap = {};
    shopkeeperData.forEach((item) => {
      shopStatusMap[String(item.id)] = item.status?.toLowerCase().trim();
    });

    // GROUP ORDERS
    const orderMap = {};
    allOrders.forEach((item) => {
      const id = String(item.order_id);

      if (!orderMap[id]) {
        orderMap[id] = {
          id,
          createdAt: item.order_date,
          customerName: item.user_email,
          items: [],
          total: 0,
        };
      }

      orderMap[id].items.push({
        name: `${item.product_name} ${item.variation_value}`,
        quantity: item.quantity,
        price: item.price
      });

      orderMap[id].total += item.price;
    });

    const now = Date.now();
    const finalOrders = Object.values(orderMap)
      .map((order) => {
        const created = new Date(order.createdAt).getTime();
        const mins = (now - created) / 60000;
        const days = (now - created) / (1000 * 60 * 60 * 24);

        const shopStatus = shopStatusMap[order.id];

        let status = "new";

        if (shopStatus === "accepted") {
          status = "accepted";
        } else if (shopStatus === "denied") {
          if (days <= 2) status = "denied";
          else return null;
        } else {
          // NOT IN SHOPKEEPER LIST
          if (mins >= 1) {
            if (days <= 2) status = "missed";
            else return null;
          } else {
            status = "new";
          }
        }

        return { ...order, status };
      })
      .filter(Boolean);

    setOrders(finalOrders);
  } catch (err) {
    console.log(err);
    setOrders([]);
  } finally {
    setIsLoading(false);
    setRefreshing(false);
  }
};


  
  // Update order status on the server
  // const updateOrderStatus = async (orderId, uiStatus) => {
  //   try {
  //     // Convert UI status to API status
  //     const apiStatus = uiToApiStatusMap[uiStatus] || uiStatus;
      
  //     const response = await fetch(
  //       `https://39946e6edbbb.ngrok-free.app/ecomapp/update-order-status/`,
  //       {
  //         method: 'POST',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify({ order_id: orderId, status: apiStatus }),
  //       }
  //     );
      
  //     if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
  //     return await response.json();
  //   } catch (error) {
  //     console.error('Error updating order status:', error);
  //     return { success: true }; // Optimistic UI update
  //   }
  // };
const updateOrderStatus = async (orderId, uiStatus) => {
  try {
    const apiStatus = uiToApiStatusMap[uiStatus] || uiStatus;

    const response = await fetch(
      `https://39946e6edbbb.ngrok-free.app/ecomapp/update-order-status/${orderId}/`,
      {
        method: "PATCH",   // <-- REQUIRED
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user?.token}`, // JWT OK
          "Accept": "application/json",
        },
        body: JSON.stringify({ status: apiStatus }),
      }
    );

    if (!response.ok) {
      console.log("❌ Update Failed – Status:", response.status);
      const txt = await response.text();
      console.log("❌ Response Text:", txt);
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    return { success: false };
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

  const handleAcceptOrder = async (orderId, userId) => {
    try {
      await fetch(
        `https://39946e6edbbb.ngrok-free.app/ecomapp/orders/${orderId}/acceptt/?user_id=${userId}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' } }
      );
      
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: 'accepted' } : order
      ));
    } catch (error) {
      console.error('Error accepting order:', error);
      // Optimistic UI update
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: 'accepted' } : order
      ));
    }
  };

  const handleDenyOrder = async (orderId, userId) => {
    try {
      // For deny, use the 'cancelled' API status
      await updateOrderStatus(orderId, 'cancelled');
      
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: 'cancelled' } : order
      ));
    } catch (error) {
      console.error('Error denying order:', error);
      // Optimistic UI update
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: 'cancelled' } : order
      ));
    }
  };

  const handleOrderExpire = (orderId) => {
    setOrders(orders.filter(order => order.id !== orderId));
    fetch(
      `https://39946e6edbbb.ngrok-free.app/ecomapp/update-order-status/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId, status: 'cancelled' }), // Send 'cancelled' for expired orders
      }
    ).catch(err => console.error("Failed to update expired status:", err));
  };

  const handleTakeDelivery = async (orderId) => {
    try {
      // Send 'shipped' to API for delivery orders
      await updateOrderStatus(orderId, 'delivery');
      
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: 'delivery' } : order
      ));
    } catch (error) {
      console.error('Error updating order for delivery:', error);
    }
  };

  const handleTakeOnStore = async (orderId) => {
    try {
      // Send 'shipped' to API for store pickup orders
      await updateOrderStatus(orderId, 'store');
      
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: 'store' } : order
      ));
    } catch (error) {
      console.error('Error updating order for store pickup:', error);
    }
  };

  const handleCancelOrder = async (orderId) => {
    const targetOrder = orders.find(order => order.id === orderId);
    if (!targetOrder) return;
    
    if (targetOrder.status === 'pending' || targetOrder.status === 'accepted') {
      try {
        // Send 'cancelled' to API
        await updateOrderStatus(orderId, 'cancelled');
        
        setOrders(orders.map(order => 
          order.id === orderId ? { ...order, status: 'cancelled' } : order
        ));
      } catch (error) {
        console.error('Error cancelling order:', error);
      }
    } else if (targetOrder.status === 'delivery' || targetOrder.status === 'store' || 
               targetOrder.status === 'shipped') {
      try {
        // Send 'delivered' to API for completed orders
        await updateOrderStatus(orderId, 'completed');
        
        setOrders(orders.map(order => 
          order.id === orderId ? { ...order, status: 'completed' } : order
        ));
      } catch (error) {
        console.error('Error completing order:', error);
      }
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
    if ((order.status === 'delivery' || order.status === 'shipped') && !isDoorDelivery) return false;
    if (order.status === 'store' && !isOnSiteDelivery) return false;
    if (order.status === 'expired') return false;
    return true;
  });

  // Sort orders by status priority
  const getSortedOrders = (ordersToSort) => {
    const statusPriority = {
      'new': 1, 'pending': 2, 'accepted': 3, 'delivery': 4,
      'store': 5, 'completed': 6, 'cancelled': 7,'missed': 8, 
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
            {/* Missed Orders Section */}
            {sortedFilteredOrders.filter(order => order.status === 'missed').length > 0 && (
              <View style={styles.orderSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionEmoji}>❌</Text>
                  <Text style={styles.orderSectionTitle}>Missed Orders</Text>
                </View>
            
                {sortedFilteredOrders
                  .filter(order => order.status === 'missed')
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