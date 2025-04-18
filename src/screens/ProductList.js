// screens/ProductList.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Alert
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';
import ProductCard from '../components/ProductCard';
import AddProductModal from '../components/AddProductModal';
import AddSubcategoryModal from '../components/AddSubcategoryModal';

const ProductList = ({ route }) => {
  const navigation = useNavigation();
  // Add safety checks for route params
  const { category } = route.params || {};
  
  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  const [addSubcategoryModalVisible, setAddSubcategoryModalVisible] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [categories, setCategories] = useState([
    {
      id: '1',
      name: 'Fruits & Vegetables',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format',
      subcategories: [
        {
          id: '101',
          name: 'Fruits',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format',
          products: [
            { id: '1001', name: 'Apples', isActive: true, price: 120, discountPrice: 99, image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format' },
            { id: '1002', name: 'Bananas', isActive: true, price: 60, discountPrice: 55, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format' },
            { id: '1003', name: 'Oranges', isActive: true, price: 80, discountPrice: 70, image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format' },
          ]
        },
        {
          id: '102',
          name: 'Vegetables',
          isActive: true,
          image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=500&auto=format',
          products: [
            { id: '2001', name: 'Tomatoes', isActive: true, price: 40, discountPrice: 35, image: 'https://images.unsplash.com/photo-1592924357229-a41f1e32e3db?w=500&auto=format' },
            { id: '2002', name: 'Potatoes', isActive: true, price: 30, discountPrice: 25, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format' },
            { id: '2003', name: 'Onions', isActive: false, price: 35, discountPrice: 30, image: 'https://images.unsplash.com/photo-1620574387735-3624d15eb751?w=500&auto=format' },
          ]
        }
      ],
      products: []
    },
    {
      id: '2',
      name: 'Dairy & Breakfast',
      isActive: true,
      image: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=500&auto=format',
      subcategories: [],
      products: [
        { id: '201', name: 'Milk', isActive: true, price: 60, discountPrice: 55, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format' },
        { id: '202', name: 'Butter', isActive: true, price: 120, discountPrice: 110, image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format' }
      ]
    }
  ]);
  
  // Check if there's a valid category from route params
  if (!category || !category.id) {
    return (
      <View style={styles.container}>
        <Header 
          title="Error"
          onMenuPress={() => navigation.openDrawer()}
          onBackPress={() => navigation.goBack()} 
        />
        <View style={styles.emptyStateContainer}>
          <Text style={styles.errorText}>No category selected</Text>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  // Find the current category from the categories array with safety check
  const currentCategory = categories.find(cat => cat.id === category.id) || category;
  
  // Make sure subcategories is always an array
  const subcategories = currentCategory.subcategories || [];
  const hasSubcategories = subcategories.length > 0;
  
  // Function to handle subcategory selection
  const handleSubcategorySelect = (subcategory) => {
    setSelectedSubcategory(subcategory);
  };
  
  // Function to handle product selection
  const handleProductSelect = (product) => {
    // Navigate to product detail screen (you can implement this later)
    Alert.alert("Product Selected", `You selected ${product.name}`);
  };
  
  // Function to toggle product active status
  const handleToggleProductStatus = (productId) => {
    const updatedCategories = [...categories];
    const categoryIndex = updatedCategories.findIndex(cat => cat.id === currentCategory.id);
    
    // Safety check
    if (categoryIndex === -1) {
      console.error("Category not found");
      return;
    }
    
    if (selectedSubcategory) {
      // Toggle product in subcategory
      const subcategoryIndex = updatedCategories[categoryIndex].subcategories?.findIndex(
        sub => sub.id === selectedSubcategory.id
      );
      
      // Safety check
      if (subcategoryIndex === -1 || subcategoryIndex === undefined) {
        console.error("Subcategory not found");
        return;
      }
      
      // Ensure products array exists
      if (!updatedCategories[categoryIndex].subcategories[subcategoryIndex].products) {
        updatedCategories[categoryIndex].subcategories[subcategoryIndex].products = [];
      }
      
      updatedCategories[categoryIndex].subcategories[subcategoryIndex].products = 
        updatedCategories[categoryIndex].subcategories[subcategoryIndex].products.map(product => 
          product.id === productId 
            ? { ...product, isActive: !product.isActive } 
            : product
        );
    } else {
      // Toggle product in category
      // Ensure products array exists
      if (!updatedCategories[categoryIndex].products) {
        updatedCategories[categoryIndex].products = [];
      }
      
      updatedCategories[categoryIndex].products = 
        updatedCategories[categoryIndex].products.map(product => 
          product.id === productId 
            ? { ...product, isActive: !product.isActive } 
            : product
        );
    }
    
    setCategories(updatedCategories);
  };
  
  // Function to add a new product
  const handleAddProduct = (newProduct) => {
    const updatedCategories = [...categories];
    const categoryIndex = updatedCategories.findIndex(cat => cat.id === currentCategory.id);
    
    // Check if category exists
    if (categoryIndex === -1) {
      console.error("Category not found");
      Alert.alert("Error", "Category not found");
      return;
    }
    
    if (selectedSubcategory && newProduct.subcategory === selectedSubcategory.id) {
      // Add product to selected subcategory
      const subcategoryIndex = updatedCategories[categoryIndex].subcategories?.findIndex(
        sub => sub.id === selectedSubcategory.id
      );
      
      if (subcategoryIndex !== -1 && subcategoryIndex !== undefined) {
        // Ensure subcategory has products array
        if (!updatedCategories[categoryIndex].subcategories[subcategoryIndex].products) {
          updatedCategories[categoryIndex].subcategories[subcategoryIndex].products = [];
        }
        updatedCategories[categoryIndex].subcategories[subcategoryIndex].products.push(newProduct);
      } else {
        console.error("Subcategory not found");
        Alert.alert("Error", "Subcategory not found");
        return;
      }
    } else if (newProduct.subcategory) {
      // Add product to specified subcategory
      // Ensure subcategories array exists
      if (!updatedCategories[categoryIndex].subcategories) {
        updatedCategories[categoryIndex].subcategories = [];
      }
      
      const subcategoryIndex = updatedCategories[categoryIndex].subcategories.findIndex(
        sub => sub.id === newProduct.subcategory
      );
      
      if (subcategoryIndex !== -1) {
        // Ensure products array exists
        if (!updatedCategories[categoryIndex].subcategories[subcategoryIndex].products) {
          updatedCategories[categoryIndex].subcategories[subcategoryIndex].products = [];
        }
        updatedCategories[categoryIndex].subcategories[subcategoryIndex].products.push(newProduct);
      } else {
        console.error("Subcategory not found");
        Alert.alert("Error", "Subcategory not found");
        return;
      }
    } else {
      // Add product directly to category
      // Initialize products array if it doesn't exist
      if (!updatedCategories[categoryIndex].products) {
        updatedCategories[categoryIndex].products = [];
      }
      updatedCategories[categoryIndex].products.push(newProduct);
    }
    
    setCategories(updatedCategories);
  };
  
  // Function to add a new subcategory
  const handleAddSubcategory = (newSubcategory) => {
    const updatedCategories = [...categories];
    const categoryIndex = updatedCategories.findIndex(cat => cat.id === currentCategory.id);
    
    if (categoryIndex === -1) {
      console.error("Category not found");
      Alert.alert("Error", "Category not found");
      return;
    }
    
    // Initialize subcategories array if it doesn't exist
    if (!updatedCategories[categoryIndex].subcategories) {
      updatedCategories[categoryIndex].subcategories = [];
    }
    
    updatedCategories[categoryIndex].subcategories.push(newSubcategory);
    setCategories(updatedCategories);
  };

  // Get products to display based on selection with safety checks
  const getProductsToDisplay = () => {
    if (selectedSubcategory) {
      return selectedSubcategory.products || [];
    } else if (currentCategory) {
      return currentCategory.products || [];
    } else {
      return [];
    }
  };

  // Function to clear subcategory selection
  const clearSubcategorySelection = () => {
    setSelectedSubcategory(null);
  };

  return (
    <View style={styles.container}>
      <Header 
        title={currentCategory.name}
        onMenuPress={() => navigation.openDrawer()}
        onBackPress={() => navigation.goBack()} 
      />
      
      {/* Subcategories Section - Only render if has subcategories */}
      {hasSubcategories && (
        <View style={styles.subcategoriesContainer}>
          <Text style={styles.sectionTitle}>Subcategories</Text>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.subcategoriesScroll}
          >
            {/* "All" option to show all products */}
            <TouchableOpacity 
              style={[
                styles.subcategoryItem, 
                !selectedSubcategory && styles.selectedSubcategory
              ]} 
              onPress={clearSubcategorySelection}
            >
              <View style={styles.subcategoryImageContainer}>
                <Image 
                  source={{ uri: currentCategory.image }} 
                  style={styles.subcategoryImage} 
                />
              </View>
              <Text style={[
                styles.subcategoryName,
                !selectedSubcategory && styles.selectedSubcategoryName
              ]}>All</Text>
            </TouchableOpacity>
            
            {subcategories.map(subcategory => (
              <TouchableOpacity 
                key={subcategory.id}
                style={[
                  styles.subcategoryItem,
                  selectedSubcategory?.id === subcategory.id && styles.selectedSubcategory
                ]} 
                onPress={() => handleSubcategorySelect(subcategory)}
              >
                <View style={styles.subcategoryImageContainer}>
                  <Image 
                    source={{ uri: subcategory.image || 'https://via.placeholder.com/60' }} 
                    style={styles.subcategoryImage} 
                  />
                </View>
                <Text style={[
                  styles.subcategoryName,
                  selectedSubcategory?.id === subcategory.id && styles.selectedSubcategoryName
                ]}>{subcategory.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
      
      {/* Add Subcategory Button */}
      <TouchableOpacity 
        style={styles.addSubcategoryButton}
        onPress={() => setAddSubcategoryModalVisible(true)}
      >
        <Text style={styles.addSubcategoryText}>+ Add Subcategory</Text>
      </TouchableOpacity>
      
      {/* Products Section */}
      <View style={styles.productsContainer}>
        <Text style={styles.sectionTitle}>
          {selectedSubcategory ? selectedSubcategory.name : 'All Products'}
        </Text>
        
        <ScrollView style={styles.content}>
          {getProductsToDisplay().map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onPress={handleProductSelect}
              onToggleStatus={handleToggleProductStatus}
            />
          ))}
          
          {getProductsToDisplay().length === 0 && (
            <View style={styles.emptyStateContainer}>
              <Text style={styles.emptyStateText}>No products available</Text>
            </View>
          )}
        </ScrollView>
      </View>
      
      {/* Add Product Button */}
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => setAddProductModalVisible(true)}
      >
        <Text style={styles.emojiIcon}>➕</Text>
        <Text style={styles.addButtonText}>Add Product</Text>
      </TouchableOpacity>
      
      {/* Add Product Modal */}
      <AddProductModal 
        visible={addProductModalVisible}
        onClose={() => setAddProductModalVisible(false)}
        onSave={handleAddProduct}
        categories={categories}
        defaultCategory={currentCategory}
      />
      
      {/* Add Subcategory Modal */}
      <AddSubcategoryModal 
        visible={addSubcategoryModalVisible}
        onClose={() => setAddSubcategoryModalVisible(false)}
        onSave={handleAddSubcategory}
        category={currentCategory}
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
  subcategoriesContainer: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 5,
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    paddingHorizontal: 15,
  },
  subcategoriesScroll: {
    flexDirection: 'row',
  },
  subcategoryItem: {
    alignItems: 'center',
    marginRight: 15,
    marginLeft: 5,
    width: 80,
  },
  selectedSubcategory: {
    borderBottomWidth: 2,
    borderBottomColor: '#2e8b57',
  },
  subcategoryImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
    overflow: 'hidden',
  },
  subcategoryImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  subcategoryName: {
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
  },
  selectedSubcategoryName: {
    color: '#2e8b57',
    fontWeight: 'bold',
  },
  productsContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 15,
  },
  emptyStateContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
  },
  errorText: {
    fontSize: 16,
    color: '#d9534f',
    marginBottom: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#2e8b57',
    borderRadius: 30,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  backButton: {
    backgroundColor: '#3498db',
    borderRadius: 5,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emojiIcon: {
    fontSize: 18,
    color: '#fff',
  },
  addSubcategoryButton: {
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginHorizontal: 15,
    marginBottom: 10,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  addSubcategoryText: {
    color: '#555',
    fontSize: 14,
    fontWeight: '500',
  }
});

export default ProductList;