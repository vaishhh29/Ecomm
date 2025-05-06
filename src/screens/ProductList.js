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
import AddProductModal from '../models/AddProductModal';
import AddSubcategoryModal from '../models/AddSubcategoryModal';

// Fix API URL to be consistent throughout the code
const API_URL = 'https://api.capture360.ai/ecomapp';

const ProductList = ({ route }) => {
  const navigation = useNavigation();
  // Add safety checks for route params
  const { category } = route.params || {};
  
  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  const [addSubcategoryModalVisible, setAddSubcategoryModalVisible] = useState(false);
  const [selectedParentSubcategory, setSelectedParentSubcategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [parentSubcategories, setParentSubcategories] = useState([]);
  const [childSubcategories, setChildSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [parentSubcategoriesLoading, setParentSubcategoriesLoading] = useState(true);
  const [childSubcategoriesLoading, setChildSubcategoriesLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [parentSubcategoriesError, setParentSubcategoriesError] = useState(null);
  const [childSubcategoriesError, setChildSubcategoriesError] = useState(null);
  const [productsError, setProductsError] = useState(null);
  const [childSubcategoryImages, setChildSubcategoryImages] = useState({});

  
  const DEFAULT_IMAGE = 'https://via.placeholder.com/150'; // Default image URL
  // Debug logging for route params
  useEffect(() => {
    console.log("Route params received:", route.params);
    console.log("Current category:", category);
  }, [route.params, category]);
  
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
  
  // Fetch parent subcategories (parent_subcategory_id is null)
  useEffect(() => {
    const fetchParentSubcategories = async () => {
      if (!category || !category.id) return;
      
      try {
        setParentSubcategoriesLoading(true);
        // Fix API URL to be consistent
        const response = await fetch(`${API_URL}/subcategories/?category_id=${category.id}&parent_subcategory_id=null`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log(`Fetched parent subcategories for category ${category.id}:`, data);
        
        // Transform API data to match our app structure
        const transformedSubcategories = data.map(sub => ({
          id: sub.id.toString(),
          name: sub.name,
          categoryId: sub.category_id.toString(),
          isActive: sub.is_active,
          image: sub.image,
          parentSubcategoryId: sub.parent_subcategory_id ? sub.parent_subcategory_id.toString() : null,
          parentSubcategory: sub.parent_subcategory
        }));
        
        setParentSubcategories(transformedSubcategories);
        setParentSubcategoriesError(null);
      } catch (err) {
        console.error('Error fetching parent subcategories:', err);
        setParentSubcategoriesError('Failed to load parent subcategories. Please try again later.');
      } finally {
        setParentSubcategoriesLoading(false);
      }
    };
    
    fetchParentSubcategories();
  }, [category]);

  const fetchChildSubcategoryImage = async (subcategoryId) => {
    try {
      const response = await fetch(`${API_URL}/products/${subcategoryId}/images/`);
      if (!response.ok) throw new Error(`Failed to fetch image for subcategory ${subcategoryId}`);
  
      const data = await response.json();
      // Assume your API returns an array of images — update if the structure is different
      if (Array.isArray(data) && data.length > 0) {
        return data[0].image?.startsWith('/media') 
          ? `https://api.capture360.ai${data[0].image}`
          : data[0].image;
      }
    } catch (err) {
      console.warn(err.message);
    }
    return DEFAULT_IMAGE;
  };
  // Fetch child subcategories when a parent subcategory is selected
  useEffect(() => {
    const fetchChildSubcategories = async () => {
      if (!selectedParentSubcategory) {
        setChildSubcategories([]);
        return;
      }
  
      try {
        setChildSubcategoriesLoading(true);
        const response = await fetch(`${API_URL}/subcategories/?category_id=${category.id}&parent_subcategory_id=${selectedParentSubcategory.id}`);
  
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
  
        const data = await response.json();
        console.log(`Fetched child subcategories for parent ${selectedParentSubcategory.id}:`, data);
  
        // Transform API data to include valid image URLs
        const transformedChildSubcategories = data.map(sub => {
          const imageUrl = sub.image
            ? (sub.image.startsWith('/media') 
                ? `https://api.capture360.ai${sub.image}` 
                : sub.image)
            : DEFAULT_IMAGE; // Use fallback if no image is provided
  
          return {
            id: sub.id.toString(),
            name: sub.name,
            categoryId: sub.category_id.toString(),
            isActive: sub.is_active,
            image: imageUrl, // Ensure the image URL is valid
            parentSubcategoryId: sub.parent_subcategory_id ? sub.parent_subcategory_id.toString() : null,
            parentSubcategory: sub.parent_subcategory
          };
        });
  
        setChildSubcategories(transformedChildSubcategories);
        setChildSubcategoriesError(null);
      } catch (err) {
        console.error('Error fetching child subcategories:', err);
        setChildSubcategoriesError('Failed to load child subcategories. Please try again later.');
      } finally {
        setChildSubcategoriesLoading(false);
      }
    };
  
    fetchChildSubcategories();
  }, [selectedParentSubcategory]);
  
  // Fetch products based on selected subcategory - FIXED VERSION
  useEffect(() => {
    const fetchProducts = async () => {
      if (!category || !category.id || !selectedSubcategory) {
        setProducts([]);
        return;
      }
      
      try {
        setProductsLoading(true);
        // Fix API URL to be consistent and ensure we're using the correct category ID
        let url = `${API_URL}/products/?category_id=${category.id}&subcategory_id=${selectedSubcategory.id}`;
        console.log("Fetching products with URL:", url);
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log(`Fetched products for category ${category.id}, subcategory ${selectedSubcategory.id}:`, data);
        
        // Fetch images for each product
    const transformedProducts = await Promise.all(
      data.map(async (prod) => {
        let imageUrl = prod.image; // Default image URL
        if (!imageUrl) {
          // Fetch product images from the API
          const imageResponse = await fetch(`${API_URL}/products/${prod.id}/images/`);
          if (imageResponse.ok) {
            const imageData = await imageResponse.json();
            if (Array.isArray(imageData) && imageData.length > 0) {
              imageUrl = imageData[0].image.startsWith('/media')
                ? `https://api.capture360.ai${imageData[0].image}`
                : imageData[0].image;
            }
          }
        }

        return {
          id: prod.id ? prod.id.toString() : "",
          name: prod.name || "",
          categoryId: prod.category_id ? prod.category_id.toString() : "",
          subcategoryId: prod.subcategory_id ? prod.subcategory_id.toString() : null,
          isActive: Boolean(prod.is_active),
          price: prod.price || 0,
          discountPrice: prod.discount_price || 0,
          image: imageUrl || DEFAULT_IMAGE, // Use fallback if no image is found
        };
      })
    );

        console.log("Transformed products:", transformedProducts);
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
  
  // Handle parent subcategory selection
  const handleParentSubcategorySelect = (subcategory) => {
    console.log("Selected parent subcategory:", subcategory);
    setSelectedParentSubcategory(subcategory === selectedParentSubcategory ? null : subcategory);
    setSelectedSubcategory(null); // Clear child subcategory selection when parent changes
    setChildSubcategories([]); // Clear child subcategories when parent changes
  };
  
  // Handle child subcategory selection
  const handleChildSubcategorySelect = (subcategory) => {
    console.log("Selected child subcategory:", subcategory);
    setSelectedSubcategory(subcategory === selectedSubcategory ? null : subcategory);
  };
  
  // Function to go back to parent subcategory selection
  const handleBackToParentSelection = () => {
    setSelectedParentSubcategory(null);
    setSelectedSubcategory(null);
    setChildSubcategories([]);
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
      
      // Update locally for UI responsiveness
      const updatedProducts = products.map(product => 
        product.id === productId 
          ? { ...product, isActive: !product.isActive } 
          : product
      );
      setProducts(updatedProducts);
      
      // In real implementation, update on the server as well
      // Add API call here to update product status on server
    } catch (err) {
      console.error('Error updating product:', err);
      Alert.alert('Error', 'Failed to update product status');
    }
  };
  
  // Function to add a new product
  const handleAddProduct = async (newProduct) => {
    try {
      const productId = `prod_${Date.now()}`;
      
      const productToAdd = {
        ...newProduct,
        id: productId,
        categoryId: category.id,
        subcategoryId: selectedSubcategory.id || null
      };
      
      setProducts([...products, productToAdd]);
      
      // In real implementation, add to server
      // Add API call here to add product to server
    } catch (err) {
      console.error('Error adding product:', err);
      Alert.alert('Error', 'Failed to add product');
    }
  };
  
  // Function to add a new subcategory
  const handleAddSubcategory = async (newSubcategory) => {
    try {
      const subcategoryId = `sub_${Date.now()}`;
      
      const subcategoryToAdd = {
        ...newSubcategory,
        id: subcategoryId,
        categoryId: category.id,
        parentSubcategoryId: selectedParentSubcategory ? selectedParentSubcategory.id : null
      };
      
      if (selectedParentSubcategory) {
        // Add to child subcategories
        setChildSubcategories([...childSubcategories, subcategoryToAdd]);
      } else {
        // Add to parent subcategories
        setParentSubcategories([...parentSubcategories, subcategoryToAdd]);
      }
      
      // In real implementation, add to server
      // Add API call here to add subcategory to server
    } catch (err) {
      console.error('Error adding subcategory:', err);
      Alert.alert('Error', 'Failed to add subcategory');
    }
  };

  const getSubcategoryImage = (subcategory) => {
    const imageUrl = subcategory.image
      ? (subcategory.image.startsWith('/media') 
          ? `https://api.capture360.ai${subcategory.image}` 
          : subcategory.image)
      : DEFAULT_IMAGE;
  
    return imageUrl;
  };

  const getChildSubcategoryImage = (childSubcategory) => {
    const imageUrl = childSubcategory.image
      ? (childSubcategory.image.startsWith('/media') 
          ? `https://api.capture360.ai${childSubcategory.image}` 
          : childSubcategory.image)
      : `https://api.capture360.ai/ecomapp/products/${childSubcategory.id}/images/`; // Fallback
  
    console.log("Child Subcategory Image URL:", imageUrl); // Debugging
  return imageUrl;
  };
  
  
  if (loading) {
    return (
      <View style={styles.container}>
        <Header 
          title="Loading..."
          onMenuPress={() => navigation.openDrawer()}
          onBackPress={() => navigation.goBack()}
          showBackButton={true}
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
          showBackButton={true}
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
          showBackButton={true}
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

  // Find the current category from categories array
  const currentCategory = categories.find(cat => cat.id === category.id) || category;

  // Determine if we're in a subcategory or not
  const isInSubcategory = selectedParentSubcategory !== null;

  return (
    <View style={styles.container}>
      <Header 
        title={currentCategory.name}
        onMenuPress={() => navigation.openDrawer()}
        onBackPress={() => navigation.goBack()}
        showBackButton={true} // Always show back button for better navigation
      />
      
      {/* Main ScrollView to contain all content */}
      <ScrollView style={styles.mainScroll}>
        {/* Parent Subcategories Section - Only show when no parent is selected */}
        {!selectedParentSubcategory && (
          <View style={styles.subcategoriesSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => {
                  setSelectedParentSubcategory(null); // Adding at parent level
                  setAddSubcategoryModalVisible(true);
                }}
              >
                <Text style={styles.addButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>
            
            {parentSubcategoriesLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#2e8b57" />
                <Text style={styles.smallLoadingText}>Loading categories...</Text>
              </View>
            ) : parentSubcategoriesError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{parentSubcategoriesError}</Text>
              </View>
            ) : parentSubcategories.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No categories available for {currentCategory.name}</Text>
              </View>
            ) : (
              <ScrollView 
                showsVerticalScrollIndicator={false}
                style={styles.VerticalScroll}
                contentContainerStyle={styles.scrollContentContainer}
              >
                {parentSubcategories.map(subcategory => (
                  <TouchableOpacity 
                    key={subcategory.id}
                    style={styles.subcategoryItem1} 
                    onPress={() => handleParentSubcategorySelect(subcategory)}
                  >
                    <View style={styles.subcategoryImageContainer1}>
                      <Image 
                        source={{ uri: getSubcategoryImage(subcategory) }} 
                        style={styles.subcategoryImage1} 
                      />
                    </View>
                    <Text style={styles.subcategoryName1}>{subcategory.name}</Text>
                    
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}
        
        {/* Child Subcategories Section - Only show when parent subcategory is selected */}
        {selectedParentSubcategory && (
          <View style={styles.subcategoriesSection}>
            <View style={styles.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>

                <Text style={styles.sectionTitle}>
                  {selectedParentSubcategory.name}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setAddSubcategoryModalVisible(true)}
              >
                <Text style={styles.addButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>
            
            {childSubcategoriesLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#2e8b57" />
                <Text style={styles.smallLoadingText}>Loading subcategories...</Text>
              </View>
            ) : childSubcategoriesError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{childSubcategoriesError}</Text>
              </View>
            ) : childSubcategories.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No subcategories available for {selectedParentSubcategory.name}</Text>
              </View>
            ) : (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.horizontalScroll}
              >
                {childSubcategories.map(subcategory => (
                  <TouchableOpacity 
                    key={subcategory.id}
                    style={[
                      styles.subcategoryItem, 
                      selectedSubcategory?.id === subcategory.id && styles.selectedSubcategory
                    ]} 
                    onPress={() => handleChildSubcategorySelect(subcategory)}
                  >
                    <View style={styles.subcategoryImageContainer}>
                    <Image 
                       source={{ uri: subcategory.image }} 
                       style={styles.subcategoryImage} 
                       onLoad={() => console.log("Image Loaded Successfully:", subcategory.image)}
                       onError={(error) => console.log("Image Load Error:", error.nativeEvent.error)} // Log errors if the image fails to load
                     />
                    </View>
                    <Text style={[
                      styles.subcategoryName,
                      selectedSubcategory?.id === subcategory.id && styles.selectedSubcategoryName
                    ]}>{subcategory.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}
        
        {/* Products Section - Only show when a child subcategory is selected */}
        {selectedSubcategory && (
          <View style={styles.productsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {selectedSubcategory.name} - Products
              </Text>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setAddProductModalVisible(true)}
              >
                <Text style={styles.addButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>
            
            {productsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2e8b57" />
                <Text style={styles.loadingText}>Loading products...</Text>
              </View>
            ) : productsError ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{productsError}</Text>
              </View>
            ) : products.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No products available for {selectedSubcategory.name}</Text>
              </View>
            ) : (
              <View style={styles.productListContainer}>
                {products.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onPress={handleProductSelect}
                    onToggleStatus={handleToggleProductStatus}
                  />
                ))}
              </View>
            )}
          </View>
        )}
        
        {/* Empty State Instruction Messages */}
        {!selectedParentSubcategory && parentSubcategories.length > 0 && (
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>Please select a category to continue</Text>
          </View>
        )}
        
        {selectedParentSubcategory && !selectedSubcategory && childSubcategories.length > 0 && (
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>Please select a subcategory to view products</Text>
          </View>
        )}
      </ScrollView>
      
      {/* Add Product Floating Button - Only show when viewing products */}
      {selectedSubcategory && (
        <TouchableOpacity 
          style={styles.floatingAddButton} 
          onPress={() => setAddProductModalVisible(true)}
        >
          <Text style={styles.floatingAddButtonText}>+</Text>
        </TouchableOpacity>
      )}
      
      {/* Add Product Modal */}
      <AddProductModal 
        visible={addProductModalVisible}
        onClose={() => setAddProductModalVisible(false)}
        onSave={handleAddProduct}
        categories={categories}
        defaultCategory={currentCategory}
        subcategories={childSubcategories}
        selectedSubcategory={selectedSubcategory}
      />
      
      {/* Add Subcategory Modal */}
      <AddSubcategoryModal 
        visible={addSubcategoryModalVisible}
        onClose={() => setAddSubcategoryModalVisible(false)}
        onSave={handleAddSubcategory}
        category={currentCategory}
        parentSubcategory={selectedParentSubcategory}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mainScroll: {
    flex: 1,
  },
  subcategoriesSection: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  productsSection: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  backIconButton: {
    marginRight: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
  },
  addButtonText: {
    fontSize: 12,
    color: '#2e8b57',
    fontWeight: '500',
  },
  horizontalScroll: {
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  subcategoryItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 80,
    paddingVertical: 5,
  },
  selectedSubcategory: {
    backgroundColor: '#f0fff0',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2e8b57',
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
  productListContainer: {
    paddingBottom: 20,
  },
  emptyStateContainer: {
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#d9534f',
    textAlign: 'center',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorBanner: {
    padding: 10,
    backgroundColor: '#ffecec',
    borderWidth: 1,
    borderColor: '#f5c6cb',
    marginHorizontal: 15,
    borderRadius: 5,
  },
  errorBannerText: {
    color: '#721c24',
    fontSize: 14,
    textAlign: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  loadingContainer: {
    padding: 15,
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
  instructionContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fff',
    marginVertical: 10,
    borderRadius: 5,
    marginHorizontal: 15,
    borderWidth: 1,
    borderColor: '#eee',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center'
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#2e8b57',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  floatingAddButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  VerticalScroll: {
    flexGrow: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
    backgroundColor: '#fafafa',
  },
  scrollContentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  subcategoryItem1: {
    width: '48%', // two cards per row with space between
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  subcategoryImageContainer1: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  subcategoryImage1: {
    width: 60,
    height: 60,
    borderRadius: 30,
    resizeMode: 'cover',
  },
  subcategoryName1: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
});

export default ProductList;