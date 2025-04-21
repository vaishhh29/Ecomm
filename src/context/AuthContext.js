import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Static credentials for testing
const STATIC_CREDENTIALS = {
  mobile_number: '9876543210',
  password: 'password'
};

// Dummy user data for static login
const DUMMY_USER_DATA = {
  user_id: '1',
  name: 'John Doe',
  mobile: '9876543210',
  token: 'dummy-auth-token-123456789',
  addresses: [
    {
      id: '1',
      name: 'Home',
      address: '123 Main Street, Apartment 4B',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      landmark: 'Near City Hospital',
      isDefault: true
    }
  ]
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const login = async (mobileNumber, password) => {
    setIsLoading(true);
    
    try {
      // First try static authentication
      if (mobileNumber === STATIC_CREDENTIALS.mobile_number && 
          password === STATIC_CREDENTIALS.password) {
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Set user with dummy data
        setUser(DUMMY_USER_DATA);
        setIsLoading(false);
        return true;
      }
      
      // If static auth fails, try the actual API
      try {
        const response = await fetch('https://api.capture360.ai/ecomapp/login/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mobile_number: mobileNumber,
            password: password
          }),
        });
        
        const data = await response.json();
        
        if (response.ok) {
          // Assuming the API returns user details on successful login
          setUser({
            id: data.user_id || '1',
            name: data.name || 'User',
            mobile: mobileNumber,
            // Store token if the API returns one
            token: data.token || null,
            addresses: data.addresses || []
          });
          setIsLoading(false);
          return true;
        } else {
          console.error('Login failed:', data.message || 'Unknown error');
          setIsLoading(false);
          return false;
        }
      } catch (apiError) {
        console.error('API Error:', apiError);
        setIsLoading(false);
        return false;
      }
      
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      return false;
    }
  };
  
  const logout = () => {
    setUser(null);
  };
  
  const addAddress = (address) => {
    setUser(prevUser => ({
      ...prevUser,
      addresses: [...prevUser.addresses, address]
    }));
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        addAddress
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};