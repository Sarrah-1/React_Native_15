import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList, Student } from '../types';
import { getErrorMessage } from '../utils/errors';
import { common } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Students'>;

const StudentListScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [students, setStudents] = useState<Student[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const response = await api.get<Student[]>('/students');
      setStudents(response.data);
    } catch (error) {
      Alert.alert('Erreur', getErrorMessage(error, 'Impossible de charger les étudiants.'));
    }
  };

  // Recharge à chaque fois que l'écran reprend le focus (retour depuis le formulaire)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = (id: number) => {
    Alert.alert('Confirmation', 'Voulez-vous vraiment supprimer cet étudiant ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/students/${id}`);
            setStudents((prev) => prev.filter((s) => s.id !== id));
          } catch (error) {
            // Le serveur répond 403 si l'utilisateur n'est pas admin
            Alert.alert('Erreur', getErrorMessage(error, 'Suppression impossible.'));
          }
        },
      },
    ]);
  };

  return (
    <View style={common.container}>
      <TouchableOpacity style={common.button} onPress={() => navigation.navigate('StudentForm')}>
        <Text style={common.buttonText}>+ Ajouter un étudiant</Text>
      </TouchableOpacity>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id.toString()}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={<Text style={styles.empty}>Aucun étudiant</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.prenom} {item.nom}</Text>
              <Text style={styles.details}>{item.filiere} - {item.niveau}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>
            <TouchableOpacity
              style={[styles.smallBtn, { backgroundColor: '#3b82f6' }]}
              onPress={() => navigation.navigate('StudentForm', { student: item })}
            >
              <Text style={common.buttonText}>Éditer</Text>
            </TouchableOpacity>
            {/* Bouton visible seulement pour les admins (le vrai contrôle est côté serveur) */}
            {isAdmin && (
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: '#ef4444' }]}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={common.buttonText}>Supprimer</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      {!isAdmin && <Text style={common.hint}>Seuls les administrateurs peuvent supprimer un étudiant.</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  details: { fontSize: 14, color: '#64748b', marginTop: 2 },
  email: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 6 },
  empty: { textAlign: 'center', color: '#94a3b8', marginTop: 20 },
});

export default StudentListScreen;
