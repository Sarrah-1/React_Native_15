import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import api from '../services/api';
import { RootStackParamList, StudentInput } from '../types';
import { getErrorMessage } from '../utils/errors';
import { common } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'StudentForm'>;

const StudentFormScreen: React.FC<Props> = ({ route, navigation }) => {
  const editing = route.params?.student; // présent => mode modification
  const [nom, setNom] = useState(editing?.nom ?? '');
  const [prenom, setPrenom] = useState(editing?.prenom ?? '');
  const [email, setEmail] = useState(editing?.email ?? '');
  const [filiere, setFiliere] = useState(editing?.filiere ?? '');
  const [niveau, setNiveau] = useState(editing?.niveau ?? '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!nom.trim() || !prenom.trim() || !email.trim() || !filiere.trim() || !niveau.trim()) {
      Alert.alert('Champs manquants', 'Tous les champs sont obligatoires.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      Alert.alert('Email invalide', 'Veuillez saisir une adresse email valide.');
      return;
    }
    const payload: StudentInput = {
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.trim().toLowerCase(),
      filiere: filiere.trim(),
      niveau: niveau.trim(),
    };
    try {
      setLoading(true);
      if (editing) {
        await api.put(`/students/${editing.id}`, payload);
      } else {
        await api.post('/students', payload);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erreur', getErrorMessage(error, "Impossible d'enregistrer l'étudiant."));
      setLoading(false);
    }
  };

  return (
    <ScrollView style={common.container} keyboardShouldPersistTaps="handled">
      <Text style={common.title}>{editing ? "Modifier l'étudiant" : 'Nouvel étudiant'}</Text>
      <TextInput style={common.input} placeholder="Nom" value={nom} onChangeText={setNom} />
      <TextInput style={common.input} placeholder="Prénom" value={prenom} onChangeText={setPrenom} />
      <TextInput
        style={common.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput style={common.input} placeholder="Filière" value={filiere} onChangeText={setFiliere} />
      <TextInput style={common.input} placeholder="Niveau (ex: L3)" value={niveau} onChangeText={setNiveau} />
      <TouchableOpacity style={common.button} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={common.buttonText}>{editing ? 'Mettre à jour' : 'Enregistrer'}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

export default StudentFormScreen;
