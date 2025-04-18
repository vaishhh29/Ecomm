// components/CategorySelectionModal.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Modal
} from 'react-native';

const CategorySelectionModal = ({ visible, onClose, onSelectCategory, categories, selectedCategoryId }) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Category</Text>
          
          <ScrollView style={styles.categoryList}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryItem,
                  selectedCategoryId === cat.id && styles.selectedCategory
                ]}
                onPress={() => onSelectCategory(cat)}
              >
                <View style={styles.categoryItemContent}>
                  <Image 
                    source={{ uri: cat.image || 'https://via.placeholder.com/40' }} 
                    style={styles.categoryItemImage} 
                  />
                  <Text 
                    style={[
                      styles.categoryText,
                      selectedCategoryId === cat.id && styles.selectedCategoryText
                    ]}
                  >
                    {cat.name}
                  </Text>
                </View>
                {selectedCategoryId === cat.id && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
          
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
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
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
  }
});

export default CategorySelectionModal;