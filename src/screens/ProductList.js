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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

// Fix API URL to be consistent throughout the code
const API_URL = 'https://39946e6edbbb.ngrok-free.app/ecomapp';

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
  const { user, loading: authLoading } = useAuth();

  
  
  console.log("User from AuthContext:", user); // Debugging log
  
  const DEFAULT_IMAGE = 'https://via.placeholder.com/150'; // Default image URL
  const API_URL_PRO = 'https://39946e6edbbb.ngrok-free.app/ecomapp/profiles/';

  // Debug logging for route params
  useEffect(() => {
    console.log("Route params received:", route.params);
    console.log("Current category:", category);
  }, [route.params, category]);

  useEffect(() => {
    if (!authLoading) {
      fetchUserProfile();
    }
  }, [authLoading]);
  
 const fetchUserProfile = async () => {
  try {
    if (!user) {
      console.log("User not authenticated.");
      return;
    }

    console.log("Logged-in User:", user);

    const response = await fetch(`${API_URL}/profiles/`);
    const profiles = await response.json();

    if (!Array.isArray(profiles)) {
      console.error("Invalid profile data");
      return;
    }

    console.log("All Profiles:", profiles);

    // ⭐ Correct Matching (Phone or Email)
    let matchedProfile = profiles.find(
      profile =>
        profile.phone_number?.toString() === user.mobile?.toString() ||
        profile.email?.toLowerCase() === user.username?.toLowerCase()
    );

    if (matchedProfile) {
      console.log("Matched Profile:", matchedProfile);
      // setUserProfile(matchedProfile); // store to use when adding products
    } else {
      console.log("No matching profile found for logged user");
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
  }
};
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
          id: cat.id,  // Convert number to string to maintain consistency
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

  const fetchProfileData = async () => {
    try {
      const response = await fetch(API_URL_PRO);
      const data = await response.json(); // parse JSON response
      console.log("Profile Data:", data); // Debugging log
    } catch (error) {
      console.error("Error fetching profile data:", error);
    }
  };
  
  // Call the function somewhere in your component, e.g. inside useEffect
  useEffect(() => {
    fetchProfileData();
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
          id: sub.id,
          name: sub.name,
          categoryId: sub.category_id,
          isActive: sub.is_active,
          image: sub.image,
          parentSubcategoryId: sub.parent_subcategory_id ? sub.parent_subcategory_id : null,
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
          ? `https://39946e6edbbb.ngrok-free.app${data[0].image}`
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
                ? `https://39946e6edbbb.ngrok-free.app${sub.image}` 
                : sub.image)
            : DEFAULT_IMAGE; // Use fallback if no image is provided
  
          return {
            id: sub.id,
            name: sub.name,
            categoryId: sub.category_id,
            isActive: sub.is_active,
            image: imageUrl, // Ensure the image URL is valid
            parentSubcategoryId: sub.parent_subcategory_id ? sub.parent_subcategory_id : null,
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
// Fetch products based on selected subcategory - FIXED VERSION
// Fetch products based on selected subcategory - FIXED VERSION

// useEffect(() => {
//   const fetchProducts = async () => {
//     if (!category || !category.id) {
//       setProducts([]);
//       return;
//     }

//     try {
//       setProductsLoading(true);
//       // Fetch products for the selected category or subcategory
//       const url = selectedSubcategory
//         ? `${API_URL}/products/?category_id=${category.id}&subcategory_id=${selectedSubcategory.id}`
//         : selectedParentSubcategory
//         ? `${API_URL}/products/?category_id=${category.id}&parent_subcategory_id=${selectedParentSubcategory.id}`
//         : `${API_URL}/products/?category_id=${category.id}`;
//       console.log("Fetching products with URL:", url);

//       const response = await fetch(url);

//       if (!response.ok) {
//         throw new Error(`HTTP error! Status: ${response.status}`);
//       }

//       const data = await response.json();
//       console.log(`Fetched products for category ${category.id}:`, data);

//       // Transform the product data
//       const transformedProducts = data.map(prod => {
//         // Construct the full image URL
//         const imageUrl = prod.image
//           ? `https://39946e6edbbb.ngrok-free.app${prod.image}`
//           : DEFAULT_IMAGE; // Use fallback if no image is found

//         return {
//           id: prod.id ? prod.id : "",
//           name: prod.name || "",
//           categoryId: prod.category_id ? prod.category_id : "",
//           subcategoryId: prod.subcategory_id ? prod.subcategory_id : null,
//           isActive: Boolean(prod.is_active),
//           price: prod.price || 0,
//           discountPrice: prod.discount_price || 0,
//           image: imageUrl,
//         };
//       });

//       console.log("Transformed products:", transformedProducts);
//       setProducts(transformedProducts);
//       setProductsError(null);
//     } catch (err) {
//       console.error('Error fetching products:', err);
//       setProductsError('Failed to load products. Please try again later.');
//     } finally {
//       setProductsLoading(false);
//     }
//   };

//   fetchProducts();
// }, [category, selectedParentSubcategory, selectedSubcategory]);

useEffect(() => {
  const fetchProducts = async () => {
    if (!category || !category.id) {
      setProducts([]);
      return;
    }

    try {
      setProductsLoading(true);

      // ✅ Always fetch by category only
      const url = `${API_URL}/products/?category_id=${category.id}`;
      console.log("Fetching products with URL:", url);

      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

      const data = await response.json();
      console.log("All products:", data);

      let filtered = data;

      // ✅ 1. If CHILD subcategory is selected
      if (selectedSubcategory) {
        filtered = data.filter(
          item => String(item.subcategory_id) === String(selectedSubcategory.id)
        );
      }

      // ✅ 2. If only PARENT subcategory is selected
      else if (selectedParentSubcategory) {
        const childIds = childSubcategories.map(c => String(c.id));

        filtered = data.filter(item =>
          childIds.includes(String(item.subcategory_id))
        );
      }

      // ✅ 3. If only CATEGORY selected → no extra filter needed

      const transformedProducts = filtered.map(prod => {
        const imageUrl = prod.image
          ? `https://39946e6edbbb.ngrok-free.app${prod.image}`
          : DEFAULT_IMAGE;

        return {
          id: prod.id || "",
          name: prod.name || "",
          categoryId: prod.category_id || "",
          subcategoryId: prod.subcategory_id || null,
          isActive: Boolean(prod.is_active),
          price: prod.price || 0,
          discountPrice: prod.discount_price || 0,
          image: imageUrl,
        };
      });

      console.log("✅ Final filtered products:", transformedProducts);
      setProducts(transformedProducts);
      setProductsError(null);

    } catch (err) {
      console.error("❌ Error fetching products:", err);
      setProductsError("Failed to load products.");
    } finally {
      setProductsLoading(false);
    }
  };

  fetchProducts();
}, [
  category,
  selectedParentSubcategory,
  selectedSubcategory,
  childSubcategories
]);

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
    navigation.navigate('ProductVariants', {
      product: product
    });
  };
  
  // Function to toggle product active status
  const handleToggleProductStatus = async (productId) => {
    try {
      const productToUpdate = products.find(product => product.id === productId);
      if (!productToUpdate) return;
      
      // Update locally for UI responsiveness
      const updatedProducts = products.map(product => 
        product.id === productId 
          ? { ...product, isActive: !product.isActive} 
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
      if (!user || !user.id) {
        throw new Error('User not authenticated.');
      }
  
      // Step 1: Fetch all profiles
      const profileResponse = await fetch(`${API_URL}/profiles/`);
      const profiles = await profileResponse.json();
      console.log('All Profiles:', profiles);
  
      if (!Array.isArray(profiles)) {
        throw new Error('Invalid profile data received from server.');
      }
  
      // ✅ Step 2: Match user based on phone number or email
      const userProfile = profiles.find(profile => {
      const profilePhone = profile.phone_number?.toString()?.trim();
      const userPhone = user.mobile?.toString()?.trim();
    
      const profileEmail = profile.email?.toLowerCase()?.trim();
      const userEmail = user.username?.toLowerCase()?.trim();
    
      return profilePhone === userPhone || profileEmail === userEmail;
      });
      
  
      console.log('Matched User Profile:', userProfile);
      console.log("🔍 Auth User:", user);
      console.log("🔍 First Profile:", profiles[0]);

  
      const safeProfile = userProfile || profiles[0];
      console.log('Safe Profile:', safeProfile);
  
      const { shop_name: shop, id: shop_id } = safeProfile;
  
      if (!shop || !shop_id) {
        throw new Error('Shop data missing in user profile.');
      }
  
      // Step 3: Build product object
      const productId = `prod_${Date.now()}`;
      const productToAdd = {
        ...newProduct,
        // id: productId,
        shop,
        shop_id,
        category_id: category.id,
        subcategory_id: selectedSubcategory ? selectedSubcategory.id : null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
  
      console.log('Product to Add:', productToAdd);
  
      // Step 4: Send product to the server
      const formData = new FormData();

      Object.keys(productToAdd).forEach(key => {
        if (productToAdd[key] !== null && productToAdd[key] !== undefined) {
          formData.append(key, productToAdd[key]);
        }
      });
      
      const response = await fetch(`${API_URL}/products/`, {
        method: 'POST',
        body: formData,
      });
      
  
      const responseData = await response.json();
      console.log('Server Response:', responseData);
  
      if (!response.ok) {
        throw new Error(`Failed to add product: ${responseData.message || response.statusText}`);
      }
  
      // Step 5: Update local list
      setProducts((prevProducts) => [...prevProducts, productToAdd]);
      Alert.alert('Success', 'Product added successfully!');
  
    } catch (err) {
      console.error('Error adding product:', err);
      Alert.alert('Error', err.message || 'Failed to add product');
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
          ? `https://39946e6edbbb.ngrok-free.app${subcategory.image}` 
          : subcategory.image)
      : DEFAULT_IMAGE;
  
    return imageUrl;
  };

  const getChildSubcategoryImage = (childSubcategory) => {
    const imageUrl = childSubcategory.image
      ? (childSubcategory.image.startsWith('/media') 
          ? `https://39946e6edbbb.ngrok-free.app${childSubcategory.image}` 
          : childSubcategory.image)
      : `https://39946e6edbbb.ngrok-free.app/ecomapp/products/${childSubcategory.id}/images/`; // Fallback
  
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
                <TouchableOpacity
                     style={styles.addButton}
                     onPress={() => {
                       setSelectedParentSubcategory(null); // Adding at parent level
                       setAddSubcategoryModalVisible(true);
                     }}
                   >
                     <Text style={styles.addButtonText}>Add New Category</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView 
                showsVerticalScrollIndicator={false}
                style={styles.horizontalScroll}
                contentContainerStyle={styles.scrollContentContainer}
              >
                 {parentSubcategories.map((subcategory) => (
                    <TouchableOpacity
                      key={subcategory.id}
                      style={styles.subcategoryItem}
                      onPress={() => handleParentSubcategorySelect(subcategory)}
                    >
                      <View style={styles.subcategoryImageContainer}>
                        <Image
                          source={{ uri: getSubcategoryImage(subcategory) }}
                          style={styles.subcategoryImage}
                        />
                      </View>
                      <Text style={styles.subcategoryName}>{subcategory.name}</Text>
                    </TouchableOpacity>
                  ))}                
              </ScrollView>
            )}
            {/* Product List Section */}
<View style={styles.productsSection}>
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>Products</Text>
    <TouchableOpacity
      style={styles.addButton}
      onPress={() => setAddProductModalVisible(true)} // Open Add Product Modal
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
      <Text style={styles.emptyStateText}>
        No products available for {currentCategory.name}
      </Text>
    </View>
  ) : (
    <ScrollView
      style={styles.verticalScroll} // Add vertical scrolling for products
      contentContainerStyle={styles.scrollContentContainer}
    >
      {products.map((product) => (
        <TouchableOpacity
          key={product.id}
          style={styles.subcategoryItem1} // Use provided styles for product items
          onPress={() => handleProductSelect(product)}
          onToggleStatus={handleToggleProductStatus}
        >
          <View style={styles.subcategoryImageContainer1}>
            <Image
              source={{ uri: product.image }}
              style={styles.subcategoryImage1}
            />
          </View>
          <Text style={styles.subcategoryName1}>{product.name}</Text>
          
        </TouchableOpacity>
      ))}
    </ScrollView>
  )}
</View>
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
  scrollContentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  verticalScroll: {
    flexGrow: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
    backgroundColor: '#fafafa',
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