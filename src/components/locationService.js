import { Alert, Platform, Linking, PermissionsAndroid } from 'react-native';
import axios from 'axios';
import Geolocation from 'react-native-geolocation-service';

export const getCurrentLocation = async () => {
  try {
    // Request location permissions based on platform
    const hasPermission = await requestLocationPermission();
    
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Location permission is required to get your current location.');
      return null;
    }
    
    // Get current position using react-native-geolocation-service
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Get address from coordinates using Nominatim OpenStreetMap
          const address = await getAddressFromCoordinates(latitude, longitude);
          
          resolve({
            latitude,
            longitude,
            address
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          Alert.alert('Error', 'Failed to get current location. Please try again.');
          reject(error);
        },
        { 
          enableHighAccuracy: true, 
          timeout: 15000, 
          maximumAge: 10000 
        }
      );
    });
  } catch (error) {
    console.error('Error getting location:', error);
    Alert.alert('Error', 'Failed to get current location. Please try again.');
    return null;
  }
};

const requestLocationPermission = async () => {
  if (Platform.OS === 'ios') {
    const status = await Geolocation.requestAuthorization('whenInUse');
    return status === 'granted';
  }
  
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'This app needs access to your location to show relevant information.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }
  
  return false;
};

export const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    // Using Nominatim OpenStreetMap API instead of Google Maps
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'YourAppName' // It's good practice to provide a user agent when using Nominatim
        }
      }
    );
    
    if (response.data && response.data.display_name) {
      return response.data.display_name;
    }
    
    return '';
  } catch (error) {
    console.error('Error fetching address:', error);
    return '';
  }
};