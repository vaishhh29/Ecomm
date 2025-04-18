// screens/ProductList.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

// Product Card Component
const ProductCard = ({ product, onPress, onToggleStatus }) => {
  return (
    <TouchableOpacity style={styles.productCard} onPress={() => onPress(product)}>
      <View style={styles.productInfo}>
        <Image 
          source={{ uri: product.image || 'https://via.placeholder.com/50' }} 
          style={styles.productImage} 
        />
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.discountPrice}>₹{product.discountPrice}</Text>
            <Text style={styles.originalPrice}>₹{product.price}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.productStatus}
        onPress={(e) => {
          e.stopPropagation(); // Prevent triggering the card's onPress
          onToggleStatus(product.id);
        }}
      >
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: product.isActive ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {product.isActive ? 'Active' : 'Inactive'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// Add Product Modal Component
const AddProductModal = ({ visible, onClose, onSave, categories, defaultCategory }) => {
  const [productName, setProductName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [category, setCategory] = useState(defaultCategory?.id || '');
  const [subcategory, setSubcategory] = useState('');
  const [subcategoryModalVisible, setSubcategoryModalVisible] = useState(false);
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [description, setDescription] = useState('');

  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500&auto=format', label: 'Apple' },
    { id: 2, url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format', label: 'Banana' },
    { id: 3, url: 'https://images.unsplash.com/photo-1592924357229-a41f1e32e3db?w=500&auto=format', label: 'Tomato' },
    { id: 4, url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format', label: 'Potato' },
    { id: 5, url: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=500&auto=format', label: 'Pineapple' },
    { id: 6, url: 'https://images.unsplash.com/photo-1601876819102-99560f772713?w=500&auto=format', label: 'Carrot' },
    { id: 7, url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&auto=format', label: 'Broccoli' },
    { id: 8, url: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=500&auto=format', label: 'Lettuce' }
  ];

  // Get subcategories for the selected category
  const getSubcategories = () => {
    const selectedCategory = categories.find(cat => cat.id === category);
    return selectedCategory?.subcategories || [];
  };

  const resetForm = () => {
    setProductName('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
    setCategory(defaultCategory?.id || '');
    setSubcategory('');
    setOriginalPrice('');
    setDiscountPrice('');
    setDescription('');
  };

  const handleSave = () => {
    if (!productName.trim()) {
      Alert.alert("Error", "Please enter a product name");
      return;
    }

    if (!image && !imageUrl) {
      Alert.alert("Error", "Please select or enter an image URL");
      return;
    }

    if (!category) {
      Alert.alert("Error", "Please select a category");
      return;
    }

    if (!originalPrice) {
      Alert.alert("Error", "Please enter the original price");
      return;
    }

    onSave({
      id: Date.now().toString(),
      name: productName,
      isActive,
      image: image || imageUrl,
      category,
      subcategory,
      price: parseFloat(originalPrice),
      discountPrice: discountPrice ? parseFloat(discountPrice) : parseFloat(originalPrice),
      description
    });
    
    resetForm();
    onClose();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleSelectImage = (selectedImage) => {
    setImage(selectedImage.url);
    setImageModalVisible(false);
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory.id);
    setCategoryModalVisible(false);
    // Clear subcategory when category changes
    setSubcategory('');
  };

  const handleSubcategorySelect = (selectedSubcategory) => {
    setSubcategory(selectedSubcategory.id);
    setSubcategoryModalVisible(false);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <ScrollView>
            <Text style={styles.modalTitle}>Add New Product</Text>
            
            {/* Image Preview */}
            <View style={styles.imagePreviewContainer}>
              {(image || imageUrl) ? (
                <Image 
                  source={{ uri: image || imageUrl }} 
                  style={styles.imagePreview}
                  onError={() => {
                    Alert.alert("Error", "Failed to load image from URL. Please try another URL.");
                    setImage(null);
                    setImageUrl('');
                  }}
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderText}>📷</Text>
                </View>
              )}
            </View>
            
            {/* Image Selection Buttons */}
            <View style={styles.imageButtons}>
              <TouchableOpacity 
                style={styles.imageButton}
                onPress={() => setImageModalVisible(true)}
              >
                <Text style={styles.imageButtonText}>Choose Image</Text>
              </TouchableOpacity>
              
              <Text style={styles.orText}>OR</Text>
              
              <View style={styles.urlContainer}>
                <TextInput
                  style={styles.urlInput}
                  placeholder="Paste image URL"
                  value={imageUrl}
                  onChangeText={(text) => {
                    setImageUrl(text);
                    if (text) setImage(null);
                  }}
                />
              </View>
            </View>
            
            <TextInput
              style={styles.input}
              placeholder="Product Name"
              value={productName}
              onChangeText={setProductName}
            />
            
            {/* Category Selection */}
            <TouchableOpacity 
              style={styles.categorySelector}
              onPress={() => setCategoryModalVisible(true)}
            >
              <Text style={styles.selectorLabel}>
                {category 
                  ? categories.find(c => c.id === category)?.name
                  : "Select Category"
                }
              </Text>
              <Text style={styles.dropdownEmoji}>🔽</Text>
            </TouchableOpacity>
            
            {/* Subcategory Selection (if available) */}
            {getSubcategories().length > 0 && (
              <TouchableOpacity 
                style={styles.categorySelector}
                onPress={() => setSubcategoryModalVisible(true)}
              >
                <Text style={styles.selectorLabel}>
                  {subcategory 
                    ? getSubcategories().find(s => s.id === subcategory)?.name
                    : "Select Subcategory"
                  }
                </Text>
                <Text style={styles.dropdownEmoji}>🔽</Text>
              </TouchableOpacity>
            )}
            
            {/* Price Fields */}
            <View style={styles.priceFields}>
              <View style={styles.priceField}>
                <Text style={styles.fieldLabel}>Original Price</Text>
                <TextInput
                  style={styles.input}
                  value={originalPrice}
                  onChangeText={setOriginalPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.priceField}>
                <Text style={styles.fieldLabel}>Discount Price</Text>
                <TextInput
                  style={styles.input}
                  value={discountPrice}
                  onChangeText={setDiscountPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            <Text style={styles.fieldLabel}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter product description"
              multiline
              numberOfLines={4}
            />
            
            <View style={styles.switchContainer}>
              <Text style={styles.fieldLabel}>Status</Text>
              <View style={styles.statusOptions}>
                <TouchableOpacity 
                  style={[
                    styles.statusOption, 
                    isActive && styles.selectedStatus
                  ]}
                  onPress={() => setIsActive(true)}
                >
                  <Text style={isActive ? styles.selectedStatusText : styles.statusOptionText}>
                    Active
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.statusOption,
                    !isActive && styles.selectedStatus
                  ]}
                  onPress={() => setIsActive(false)}
                >
                  <Text style={!isActive ? styles.selectedStatusText : styles.statusOptionText}>
                    Inactive
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalButton} onPress={handleCancel}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]} 
              onPress={handleSave}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      {/* Image Selection Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.imageModalContent]}>
            <Text style={styles.modalTitle}>Select Image</Text>
            
            <ScrollView style={styles.imageGrid}>
              <View style={styles.imagesRow}>
                {imageOptions.map((img) => (
                  <TouchableOpacity 
                    key={img.id}
                    style={styles.imageOption}
                    onPress={() => handleSelectImage(img)}
                  >
                    <Image 
                      source={{ uri: img.url }} 
                      style={styles.optionImage}
                    />
                    <Text style={styles.imageLabel} numberOfLines={1}>
                      {img.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Category Selection Modal */}
      <Modal
        visible={categoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Category</Text>
            
            <ScrollView style={styles.categoryList}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem,
                    category === cat.id && styles.selectedCategory
                  ]}
                  onPress={() => handleCategorySelect(cat)}
                >
                  <View style={styles.categoryItemContent}>
                    <Image 
                      source={{ uri: cat.image || 'https://via.placeholder.com/40' }} 
                      style={styles.categoryItemImage} 
                    />
                    <Text 
                      style={[
                        styles.categoryText,
                        category === cat.id && styles.selectedCategoryText
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </View>
                  {category === cat.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setCategoryModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Subcategory Selection Modal */}
      <Modal
        visible={subcategoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSubcategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.categoryModalContent]}>
            <Text style={styles.modalTitle}>Select Subcategory</Text>
            
            <ScrollView style={styles.categoryList}>
              {getSubcategories().map(sub => (
                <TouchableOpacity
                  key={sub.id}
                  style={[
                    styles.categoryItem,
                    subcategory === sub.id && styles.selectedCategory
                  ]}
                  onPress={() => handleSubcategorySelect(sub)}
                >
                  <View style={styles.categoryItemContent}>
                    <Image 
                      source={{ uri: sub.image || 'https://via.placeholder.com/40' }} 
                      style={styles.categoryItemImage} 
                    />
                    <Text 
                      style={[
                        styles.categoryText,
                        subcategory === sub.id && styles.selectedCategoryText
                      ]}
                    >
                      {sub.name}
                    </Text>
                  </View>
                  {subcategory === sub.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setSubcategoryModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

// Add Subcategory Modal Component
const AddSubcategoryModal = ({ visible, onClose, onSave, category }) => {
  const [subcategoryName, setSubcategoryName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);

  // Sample image options for quick selection
  const imageOptions = [
    { id: 1, url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format', label: 'Fruits' },
    { id: 2, url: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=500&auto=format', label: 'Vegetables' },
    { id: 3, url: 'https://images.unsplash.com/photo-1596289934128-4b4848fed681?w=500&auto=format', label: 'Leafy Greens' },
    { id: 4, url: 'https://images.unsplash.com/photo-1601045569976-ec31a398f3d8?w=500&auto=format', label: 'Berries' },
  ];

  const resetForm = () => {
    setSubcategoryName('');
    setIsActive(true);
    setImage(null);
    setImageUrl('');
  };

  const handleSave = () => {
    if (!subcategoryName.trim()) {
      Alert.alert("Error", "Please enter a subcategory name");
      return;
    }

    if (!image && !imageUrl) {
      Alert.alert("Error", "Please select or enter an image URL");
      return;
    }

    onSave({
      id: Date.now().toString(),
      name: subcategoryName,
      isActive,
      image: image || imageUrl,
      products: []
    });
    
    resetForm();
    onClose();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleSelectImage = (selectedImage) => {
    setImage(selectedImage.url);
    setImageModalVisible(false);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add New Subcategory</Text>
          
          {/* Image Preview */}
          <View style={styles.imagePreviewContainer}>
            {(image || imageUrl) ? (
              <Image 
                source={{ uri: image || imageUrl }} 
                style={styles.imagePreview}
                onError={() => {
                  Alert.alert("Error", "Failed to load image from URL. Please try another URL.");
                  setImage(null);
                  setImageUrl('');
                }}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>📷</Text>
              </View>
            )}
          </View>
          
          {/* Image Selection Buttons */}
          <View style={styles.imageButtons}>
            <TouchableOpacity 
              style={styles.imageButton}
              onPress={() => setImageModalVisible(true)}
            >
              <Text style={styles.imageButtonText}>Choose Image</Text>
            </TouchableOpacity>
            
            <Text style={styles.orText}>OR</Text>
            
            <View style={styles.urlContainer}>
              <TextInput
                style={styles.urlInput}
                placeholder="Paste image URL"
                value={imageUrl}
                onChangeText={(text) => {
                  setImageUrl(text);
                  if (text) setImage(null);
                }}
              />
            </View>
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Subcategory Name"
            value={subcategoryName}
            onChangeText={setSubcategoryName}
          />
          
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Status</Text>
            <View style={styles.statusOptions}>
              <TouchableOpacity 
                style={[
                  styles.statusOption, 
                  isActive && styles.selectedStatus
                ]}
                onPress={() => setIsActive(true)}
              >
                <Text style={isActive ? styles.selectedStatusText : styles.statusOptionText}>
                  Active
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.statusOption,
                  !isActive && styles.selectedStatus
                ]}
                onPress={() => setIsActive(false)}
              >
                <Text style={!isActive ? styles.selectedStatusText : styles.statusOptionText}>
                  Inactive
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalButton} onPress={handleCancel}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]} 
              onPress={handleSave}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      {/* Image Selection Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.imageModalContent]}>
            <Text style={styles.modalTitle}>Select Image</Text>
            
            <ScrollView style={styles.imageGrid}>
              <View style={styles.imagesRow}>
                {imageOptions.map((img) => (
                  <TouchableOpacity 
                    key={img.id}
                    style={styles.imageOption}
                    onPress={() => handleSelectImage(img)}
                  >
                    <Image 
                      source={{ uri: img.url }} 
                      style={styles.optionImage}
                    />
                    <Text style={styles.imageLabel} numberOfLines={1}>
                      {img.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const ProductList = ({ route }) => {
  const navigation = useNavigation();
  const { category } = route.params;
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
  
  // Find the current category from the categories array
  const currentCategory = categories.find(cat => cat.id === category.id) || category;
  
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
    
    if (selectedSubcategory) {
      // Toggle product in subcategory
      const subcategoryIndex = updatedCategories[categoryIndex].subcategories.findIndex(
        sub => sub.id === selectedSubcategory.id
      );
      
      updatedCategories[categoryIndex].subcategories[subcategoryIndex].products = 
        updatedCategories[categoryIndex].subcategories[subcategoryIndex].products.map(product => 
          product.id === productId 
            ? { ...product, isActive: !product.isActive } 
            : product
        );
    } else {
      // Toggle product in category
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
    
    if (selectedSubcategory && newProduct.subcategory === selectedSubcategory.id) {
      // Add product to selected subcategory
      const subcategoryIndex = updatedCategories[categoryIndex].subcategories.findIndex(
        sub => sub.id === selectedSubcategory.id
      );
      
      updatedCategories[categoryIndex].subcategories[subcategoryIndex].products.push(newProduct);
    } else if (newProduct.subcategory) {
      // Add product to specified subcategory
      const subcategoryIndex = updatedCategories[categoryIndex].subcategories.findIndex(
        sub => sub.id === newProduct.subcategory
      );
      
      if (subcategoryIndex !== -1) {
        updatedCategories[categoryIndex].subcategories[subcategoryIndex].products.push(newProduct);
      }
    } else {
      // Add product directly to category
      updatedCategories[categoryIndex].products.push(newProduct);
    }
    
    setCategories(updatedCategories);
  };
  
  // Function to add a new subcategory
  const handleAddSubcategory = (newSubcategory) => {
    const updatedCategories = [...categories];
    const categoryIndex = updatedCategories.findIndex(cat => cat.id === currentCategory.id);
    
    if (!updatedCategories[categoryIndex].subcategories) {
      updatedCategories[categoryIndex].subcategories = [];
    }
    
    updatedCategories[categoryIndex].subcategories.push(newSubcategory);
    setCategories(updatedCategories);
  };

  // Get products to display based on selection
  // ProductList.js (continued)

  // Get products to display based on selection
  const getProductsToDisplay = () => {
    if (selectedSubcategory) {
      return selectedSubcategory.products || [];
    } else {
      return currentCategory.products || [];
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
      
      {/* Subcategories Section */}
      {currentCategory.subcategories && currentCategory.subcategories.length > 0 && (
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
            
            {currentCategory.subcategories.map(subcategory => (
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
  productCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  productInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 15,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  discountPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2e8b57',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  productStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 15,
    backgroundColor: '#f5f5f5',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
    maxHeight: '80%',
  },
  imageModalContent: {
    maxHeight: '70%',
  },
  categoryModalContent: {
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 36,
    color: '#aaa',
  },
  imageButtons: {
    marginBottom: 15,
    alignItems: 'center',
  },
  imageButton: {
    backgroundColor: '#3498db',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginBottom: 10,
  },
  imageButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  orText: {
    marginVertical: 5,
    color: '#666',
  },
  urlContainer: {
    width: '100%',
  },
  urlInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  switchContainer: {
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  fieldLabel: {
    fontSize: 14,
    marginBottom: 5,
    color: '#555',
  },
  priceFields: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  priceField: {
    width: '48%',
  },
  statusOptions: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    overflow: 'hidden',
  },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  selectedStatus: {
    backgroundColor: '#2e8b57',
  },
  statusOptionText: {
    color: '#666',
  },
  selectedStatusText: {
    color: '#fff',
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 5,
    marginHorizontal: 5,
    backgroundColor: '#f0f0f0',
  },
  saveButton: {
    backgroundColor: '#2e8b57',
  },
  buttonText: {
    fontWeight: '600',
    color: '#333',
  },
  saveButtonText: {
    color: '#fff',
  },
  imageGrid: {
    maxHeight: 300,
  },
  imagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageOption: {
    width: '48%',
    marginBottom: 15,
    alignItems: 'center',
  },
  optionImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginBottom: 5,
  },
  imageLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 5,
    marginTop: 10,
  },
  closeButtonText: {
    fontWeight: '600',
    color: '#333',
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 12,
    marginBottom: 15,
  },
  selectorLabel: {
    color: '#333',
  },
  dropdownEmoji: {
    fontSize: 16,
    color: '#777',
  },
  categoryList: {
    maxHeight: 300,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryItemImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryText: {
    fontSize: 16,
    color: '#333',
  },
  selectedCategory: {
    backgroundColor: '#f0f8ff',
  },
  selectedCategoryText: {
    color: '#2e8b57',
    fontWeight: 'bold',
  },
  checkmark: {
    fontSize: 18,
    color: '#2e8b57',
  },
});

export default ProductList;