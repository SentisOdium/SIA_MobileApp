export type UserRole = 'student' | 'instructor' | 'admin';

export interface StudentProfile {
  student_id: number;
  user_id: number;
  student_no: string;
  first_name: string;
  middle_name?: string | null;
  surname: string;
  address?: string | null;
  birthday?: string | null;
  username: string;
  role: 'student';
  created_at?: string;
}

export interface InstructorProfile {
  instructor_id: number;
  user_id: number;
  id_no: string;
  first_name: string;
  middle_name?: string | null;
  surname: string;
  address?: string | null;
  birthday?: string | null;
  username: string;
  role: 'instructor';
  created_at?: string;
}

export type UserProfile = StudentProfile | InstructorProfile | Record<string, any>;

export interface User {
  user_id: number;
  username: string;
  role: UserRole;
  created_at?: string;
  profile: UserProfile | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: User;
}

export interface RegisterStudentData {
  username: string;
  password: string;
  first_name: string;
  middle_name?: string;
  surname: string;
  address: string;
  student_no: string;
  birthday: string;
}
