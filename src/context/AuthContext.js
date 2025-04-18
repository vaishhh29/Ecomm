import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const login = async (mobileNumber, password) => {
    setIsLoading(true);
    try {
      // Make a real API call to the provided endpoint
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