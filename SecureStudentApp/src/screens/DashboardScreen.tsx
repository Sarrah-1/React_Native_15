import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../types';
import { common } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();

  return (
    <View style={common.container}>
      <View style={common.card}>
        <Text style={common.value}>Bienvenue, {user?.name}</Text>
        <Text style={common.label}>Rôle : {user?.role}</Text>
      </View>

      <TouchableOpacity style={common.button} onPress={() => navigation.navigate('Students')}>
        <Text style={common.buttonText}>Liste des étudiants</Text>
      </TouchableOpacity>
      <TouchableOpacity style={common.button} onPress={() => navigation.navigate('Profile')}>
        <Text style={common.buttonText}>Mon profil</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[common.button, common.buttonDanger]} onPress={logout}>
        <Text style={common.buttonText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
};

export default DashboardScreen;
