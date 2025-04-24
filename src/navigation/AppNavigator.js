import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

// Import screens
import Dashboard from '../screens/Dashboard';
import AddCategory from '../screens/AddCategory';
import ProductList from '../screens/ProductList';
import CategoryDetail from '../screens/CategoryDetail';
import ProductDetail from '../screens/ProductDetail';
import AddProduct from '../screens/AddProduct';
import AddStock from '../screens/AddStock';
import History from '../screens/History';
import Sidebar from '../screens/Sidebar';
import LoginScreen from '../screens/LoginScreen';
import SplashScreen from '../screens/SplashScreen';
import SignupScreen from '../screens/SignupScreen';
import EditProduct from '../screens/EditProduct';

// Import Auth Provider
import { AuthProvider, useAuth } from '../context/AuthContext';
import ProfileScreen from '../screens/ProfileScreen';
import ProductVariants from '../components/ProductVariants';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

// Main stack navigation within drawer
const MainStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DashboardScreen" component={Dashboard} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="AddCategory" component={AddCategory} />
      <Stack.Screen name="EditProduct" component={EditProduct} />
      <Stack.Screen name="CategoryDetail" component={CategoryDetail} />
      <Stack.Screen name="ProductDetail" component={ProductDetail} />
      <Stack.Screen name="ProductList" component={ProductList} />
      <Stack.Screen name="AddProduct" component={AddProduct} />
      <Stack.Screen name="AddStock" component={AddStock} />
      <Stack.Screen name="History" component={History} />
      <Stack.Screen name="ProductVariants" component={ProductVariants} options={{ headerShown: false }}/>
    </Stack.Navigator>
  );
};

// Main drawer navigation (with sidebar)
const MainDrawer = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: '70%',
        }
      }}
    >
      <Drawer.Screen name="MainStack" component={MainStack} />
    </Drawer.Navigator>
  );
};

// Auth stack for unauthenticated users
const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
};

// Root navigator that handles authentication flow
const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <SplashScreen />;
  }
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen 
          name="Main" 
          component={MainDrawer}
          options={{ gestureEnabled: false }}
        />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

// App navigator with Auth Provider
const AppNavigator = () => {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
};

export default AppNavigator;