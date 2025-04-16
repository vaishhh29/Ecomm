import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const login = async (email, password) => {
    setIsLoading(true);
    try {
      // In a real app, you would make an API call here
      // For now, we'll just simulate a successful login with a mock user
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Hardcoded demo credentials check
      if (email === 'viky@example.com' && password === 'password') {
        setUser({
          id: '1',
          name: 'Ecom360',
          mobile: '1234567890',
          email: email,
          addresses: []
        });
        setIsLoading(false);
        return true;
      } else {
        setIsLoading(false);
        return false;
      }
    } catch (error) {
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