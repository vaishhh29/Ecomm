// screens/Dashboard.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  FlatList 
} from 'react-native';
import Header from '../components/Header';

const OrderCard = ({ order, navigation }) => {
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

      <View style={styles.orderFooter}>
        <TouchableOpacity 
          style={styles.addressButton}
          onPress={() => navigation.navigate('OrderAddress', { order })}
        >
          <Text style={styles.emojiIcon}>📍</Text>
          <Text style={styles.addressButtonText}>Address & Directions</Text>
        </TouchableOpacity>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deliveryButton]}
            onPress={() => navigation.navigate('TakeDelivery', { order })}
          >
            <Text style={styles.actionButtonText}>Take Delivery</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.storeButton]}
            onPress={() => navigation.navigate('TakeOnStore', { order })}
          >
            <Text style={styles.actionButtonText}>Take On Store</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => navigation.navigate('CancelOrder', { order })}
          >
            <Text style={[styles.actionButtonText, styles.cancelButtonText]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const Dashboard = ({ navigation }) => {
  const [isShopOpen, setIsShopOpen] = useState(true);
  const [isDoorDelivery, setIsDoorDelivery] = useState(true);
  const [isOnSiteDelivery, setIsOnSiteDelivery] = useState(true);

  // Sample orders data
  const orders = [
    {
      id: '1',
      customerName: 'John Doe',
      date: '14 Apr 2025',
      time: '10:30 AM',
      items: [
        { name: 'Milk 1L', quantity: 2 },
        { name: 'Bread', quantity: 1 },
        { name: 'Eggs', quantity: 12 }
      ],
      total: 250,
      isPaid: true,
      address: '123 Main St, City',
    },
    {
      id: '2',
      customerName: 'Jane Smith',
      date: '14 Apr 2025',
      time: '11:15 AM',
      items: [
        { name: 'Rice 5kg', quantity: 1 },
        { name: 'Cooking Oil 1L', quantity: 2 }
      ],
      total: 550,
      isPaid: false,
      address: '456 Second Ave, City',
    },
    {
      id: '3',
      customerName: 'Mike Johnson',
      date: '14 Apr 2025',
      time: '12:45 PM',
      items: [
        { name: 'Chocolate Bar', quantity: 5 },
        { name: 'Chips', quantity: 2 },
        { name: 'Soda 2L', quantity: 1 }
      ],
      total: 320,
      isPaid: true,
      address: '789 Park Road, City',
    }
  ];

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
            onPress={() => navigation.navigate('AddOrder')}
          >
            <Text style={styles.addButtonText}>+ Add Order</Text>
          </TouchableOpacity>
        </View>
        
        {orders.map(order => (
          <OrderCard key={order.id} order={order} navigation={navigation} />
        ))}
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
  orderFooter: {
    flexDirection: 'column',
  },
  addressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 10,
  },
  addressButtonText: {
    marginLeft: 5,
    fontSize: 14,
    color: '#333',
  },
  emojiIcon: {
    fontSize: 16,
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
});

export default Dashboard;