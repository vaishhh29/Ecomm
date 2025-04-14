// App.js - Main Entry Point
import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import Dashboard from './src/screens/Dashboard';
import AddCategory from './src/screens/AddCategory';
import CategoryDetail from './src/screens/CategoryDetail';
import ProductDetail from './src/screens/ProductDetail';
import AddProduct from './src/screens/AddProduct';
import AddStock from './src/screens/AddStock';
import History from './src/screens/History';
import Sidebar from './src/screens/Sidebar';


export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Dashboard':
        return <Dashboard />;
      case 'AddCategory':
        return <AddCategory onCategorySelect={(category) => {
          setSelectedCategory(category);
          setCurrentScreen('CategoryDetail');
        }} />;
      case 'CategoryDetail':
        return <CategoryDetail 
          category={selectedCategory} 
          onProductSelect={(product) => {
            setSelectedProduct(product);
            setCurrentScreen('ProductDetail');
          }} 
        />;
      case 'ProductDetail':
        return <ProductDetail product={selectedProduct} />;
      case 'AddProduct':
        return <AddProduct />;
      case 'AddStock':
        return <AddStock />;
      case 'History':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        onScreenChange={(screen) => {
          setCurrentScreen(screen);
          setSidebarOpen(false);
        }}
      />
      <View style={styles.content}>
        {renderScreen()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
});