// components/Sidebar.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Modal, 
  ScrollView 
} from 'react-native';

const Sidebar = ({ isOpen, onClose, onScreenChange }) => {
  // Updated menu items with emojis instead of icons
  const menuItems = [
    { name: 'Dashboard', emoji: '📊', label: 'Dashboard' },
    { name: 'AddCategory', emoji: '📁', label: 'Add Categories' },
    { name: 'AddProduct', emoji: '📦', label: 'Add Product' },
    { name: 'AddStock', emoji: '🏬', label: 'Add Stock' },
    { name: 'History', emoji: '📜', label: 'History' },
    { name: 'Logout', emoji: '🚪', label: 'Logout' }
  ];

  return (
    <Modal
      visible={isOpen}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sidebar}>
          <View style={styles.profileContainer}>
            <Image
              source={{ uri: 'https://via.placeholder.com/100' }}
              style={styles.profileImage}
            />
            <Text style={styles.profileName}>Admin</Text>
            <Text style={styles.profileEmail}>admin@blinkit.com</Text>
          </View>
          
          <ScrollView style={styles.menuContainer}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={() => onScreenChange(item.name)}
              >
                <Text style={styles.menuEmoji}>{item.emoji}</Text>
                <Text style={styles.menuText}>{item.label || item.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        
        <TouchableOpacity 
          style={styles.closeArea}
          onPress={onClose}
          activeOpacity={1}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: '70%',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  closeArea: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  profileContainer: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
  },
  menuContainer: {
    paddingTop: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuEmoji: {
    fontSize: 22,
    width: 24,
    textAlign: 'center',
  },
  menuText: {
    marginLeft: 15,
    fontSize: 16,
    color: '#333',
  },
});

export default Sidebar;