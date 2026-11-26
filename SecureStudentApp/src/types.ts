export type Role = 'admin' | 'etudiant';

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

export type Student = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  filiere: string;
  niveau: string;
};

export type StudentInput = Omit<Student, 'id'>;

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  Students: undefined;
  StudentForm: { student?: Student } | undefined;
  Profile: undefined;
};
