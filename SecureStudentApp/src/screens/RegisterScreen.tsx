import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import api from '../services/api';
import { RootStackParamList } from '../types';
import { getErrorMessage } from '../utils/errors';
import { common } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // Validation côté client = confort ; le serveur revalide toujours
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Champs manquants', 'Tous les champs sont obligatoires.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      Alert.alert('Email invalide', 'Veuillez saisir une adresse email valide.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Mot de passe trop court', '6 caractères minimum.');
      return;
    }
    try {
      setLoading(true);
      await api.post('/auth/register', { name: name.trim(), email: email.trim(), password });
      Alert.alert('Inscription réussie', 'Veuillez vous connecter.');
      navigation.navigate('Login'); // l'inscription ne génère pas de token
    } catch (error) {
      Alert.alert('Erreur', getErrorMessage(error, "Erreur lors de l'inscription."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={common.centered}>
      <Text style={common.title}>Créer un compte</Text>
      <TextInput style={common.input} placeholder="Nom complet" value={name} onChangeText={setName} />
      <TextInput
        style={common.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={common.input}
        placeholder="Mot de passe (6 caractères min.)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <TouchableOpacity style={common.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={common.buttonText}>S'inscrire</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={common.link}>Déjà un compte ? Se connecter</Text>
      </TouchableOpacity>
    </View>
  );
};

export default RegisterScreen;
