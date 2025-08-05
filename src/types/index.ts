export interface User {
  id: string;
  username: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  profileImage?: string;
  createdAt: string;
  lastLogin: string;
}

export interface BankAccount {
  id: string;
  accountNumber: string;
  accountName: string;
  accountType: 'current' | 'savings' | 'credit' | 'investment';
  type?: 'current' | 'savings' | 'credit' | 'investment'; // Alias for compatibility
  balance: number;
  currency: string;
  bankName: string;
  bankLogo?: string;
  isActive: boolean;
  lastTransaction?: string;
  recentTransactions?: Transaction[];
}

export interface Transaction {
  id: string;
  accountId: string;
  type: 'debit' | 'credit';
  amount: number;
  description: string;
  category: string;
  date: string;
  balance: number;
  reference?: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface SignupCredentials {
  username: string;
  password: string;
  name: string;
  email: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  useBiometrics: boolean;
}

export interface AccountsState {
  accounts: BankAccount[];
  selectedAccount: BankAccount | null;
  loading: boolean;
  error: string | null;
}

export interface RootState {
  auth: AuthState;
  accounts: AccountsState;
}

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  AccountDetail: { accountId: string };
  Settings: undefined;
};

export type DrawerParamList = {
  Home: undefined;
  Accounts: undefined;
  Transactions: undefined;
  Settings: undefined;
  Logout: undefined;
};
