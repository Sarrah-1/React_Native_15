import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import { getErrorMessage } from '../utils/errors';
import { common } from './styles';

const ProfileScreen: React.FC = () => {
  const { logout } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get('/auth/me');
        setProfile(response.data.user);
        setExpiresAt(response.data.tokenExpiresAt);
      } catch (error) {
        Alert.alert('Erreur', getErrorMessage(error, 'Impossible de charger le profil.'));
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  if (loading) {
    return (
      <View style={common.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={common.container}>
      <View style={common.card}>
        <Text style={common.label}>Nom</Text>
        <Text style={common.value}>{profile?.name}</Text>
        <Text style={common.label}>Email</Text>
        <Text style={common.value}>{profile?.email}</Text>
        <Text style={common.label}>Rôle</Text>
        <Text style={common.value}>{profile?.role}</Text>
        <Text style={common.label}>Access token valable jusqu'à</Text>
        <Text style={common.value}>{expiresAt ? new Date(expiresAt).toLocaleTimeString() : '-'}</Text>
      </View>
      <TouchableOpacity style={[common.button, common.buttonDanger]} onPress={logout}>
        <Text style={common.buttonText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfileScreen;
