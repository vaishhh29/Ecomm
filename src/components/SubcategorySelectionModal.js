// SubcategorySelectionModal.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Modal,
  TextInput
} from 'react-native';

const SubcategorySelectionModal = ({ 
  visible, 
  onClose, 
  selectedCategory, 
  onSubcategorySelect,
  onAddSubcategoryClick
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);

  // Get subcategories for the selected category
  const getSubcategories = () => {
    return selectedCategory?.subcategories || [];
  };

  useEffect(() => {
    // Filter subcategories based on search term
    if (selectedCategory?.subcategories) {
      setFilteredSubcategories(
        selectedCategory.subcategories.filter(sub => 
          sub.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
  }, [searchTerm, selectedCategory]);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, styles.categoryModalContent]}>
          <Text style={styles.modalTitle}>Select Subcategory</Text>
          
          {selectedCategory ? (
            <>
              <Text style={styles.categoryLabel}>
                Selected Category: <Text style={styles.categoryName}>{selectedCategory.name}</Text>
              </Text>
              
              {/* Search Bar */}
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search subcategories..."
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                />
                <Text style={styles.searchIcon}>🔍</Text>
              </View>
              
              <ScrollView style={styles.categoryList}>
                {filteredSubcategories && filteredSubcategories.length > 0 ? (
                  filteredSubcategories.map(sub => (
                    <TouchableOpacity
                      key={sub.id}
                      style={styles.categoryItem}
                      onPress={() => {
                        onSubcategorySelect(sub);
                        onClose();
                      }}
                    >
                      <View style={styles.categoryItemContent}>
                        <Image 
                          source={{ uri: sub.image || 'https://via.placeholder.com/40' }} 
                          style={styles.categoryItemImage} 
                        />
                        <Text style={styles.categoryText}>
                          {sub.name}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))
                ) : (
                  <View style={styles.emptyStateContainer}>
                    <Text style={styles.emptyStateText}>No subcategories found</Text>
                  </View>
                )}
              </ScrollView>
              
              {/* Add Subcategory Button */}
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => {
                  onClose();
                  onAddSubcategoryClick();
                }}
              >
                <Text style={styles.addButtonText}>+ Add New Subcategory</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.emptyStateContainer}>
              <Text style={styles.errorText}>Please select a category first</Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={onClose}
          >
            <Text style={styles.closeButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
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
  categoryModalContent: {
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  categoryLabel: {
    fontSize: 14,
    marginBottom: 15,
    color: '#555',
  },
  categoryName: {
    fontWeight: 'bold',
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
  },
  searchIcon: {
    fontSize: 16,
    color: '#999',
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
  },
  addButton: {
    backgroundColor: '#2e8b57',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 5,
    marginTop: 15,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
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
});

export default SubcategorySelectionModal;