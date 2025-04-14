// screens/AddCategory.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  TextInput, 
  Modal,
  Image
} from 'react-native';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';

const CategoryCard = ({ category, onPress }) => {
  return (
    <TouchableOpacity style={styles.categoryCard} onPress={() => onPress(category)}>
      <View style={styles.categoryInfo}>
        <Image 
          source={{ uri: category.image || 'https://via.placeholder.com/50' }} 
          style={styles.categoryImage} 
        />
        <Text style={styles.categoryName}>{category.name}</Text>
      </View>
      <View style={styles.categoryStatus}>
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: category.isActive ? '#2e8b57' : '#d9534f' }
        ]} />
        <Text style={styles.statusText}>
          {category.isActive ? 'Active' : 'Inactive'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const AddCategoryModal = ({ visible, onClose, onSave }) => {
  const [categoryName, setCategoryName] = useState('');
  const [isActive, setIsActive] = useState(true);

  const handleSave = () => {
    if (categoryName.trim()) {
      onSave({
        id: Date.now().toString(),
        name: categoryName,
        isActive,
        products: []
      });
      setCategoryName('');
      setIsActive(true);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add New Category</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Category Name"
            value={categoryName}
            onChangeText={setCategoryName}
          />
          
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Active</Text>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: '#ccc', true: '#a3e4a3' }}
              thumbColor={isActive ? '#2e8b57' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalButton} onPress={onClose}>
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
    </Modal>
  );
};

const AddCategory = ({ route }) => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [categories, setCategories] = useState([
    {
      id: '1',
      name: 'Fruits & Vegetables',
      isActive: true,
      image: 'https://via.placeholder.com/50',
      products: [
        { id: '101', name: 'Apples', isActive: true, price: 120, discountPrice: 99 },
        { id: '102', name: 'Bananas', isActive: true, price: 60, discountPrice: 55 },
        { id: '103', name: 'Tomatoes', isActive: false, price: 40, discountPrice: 35 }
      ]
    },
    {
      id: '2',
      name: 'Dairy & Breakfast',
      isActive: true,
      image: 'https://via.placeholder.com/50',
      products: [
        { id: '201', name: 'Milk', isActive: true, price: 60, discountPrice: 55 },
        { id: '202', name: 'Butter', isActive: true, price: 120, discountPrice: 110 }
      ]
    },
    {
      id: '3',
      name: 'Snacks & Beverages',
      isActive: false,
      image: 'https://via.placeholder.com/50',
      products: [
        { id: '301', name: 'Chips', isActive: false, price: 30, discountPrice: 25 },
        { id: '302', name: 'Soft Drinks', isActive: true, price: 50, discountPrice: 45 }
      ]
    }
  ]);

  const handleAddCategory = (newCategory) => {
    setCategories([...categories, newCategory]);
  };

  const handleCategorySelect = (category) => {
    // Navigate to product list screen with the selected category
    navigation.navigate('ProductList', { category });
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Add Category" 
        onMenuPress={() => navigation.openDrawer()} 
      />
      
      <ScrollView style={styles.content}>
        {categories.map(category => (
          <CategoryCard 
            key={category.id} 
            category={category} 
            onPress={handleCategorySelect}
          />
        ))}
      </ScrollView>
      
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.emojiIcon}>➕</Text>
        <Text style={styles.addButtonText}>Add Category</Text>
      </TouchableOpacity>
      
      <AddCategoryModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleAddCategory}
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
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 15,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
  },
  categoryStatus: {
    flexDirection: 'row',
    alignItems: 'center',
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
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
});

export default AddCategory;