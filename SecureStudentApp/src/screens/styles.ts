import { StyleSheet } from 'react-native';

export const common = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f1f5f9' },
  centered: { flex: 1, padding: 20, backgroundColor: '#f1f5f9', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1e293b', marginBottom: 16, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  button: { backgroundColor: '#2563eb', padding: 14, borderRadius: 6, alignItems: 'center', marginBottom: 10 },
  buttonSecondary: { backgroundColor: '#64748b' },
  buttonDanger: { backgroundColor: '#ef4444' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  link: { color: '#2563eb', textAlign: 'center', marginTop: 8 },
  hint: { color: '#64748b', fontSize: 12, textAlign: 'center', marginTop: 16 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 14 },
  label: { color: '#64748b', fontSize: 12, marginTop: 8 },
  value: { color: '#1e293b', fontSize: 16, fontWeight: '600' },
});
