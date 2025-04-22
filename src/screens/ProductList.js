// screens/ProductList.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Alert,
  ActivityIndicator
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';
import ProductCard from '../components/ProductCard';
import AddProductModal from '../components/AddProductModal';
import AddSubcategoryModal from '../components/AddSubcategoryModal';

const API_URL = 'https://1291-106-200-11-198.ngrok-free.app/ecomapp';

const ProductList = ({ route }) => {
  const navigation = useNavigation();
  // Add safety checks for route params
  const { category } = route.params || {};
  
  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  const [addSubcategoryModalVisible, setAddSubcategoryModalVisible] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [subcategoriesLoading, setSubcategoriesLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subcategoriesError, setSubcategoriesError] = useState(null);
  const [productsError, setProductsError] = useState(null);
  
  // Fetch categories from the API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/categories/`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Transform API data to match our app structure
        const transformedCategories = data.map(cat => ({
          id: cat.id.toString(),  // Convert number to string to maintain consistency
          name: cat.name,
          isActive: cat.is_active,
          image: cat.image
        }));
        
        setCategories(transformedCategories);
        setError(null);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, []);
  
  // Fetch subcategories from the API based on the selected category
  useEffect(() => {
    const fetchSubcategories = async () => {
      if (!category || !category.id) return;
      
      try {
        setSubcategoriesLoading(true);
        // Fetch subcategories specific to the selected category
        const response = await fetch(`${API_URL}/subcategories/?category_id=${category.id}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Transform API data to match our app structure
        const transformedSubcategories = data.map(sub => ({
          id: sub.id.toString(),  // Convert number to string to maintain consistency
          name: sub.name,
          categoryId: sub.category_id.toString(), // Convert to string for consistency
          isActive: sub.is_active,
          image: sub.image
        }));
        
        setSubcategories(transformedSubcategories);
        setSubcategoriesError(null);
      } catch (err) {
        console.error('Error fetching subcategories:', err);
        setSubcategoriesError('Failed to load subcategories. Please try again later.');
      } finally {
        setSubcategoriesLoading(false);
      }
    };
    
    fetchSubcategories();
  }, [category]);
  
  // Fetch products based on category and subcategory selection
  useEffect(() => {
    const fetchProducts = async () => {
      if (!category || !category.id) return;
      
      try {
        setProductsLoading(true);
        // URL for API request
        let url = `${API_URL}/products/?category_id=${category.id}`;
        
        // Add subcategory filter if a subcategory is selected
        if (selectedSubcategory) {
          url += `&subcategory_id=${selectedSubcategory.id}`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Transform API data to match our app structure
        const transformedProducts = data.map(prod => ({
          id: prod.id.toString(),
          name: prod.name,
          categoryId: prod.category_id.toString(),
          subcategoryId: prod.subcategory_id ? prod.subcategory_id.toString() : null,
          isActive: prod.is_active,
          price: prod.price,
          discountPrice: prod.discount_price,
          image: prod.image
        }));
        
        setProducts(transformedProducts);
        setProductsError(null);
      } catch (err) {
        console.error('Error fetching products:', err);
        setProductsError('Failed to load products. Please try again later.');
      } finally {
        setProductsLoading(false);
      }
    };
    
    fetchProducts();
  }, [category, selectedSubcategory]);
  
  // Check if there's a valid category from route params
  if (loading) {
    return (
      <View style={styles.container}>
        <Header 
          title="Loading..."
          onMenuPress={() => navigation.openDrawer()}
          onBackPress={() => navigation.goBack()} 
        />
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#2e8b57" />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      </View>
    );
  }
  
  if (error) {
    return (
      <View style={styles.container}>
        <Header 
          title="Error"
          onMenuPress={() => navigation.openDrawer()}
          onBackPress={() => navigation.goBack()} 
        />
        <View style={styles.emptyStateContainer}>
          <Text style={styles.errorText}>{error}</Text>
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
  
  // Get subcategories for the current category
  const currentSubcategories = subcategories;
  const hasSubcategories = currentSubcategories.length > 0;
  
  // Function to handle subcategory selection
  const handleSubcategorySelect = (subcategory) => {
    setSelectedSubcategory(subcategory);
  };
  
  // Function to handle product selection
  const handleProductSelect = (product) => {
    Alert.alert("Product Selected", `You selected ${product.name}`);
  };
  
  // Function to toggle product active status
  const handleToggleProductStatus = async (productId) => {
    try {
      const productToUpdate = products.find(product => product.id === productId);
      if (!productToUpdate) return;
      
      // Update locally first for UI responsiveness
      const updatedProducts = products.map(product => 
        product.id === productId 
          ? { ...product, isActive: !product.isActive } 
          : product
      );
      setProducts(updatedProducts);
      
      // In a real implementation, you would update on the server as well:
      // const response = await fetch(`${API_URL}/products/${productId}/`, {
      //   method: 'PATCH',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({ is_active: !productToUpdate.isActive })
      // });
      // if (!response.ok) throw new Error('Failed to update product status');
    } catch (err) {
      console.error('Error updating product:', err);
      Alert.alert('Error', 'Failed to update product status');
    }
  };
  
  // Function to add a new product
  const handleAddProduct = async (newProduct) => {
    try {
      // For demonstration, we're adding locally, but in a real app you'd POST to the API
      const productId = `prod_${Date.now()}`;
      
      const productToAdd = {
        ...newProduct,
        id: productId,
        categoryId: currentCategory.id,
        subcategoryId: newProduct.subcategoryId || null
      };
      
      setProducts([...products, productToAdd]);
      
      // In real implementation, you would add to the server:
      // const response = await fetch(`${API_URL}/products/`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     name: newProduct.name,
      //     category_id: currentCategory.id,
      //     subcategory_id: newProduct.subcategoryId || null,
      //     is_active: newProduct.isActive,
      //     price: newProduct.price,
      //     discount_price: newProduct.discountPrice,
      //     image: newProduct.image
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to add product');
      // const data = await response.json();
      // setProducts([...products, transformProductFromAPI(data)]);
    } catch (err) {
      console.error('Error adding product:', err);
      Alert.alert('Error', 'Failed to add product');
    }
  };
  
  // Function to add a new subcategory
  const handleAddSubcategory = async (newSubcategory) => {
    try {
      // For demonstration, we're adding locally, but in a real app you'd POST to the API
      const subcategoryId = `sub_${Date.now()}`;
      
      const subcategoryToAdd = {
        ...newSubcategory,
        id: subcategoryId,
        categoryId: currentCategory.id
      };
      
      setSubcategories([...subcategories, subcategoryToAdd]);
      
      // In real implementation, you would add to the server:
      // const response = await fetch(`${API_URL}/subcategories/`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     name: newSubcategory.name,
      //     category_id: currentCategory.id,
      //     is_active: newSubcategory.isActive,
      //     image: newSubcategory.image
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to add subcategory');
      // const data = await response.json();
      // setSubcategories([...subcategories, transformSubcategoryFromAPI(data)]);
    } catch (err) {
      console.error('Error adding subcategory:', err);
      Alert.alert('Error', 'Failed to add subcategory');
    }
  };

  // Function to clear subcategory selection
  const clearSubcategorySelection = () => {
    setSelectedSubcategory(null);
  };

  // Default subcategory image fallback
  const getSubcategoryImage = (subcategory) => {
    if (!subcategory.image) return 'https://via.placeholder.com/60?text=' + encodeURIComponent(subcategory.name);
    
    // Format the image URL correctly if it's a relative path from the server
    if (subcategory.image.startsWith('/media')) {
      return `https://1291-106-200-11-198.ngrok-free.app${subcategory.image}`;
    }
    
    return subcategory.image;
  };

  return (
    <View style={styles.container}>
      <Header 
        title={currentCategory.name}
        onMenuPress={() => navigation.openDrawer()}
        onBackPress={() => navigation.goBack()} 
      />
      
      {/* Show subcategories error if any */}
      {subcategoriesError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{subcategoriesError}</Text>
        </View>
      )}
      
      {/* Subcategories Loading State */}
      {subcategoriesLoading ? (
        <View style={styles.subcategoriesContainer}>
          <Text style={styles.sectionTitle}>Subcategories</Text>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#2e8b57" />
            <Text style={styles.smallLoadingText}>Loading subcategories...</Text>
          </View>
        </View>
      ) : (
        /* Subcategories Section - Only render if has subcategories */
        hasSubcategories && (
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
                    source={{ uri: currentCategory.image || 'https://via.placeholder.com/60?text=All' }} 
                    style={styles.subcategoryImage} 
                  />
                </View>
                <Text style={[
                  styles.subcategoryName,
                  !selectedSubcategory && styles.selectedSubcategoryName
                ]}>All</Text>
              </TouchableOpacity>
              
              {currentSubcategories.map(subcategory => (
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
                      source={{ uri: getSubcategoryImage(subcategory) }} 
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
        )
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
        
        {productsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2e8b57" />
            <Text style={styles.loadingText}>Loading products...</Text>
          </View>
        ) : (
          <ScrollView style={styles.content}>
            {productsError ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{productsError}</Text>
              </View>
            ) : (
              products.length > 0 ? (
                products.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onPress={handleProductSelect}
                    onToggleStatus={handleToggleProductStatus}
                  />
                ))
              ) : (
                <View style={styles.emptyStateContainer}>
                  <Text style={styles.emptyStateText}>No products available</Text>
                </View>
              )
            )}
          </ScrollView>
        )}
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
        subcategories={currentSubcategories}
        selectedSubcategory={selectedSubcategory}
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
  errorContainer: {
    padding: 20,
    alignItems: 'center',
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
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  smallLoadingText: {
    marginTop: 5,
    fontSize: 14,
    color: '#777',
  },
  errorBanner: {
    padding: 10,
    backgroundColor: '#ffecec',
    borderWidth: 1,
    borderColor: '#f5c6cb',
    marginBottom: 5,
  },
  errorBannerText: {
    color: '#721c24',
    fontSize: 14,
    textAlign: 'center',
  }
});

export default ProductList;