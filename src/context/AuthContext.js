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
  const [tokens, setTokens] = useState({ access: null, refresh: null });
  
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
        const response = await fetch('https://1291-106-200-11-198.ngrok-free.app/ecomapp/login/', {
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
          // Store the tokens
          setTokens({
            access: data.access,
            refresh: data.refresh
          });
          
          // Process user data from API response
          const userData = {
            id: data.user.id.toString(),
            username: data.user.username,
            mobile: data.user.mobile_number,
            role: data.user.role,
            // Store token for easy access
            token: data.access,
            // Add empty addresses array if not provided by API
            addresses: []
          };
          
          setUser(userData);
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
    setTokens({ access: null, refresh: null });
  };
  
  const addAddress = (address) => {
    setUser(prevUser => ({
      ...prevUser,
      addresses: [...(prevUser.addresses || []), address]
    }));
  };
  
  // Function to refresh the token when needed
  const refreshToken = async () => {
    if (!tokens.refresh) return false;
    
    try {
      const response = await fetch('https://1291-106-200-11-198.ngrok-free.app/ecomapp/token/refresh/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh: tokens.refresh
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setTokens(prev => ({
          ...prev,
          access: data.access
        }));
        return true;
      } else {
        // If refresh token fails, logout the user
        logout();
        return false;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      logout();
      return false;
    }
  };
  
  // Helper function to get the authenticated fetch with token
  const authFetch = async (url, options = {}) => {
    if (!tokens.access) return null;
    
    const fetchOptions = {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
    };
    
    try {
      let response = await fetch(url, fetchOptions);
      
      // If unauthorized, try to refresh the token
      if (response.status === 401) {
        const refreshed = await refreshToken();
        if (refreshed) {
          // Update authorization header with new token
          fetchOptions.headers.Authorization = `Bearer ${tokens.access}`;
          response = await fetch(url, fetchOptions);
        } else {
          return null;
        }
      }
      
      return response;
    } catch (error) {
      console.error('Auth fetch error:', error);
      return null;
    }
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        addAddress,
        authFetch,
        refreshToken,
        tokens
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};