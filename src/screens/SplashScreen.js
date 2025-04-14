import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';

const SplashScreen = ({ navigation }) => {
  const { isAuthenticated } = useAuth();
  
  useEffect(() => {
    setTimeout(() => {
      navigation.replace(isAuthenticated ? 'Main' : 'Login');
    }, 2000);
  }, [isAuthenticated, navigation]);
  
  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/ecom360.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.tagline}>Groceries delivered in minutes</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFC300',
  },
  logo: {
    width: 200,
    height: 200,
  },
  tagline: {
    fontSize: 18,
    marginTop: 10,
    color: '#333',
    fontWeight: 'bold',
  },
});

export default SplashScreen;