import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { login } = useAuth();
  
  const handleLogin = async () => {
  if (!mobileNumber.trim()) {
    Alert.alert('Invalid Input', 'Please enter your mobile number');
    return;
  }

  if (!password.trim()) {
    Alert.alert('Invalid Password', 'Please enter your password');
    return;
  }

  setIsLoading(true);

  try {
    // login() must return { success, user }
    const result = await login(mobileNumber, password);

    if (result.success) {
      const role = result.user?.role;
      console.log("User role:", result.user?.role);  // ✅ FIXED
      if (role === "shopkeeper") {
    navigation.navigate("Main", {
      screen: "MainStack",
      params: {
        screen: "DashboardScreen",
      },
    });
  } else if (role === "customer") {
    navigation.navigate("Main", {
      screen: "MainStack",
      params: {
        screen: "ProductList",
      },
    });
  }
      else {
        Alert.alert("Unknown role");
      }
      // navigation.replace('DashboardScreen');
    } else {
      Alert.alert('Login Failed', result.message || 'Invalid credentials. Please try again.');
    }
  } catch (error) {
    Alert.alert('Error', 'Network error. Please check your connection and try again.');
    console.error('Login error:', error);
  } finally {
    setIsLoading(false);
  }
};

  
  const navigateToSignup = () => {
    navigation.navigate('Signup');
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Quick Delivery</Text>
        <Text style={styles.subtitle}>Groceries at your doorstep in minutes</Text>
        
        <View style={styles.form}>
          <Text style={styles.label}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your mobile number"
            keyboardType="phone-pad"
            value={mobileNumber}
            onChangeText={setMobileNumber}
          />
          
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.passwordInput]}
              placeholder="Enter your password"
              secureTextEntry={!isPasswordVisible} // Toggle visibility
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
              style={styles.eyeIcon}
            >
              <Text style={{ fontSize: 18 }}>
                {isPasswordVisible ? '🔒' : '👁️'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            style={[styles.button, isLoading && styles.disabledButton]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#000" size="small" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.signupButton}
            onPress={navigateToSignup}
            disabled={isLoading}
          >
            <Text style={styles.signupButtonText}>
              Don't have an account? Sign up
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFC300',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
  },
  input: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#FFC300',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    height: 50,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  signupButtonText: {
    color: '#FFC300',
    fontSize: 16,
    fontWeight: 'bold',
  },
  passwordContainer: {
  flexDirection: 'row', // Ensures TextInput and TouchableOpacity are in the same row
  alignItems: 'center', // Aligns items vertically in the center
  backgroundColor: '#f0f0f0',
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#ddd',
  marginBottom: 20,
},
passwordInput: {
  flex: 1, // Ensures TextInput takes up the remaining space
  padding: 15,
},
eyeIcon: {
  padding: 10, // Adds padding around the emoji
},
});

export default LoginScreen;