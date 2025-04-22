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

  const navigateToScreen = (screenName) => {
    if (screenName === 'Logout') {
      // Show confirmation dialog
      Alert.alert(
        "Logout",
        "Are you sure you want to logout?",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          {
            text: "Logout", 
            onPress: handleLogout
          }
        ]
      );
      return;
    }
    
    // For regular screens, navigate through the stack
    navigation.closeDrawer();
    navigation.navigate('MainStack', { screen: screenName });
  };

  const handleLogout = async () => {
    try {
      // Call the logout method from AuthContext
      await logout();
      
      // Reset navigation and go to Login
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
    <DrawerContentScrollView {...props}>
      <View style={styles.sidebar}>
        <View style={styles.profileContainer}>
          <Image
            source={require('../assets/profile2.png')}
            style={styles.profileImage}
          />
          {/* Display username if available, otherwise fallback to role or "User" */}
          <Text style={styles.profileName}>{user?.username || user?.name || user?.role || 'User'}</Text>
          
          {/* Display mobile number instead of email */}
          <Text style={styles.profileEmail}>{user?.mobile || 'No mobile number'}</Text>
          
          {/* If you want to show the role, you can add this */}
          {user?.role && (
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user.role}</Text>
            </View>
          )}
        </View>
        
        <ScrollView style={styles.menuContainer}>
          {/* Profile - Added new menu item */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('ProfileScreen')}
          >
            <Text style={styles.menuEmoji}>👤</Text>
            <Text style={styles.menuText}>Profile</Text>
          </TouchableOpacity>
          
          {/* Dashboard */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('DashboardScreen')}
          >
            <Text style={styles.menuEmoji}>📊</Text>
            <Text style={styles.menuText}>Dashboard</Text>
          </TouchableOpacity>

          {/* Add Categories */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('AddCategory')}
          >
            <Text style={styles.menuEmoji}>📁</Text>
            <Text style={styles.menuText}>Add Categories</Text>
          </TouchableOpacity>

          {/* Add Product */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('AddProduct')}
          >
            <Text style={styles.menuEmoji}>📦</Text>
            <Text style={styles.menuText}>Add Product</Text>
          </TouchableOpacity>

          {/* Add Stock */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('AddStock')}
          >
            <Text style={styles.menuEmoji}>🏬</Text>
            <Text style={styles.menuText}>Add Stock</Text>
          </TouchableOpacity>

          {/* History */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('History')}
          >
            <Text style={styles.menuEmoji}>📜</Text>
            <Text style={styles.menuText}>History</Text>
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateToScreen('Logout')}
          >
            <Text style={styles.menuEmoji}>🚪</Text>
            <Text style={styles.menuText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: '#fff',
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
    flex: 1,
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
  roleBadge: {
    backgroundColor: '#FFC300',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  roleText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  }
});

export default Sidebar;