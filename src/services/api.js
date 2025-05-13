// Base URL for all API requests
const BASE_URL = 'https://51ea-2401-4900-2585-af7f-e058-3d40-671a-3f8a.ngrok-free.app/';
  
// Headers for authentication
const getHeaders = (token) => {
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

// Error handling
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Something went wrong');
  }
  return response.json();
};

// API endpoints
export const api = {
  // Auth endpoints
  auth: {
    login: async (mobile, otp) => {
      // In a real app, this would make an actual API call
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            token: 'mock-token-123',
            user: {
              id: '123',
              name: 'John Doe',
              mobile,
              email: 'john@example.com',
            },
          });
        }, 1000);
      });
    },
  },
  
  // Product endpoints
  products: {
    getAll: async (categoryId) => {
      // In a real app, this would make an actual API call
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(allProducts.filter(product => 
            !categoryId || product.category === categoryId
          ));
        }, 500);
      });
    },
    
    search: async (query) => {
      // In a real app, this would make an actual API call
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(allProducts.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase())
          ));
        }, 500);
      });
    },
  },
  
  // Order endpoints
  orders: {
    place: async (orderData, token) => {
      // In a real app, this would make an actual API call
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            id: 'ORDER' + Math.floor(Math.random() * 10000000),
            ...orderData,
            status: 'placed',
            createdAt: new Date().toISOString(),
          });
        }, 1000);
      });
    },
  },
};