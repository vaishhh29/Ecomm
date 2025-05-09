import React from 'react';
import { StatusBar } from 'react-native';
import 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <>
       <StatusBar backgroundColor="#FFC300" barStyle="dark-content" />
      {/* <AppNavigator />  */}
      {/* <StatusBar backgroundColor="#FFC300" barStyle="dark-content" /> */}
      <SafeAreaProvider  style={{ flex: 1, paddingTop: 15,backgroundColor: '#FFC300' }}>
        <AppNavigator />
      </SafeAreaProvider>
    </>
  );
}