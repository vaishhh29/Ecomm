import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { useAuth } from '../context/AuthContext';
import { CommonActions } from '@react-navigation/native';

const Sidebar = (props) => {
  const { navigation } = props;
  const { logout, user } = useAuth();

  const role = user?.role?.toLowerCase(); // "shopkeeper" or "customer"

  const menuItems =
    role === 'shopkeeper'
      ? [
          { name: 'DashboardScreen', label: 'Home', icon: '📊' },
          { name: 'AddCategory', label: 'Categories', icon: '📦' },
          // { name: 'AddStock', label: 'Stock', icon: '🏬' },
          { name: 'History', label: 'History', icon: '📜' },
          { name: 'Logout', label: 'Logout', icon: '🚪' }
        ]
      : [
          { name: 'DashboardScreen', label: 'Home', icon: '📊' },
          { name: 'Logout', label: 'Logout', icon: '🚪' }
        ];

  const navigateToScreen = (screenName) => {
    if (screenName === 'Logout') {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", onPress: handleLogout }
      ]);
      return;
    }

    navigation.closeDrawer();
    navigation.navigate('MainStack', { screen: screenName });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerContent}>
      <View style={styles.sidebar}>
        <TouchableOpacity
          style={styles.profileContainer}
          onPress={() => navigateToScreen("ProfileScreen")}
        >
          <View style={styles.profileHeader}>
            <Image
              source={require('../assets/profile1.png')}
              style={styles.profileImage}
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName} numberOfLines={1}>
                {user?.username || user?.name || 'User'}
              </Text>
              <Text style={styles.profileDetail} numberOfLines={1}>
                {user?.mobile || 'No mobile number'}
              </Text>
              {user?.role && (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>{user.role}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>

        <ScrollView style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={() => navigateToScreen(item.name)}
            >
              <Text style={styles.menuEmoji}>{item.icon}</Text>
              <Text style={styles.menuText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  drawerContent: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  sidebar: {
    flex: 1,
    backgroundColor: '#fff',
  },
  profileContainer: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eaeaea',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  profileInfo: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileDetail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: '#FFC300',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  roleText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  menuContainer: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f0f0f0',
  },
  menuEmoji: {
    fontSize: 18,
    width: 20,
    textAlign: 'center',
  },
  menuText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
});

export default Sidebar;
