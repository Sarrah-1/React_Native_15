import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../types';
import { common } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Champs manquants', 'Email et mot de passe obligatoires.');
      return;
    }
    try {
      setLoading(true);
      await login(email, password);
      // pas de navigation manuelle : le navigateur bascule tout seul vers le Dashboard
    } catch (error) {
      Alert.alert('Erreur de connexion', 'Identifiants invalides ou serveur injoignable.');
      setLoading(false);
    }
  };

  return (
    <View style={common.centered}>
      <Text style={common.title}>Connexion</Text>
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
        placeholder="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <TouchableOpacity style={common.button} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={common.buttonText}>Se connecter</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={common.link}>Pas de compte ? S'inscrire</Text>
      </TouchableOpacity>
      <Text style={common.hint}>
        Démo : admin@test.com / Admin123!{'\n'}ou etudiant@test.com / Etudiant123!
      </Text>
    </View>
  );
};

export default LoginScreen;
