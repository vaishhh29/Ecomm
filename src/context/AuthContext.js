import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// Storage keys
const USER_STORAGE_KEY = 'user_data';
const TOKENS_STORAGE_KEY = 'auth_tokens';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tokens, setTokens] = useState({ access: null, refresh: null });

  // 🔄 Load stored auth
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedUserData = await AsyncStorage.getItem(USER_STORAGE_KEY);
        const storedTokens = await AsyncStorage.getItem(TOKENS_STORAGE_KEY);

        if (storedUserData && storedTokens) {
          setUser(JSON.parse(storedUserData));
          setTokens(JSON.parse(storedTokens));
          console.log('✅ Auto-login successful');
        }
      } catch (error) {
        console.error('❌ Error loading stored auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredAuth();
  }, []);

  // ✅ Store auth
  const storeAuthData = async (userData, tokenData) => {
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      await AsyncStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(tokenData));
    } catch (error) {
      console.error('❌ Error storing auth data:', error);
    }
  };

  // ❌ Clear auth
  const clearStoredAuthData = async () => {
    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      await AsyncStorage.removeItem(TOKENS_STORAGE_KEY);
    } catch (error) {
      console.error('❌ Error clearing auth data:', error);
    }
  };

  // ✅ REAL LOGIN ONLY
  const login = async (mobileNumber, password) => {
    setIsLoading(true);

    try {
      const response = await fetch('https://39946e6edbbb.ngrok-free.app/ecomapp/login/', {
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

      if (!response.ok) {
        console.error('❌ Login failed:', data);
        setIsLoading(false);
        return false;
      }

      const tokenData = {
        access: data.access,
        refresh: data.refresh
      };

      const userData = {
        id: data.user.id,
        username: data.user.username,
        mobile: data.user.mobile_number,
        role: data.user.role,
        token: data.access,
        addresses: data.user.addresses || []
      };

      setTokens(tokenData);
      setUser(userData);

      await storeAuthData(userData, tokenData);

      setIsLoading(false);
      return true;

    } catch (error) {
      console.error('❌ Login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  // ✅ Logout
  const logout = async () => {
    await clearStoredAuthData();
    setUser(null);
    setTokens({ access: null, refresh: null });
  };

  // ✅ Add address
  const addAddress = async (address) => {
    const updatedUser = {
      ...user,
      addresses: [...(user.addresses || []), address]
    };

    setUser(updatedUser);
    await storeAuthData(updatedUser, tokens);
  };

  // 🔄 Refresh Token
  const refreshToken = async () => {
    if (!tokens.refresh) return false;

    try {
      const response = await fetch('https://39946e6edbbb.ngrok-free.app/ecomapp/token/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: tokens.refresh }),
      });

      const data = await response.json();

      if (!response.ok) {
        logout();
        return false;
      }

      const updatedTokens = {
        ...tokens,
        access: data.access
      };

      setTokens(updatedTokens);
      await AsyncStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(updatedTokens));
      return true;

    } catch (error) {
      console.error('❌ Token refresh error:', error);
      logout();
      return false;
    }
  };

  // ✅ Authenticated Fetch
  const authFetch = async (url, options = {}) => {
    if (!tokens.access) return null;

    let accessToken = tokens.access;

    const fetchOptions = {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    };

    try {
      let response = await fetch(url, fetchOptions);

      if (response.status === 401) {
        const refreshed = await refreshToken();

        if (!refreshed) return null;

        const updatedTokens = await AsyncStorage.getItem(TOKENS_STORAGE_KEY);
        const parsedTokens = JSON.parse(updatedTokens);

        accessToken = parsedTokens.access;

        fetchOptions.headers.Authorization = `Bearer ${accessToken}`;
        response = await fetch(url, fetchOptions);
      }

      return response;
    } catch (error) {
      console.error('❌ Auth fetch error:', error);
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

// import React, { createContext, useState, useContext, useEffect } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage'; // For React Native
// // For web, use the commented import instead:
// // const AsyncStorage = window.localStorage; // For web

// const AuthContext = createContext();

// export const useAuth = () => useContext(AuthContext);

// // Storage keys
// const USER_STORAGE_KEY = 'user_data';
// const TOKENS_STORAGE_KEY = 'auth_tokens';

// // Static credentials for testing
// const STATIC_CREDENTIALS = {
//   mobile_number: '9876543210',
//   password: 'password'
// };

// // Dummy user data for static login
// const DUMMY_USER_DATA = {
//   user_id: '1',
//   name: 'John Doe',
//   mobile: '9876543210',
//   token: 'dummy-auth-token-123456789',
//   addresses: [
//     {
//       id: '1',
//       name: 'Home',
//       address: '123 Main Street, Apartment 4B',
//       city: 'Mumbai',
//       state: 'Maharashtra',
//       pincode: '400001',
//       landmark: 'Near City Hospital',
//       isDefault: true
//     }
//   ]
// };

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [isLoading, setIsLoading] = useState(true); // Start with loading true
//   const [tokens, setTokens] = useState({ access: null, refresh: null });
  
//   // Effect to load stored authentication data when the app starts
//   useEffect(() => {
//     const loadStoredAuth = async () => {
//       try {
//         // Load user data
//         const storedUserData = await AsyncStorage.getItem(USER_STORAGE_KEY);
//         const storedTokens = await AsyncStorage.getItem(TOKENS_STORAGE_KEY);
        
//         if (storedUserData && storedTokens) {
//           setUser(JSON.parse(storedUserData));
//           setTokens(JSON.parse(storedTokens));
//           console.log('Auto-login successful');
//         }
//       } catch (error) {
//         console.error('Error loading stored auth:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };
    
//     loadStoredAuth();
//   }, []);
  
//   // Helper function to store auth data
//   const storeAuthData = async (userData, tokenData) => {
//     try {
//       await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
//       await AsyncStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(tokenData));
//     } catch (error) {
//       console.error('Error storing auth data:', error);
//     }
//   };
  
//   // Helper function to clear stored auth data
//   const clearStoredAuthData = async () => {
//     try {
//       await AsyncStorage.removeItem(USER_STORAGE_KEY);
//       await AsyncStorage.removeItem(TOKENS_STORAGE_KEY);
//     } catch (error) {
//       console.error('Error clearing auth data:', error);
//     }
//   };
  
//   const login = async (mobileNumber, password) => {
//     setIsLoading(true);
    
//     try {
//       // First try static authentication
//       if (mobileNumber === STATIC_CREDENTIALS.mobile_number && 
//           password === STATIC_CREDENTIALS.password) {
        
//         // Simulate network delay
//         await new Promise(resolve => setTimeout(resolve, 800));
        
//         // Set user with dummy data
//         setUser(DUMMY_USER_DATA);
//         const dummyTokens = { access: DUMMY_USER_DATA.token, refresh: 'dummy-refresh-token' };
//         setTokens(dummyTokens);
        
//         // Store authentication data for auto-login
//         await storeAuthData(DUMMY_USER_DATA, dummyTokens);
        
//         setIsLoading(false);
//         return true;
//       }
      
//       // If static auth fails, try the actual API
//       // https://ec63be551d6f.ngrok-free.app/ecomapp/login/
//       try {
//         const response = await fetch('https://ec63be551d6f.ngrok-free.app/ecomapp/login/', {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             mobile_number: mobileNumber,
//             password: password
//           }),
//         });
        

//         const data = await response.json();
        
//         if (response.ok) {
//           // Store the tokens
//           const tokenData = {
//             access: data.access,
//             refresh: data.refresh
//           };
//           setTokens(tokenData);
          
//           // Process user data from API response
//           const userData = {
//             id: data.user.id,
//             username: data.user.username,
//             mobile: data.user.mobile_number,
//             role: data.user.role,
//             // Store token for easy access
//             token: data.access,
//             // Add empty addresses array if not provided by API
//             addresses: data.user.addresses || []
//           };
          
//           setUser(userData);
          
//           // Store authentication data for auto-login
//           await storeAuthData(userData, tokenData);
          
//           setIsLoading(false);
//           return true;
//         } else {
//           console.error('Login failed:', data.message || 'Unknown error');
//           setIsLoading(false);
//           return false;
//         }
//       } catch (apiError) {
//         console.error('API Error:', apiError);
//         setIsLoading(false);
//         return false;
//       }
      
//     } catch (error) {
//       console.error('Login error:', error);
//       setIsLoading(false);
//       return false;
//     }
//   };
  
//   const logout = async () => {
//     // Clear stored auth data
//     await clearStoredAuthData();
    
//     // Clear state
//     setUser(null);
//     setTokens({ access: null, refresh: null });
//   };
  
//   const addAddress = async (address) => {
//     const updatedUser = {
//       ...user,
//       addresses: [...(user.addresses || []), address]
//     };
    
//     setUser(updatedUser);
    
//     // Update stored user data to include the new address
//     await storeAuthData(updatedUser, tokens);
//   };
  
//   // Function to refresh the token when needed
//   const refreshToken = async () => {
//     if (!tokens.refresh) return false;
    
//     try {
//       const response = await fetch('https://ec63be551d6f.ngrok-free.app/ecomapp/token/refresh/', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           refresh: tokens.refresh
//         }),
//       });
      
//       const data = await response.json();
      
//       if (response.ok) {
//         const updatedTokens = {
//           ...tokens,
//           access: data.access
//         };
        
//         setTokens(updatedTokens);
        
//         // Update stored tokens
//         await AsyncStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(updatedTokens));
        
//         return true;
//       } else {
//         // If refresh token fails, logout the user
//         logout();
//         return false;
//       }
//     } catch (error) {
//       console.error('Token refresh error:', error);
//       logout();
//       return false;
//     }
//   };
  
//   // Helper function to get the authenticated fetch with token
//   const authFetch = async (url, options = {}) => {
//     if (!tokens.access) return null;
    
//     const fetchOptions = {
//       ...options,
//       headers: {
//         ...options.headers,
//         'Authorization': `Bearer ${tokens.access}`,
//         'Content-Type': 'application/json',
//       },
//     };
    
//     try {
//       let response = await fetch(url, fetchOptions);
      
//       // If unauthorized, try to refresh the token
//       if (response.status === 401) {
//         const refreshed = await refreshToken();
//         if (refreshed) {
//           // Update authorization header with new token
//           fetchOptions.headers.Authorization = `Bearer ${tokens.access}`;
//           response = await fetch(url, fetchOptions);
//         } else {
//           return null;
//         }
//       }
      
//       return response;
//     } catch (error) {
//       console.error('Auth fetch error:', error);
//       return null;
//     }
//   };
  
//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         isLoading,
//         isAuthenticated: !!user,
//         login,
//         logout,
//         addAddress,
//         authFetch,
//         refreshToken,
//         tokens
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };