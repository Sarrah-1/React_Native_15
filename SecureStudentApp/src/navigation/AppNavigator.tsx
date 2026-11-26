import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../types';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import StudentListScreen from '../screens/StudentListScreen';
import StudentFormScreen from '../screens/StudentFormScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  // Pendant la vérification du token stocké : écran d'attente
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {isAuthenticated ? (
        // ----- Routes protégées -----
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Tableau de bord' }} />
          <Stack.Screen name="Students" component={StudentListScreen} options={{ title: 'Étudiants' }} />
          <Stack.Screen name="StudentForm" component={StudentFormScreen} options={{ title: 'Étudiant' }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Mon profil' }} />
        </>
      ) : (
        // ----- Routes publiques -----
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Connexion' }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Inscription' }} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
