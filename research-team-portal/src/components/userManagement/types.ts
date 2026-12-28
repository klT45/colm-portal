export interface UserFormData {
  username: string;
  email: string;
  phone: string;
  realName: string;
  password: string;
  status: number;
  roles: string[];
}

export const initialFormData: UserFormData = {
  username: '',
  email: '',
  phone: '',
  realName: '',
  password: '',
  status: 1,
  roles: ['internal'],
};

export type RoleFilter = 'all' | 'admin' | 'internal' | 'user';
