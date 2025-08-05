import { User, BankAccount, LoginCredentials, SignupCredentials } from '../types';

// Base URL for MockAPI
const API_BASE_URL = 'https://688fc805f21ab1769f8a160d.mockapi.io/api/v1';

// Helper function for API calls
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

// Mock bank accounts data (since MockAPI doesn't have accounts endpoint)
const MOCK_ACCOUNTS: BankAccount[] = [
  {
    id: '1',
    accountNumber: '24****1234',
    accountName: 'Savings Account',
    accountType: 'savings',
    type: 'savings',
    balance: 5420.50,
    currency: 'NGN',
    bankName: 'Interswitch',
    bankLogo: require('@/assets/images/banks/interswitch_logo.png'),
    isActive: true,
    lastTransaction: '2024-08-02T15:30:00Z',
    recentTransactions: [
      {
        id: 't1',
        accountId: '1',
        type: 'debit',
        amount: 45.67,
        description: 'Grocery Store',
        category: 'Shopping',
        date: '2024-08-03T10:30:00Z',
        balance: 5420.50,
        status: 'completed',
        reference: 'TXN001'
      },
      {
        id: 't2',
        accountId: '1',
        type: 'credit',
        amount: 1200.00,
        description: 'Salary Deposit',
        category: 'Deposit',
        date: '2024-08-01T09:00:00Z',
        balance: 5466.17,
        status: 'completed',
        reference: 'TXN002'
      }
    ]
  },
  {
    id: '2',
    accountNumber: '75****5678',
    accountName: 'Dollar Account',
    accountType: 'current',
    type: 'current',
    balance: 15750.25,
    currency: 'USD',
    bankName: 'FCMB',
    bankLogo: require('@/assets/images/banks/fcmb.png'),
    isActive: true,
    lastTransaction: '2024-08-01T09:15:00Z',
    recentTransactions: [
      {
        id: 't3',
        accountId: '2',
        type: 'credit',
        amount: 500.00,
        description: 'Transfer from Checking',
        category: 'Transfer',
        date: '2024-08-01T09:15:00Z',
        balance: 15750.25,
        status: 'completed',
        reference: 'TXN003'
      }
    ]
  },
  {
    id: '3',
    accountNumber: '****9012',
    accountName: 'Credit Card',
    accountType: 'credit',
    type: 'credit',
    balance: -2340.75,
    currency: 'USD',
    bankName: 'Grey',
    bankLogo: require('@/assets/images/banks/grey.png'),
    isActive: true,
    lastTransaction: '2024-08-03T11:45:00Z',
    recentTransactions: [
      {
        id: 't4',
        accountId: '3',
        type: 'debit',
        amount: 89.99,
        description: 'Online Purchase',
        category: 'Shopping',
        date: '2024-08-03T11:45:00Z',
        balance: -2340.75,
        status: 'completed',
        reference: 'TXN004'
      }
    ]
  },
  {
    id: '4',
    accountNumber: '****3456',
    accountName: 'Investment Portfolio',
    accountType: 'investment',
    type: 'investment',
    balance: 45680.90,
    currency: 'USD',
    bankName: 'Fidelity',
    bankLogo: 'https://logos-world.net/wp-content/uploads/2021/02/Fidelity-Logo.png',
    isActive: true,
    lastTransaction: '2024-08-02T16:20:00Z',
    recentTransactions: [
      {
        id: 't5',
        accountId: '4',
        type: 'credit',
        amount: 250.00,
        description: 'Dividend Payment',
        category: 'Investment',
        date: '2024-08-02T16:20:00Z',
        balance: 45680.90,
        status: 'completed',
        reference: 'TXN005'
      }
    ]
  },
];

export const authAPI = {
  async signup(credentials: SignupCredentials): Promise<{ user: User; token: string }> {
    try {
      // First check if user already exists
      const existingUsers = await apiCall('/users');
      const userExists = existingUsers.find((user: User) => user.username === credentials.username || user.email === credentials.email);
      
      if (userExists) {
        throw new Error('User with this username or email already exists');
      }

      // Create new user
      const newUser = await apiCall('/users', {
        method: 'POST',
        body: JSON.stringify({
          username: credentials.username,
          name: credentials.name,
          email: credentials.email,
          password: credentials.password, // In production, this should be hashed
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        }),
      });

      // Create user object without password
      const user: User = {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        profileImage: newUser.profileImage,
        createdAt: newUser.createdAt,
        lastLogin: newUser.lastLogin,
      };

      return {
        user,
        token: `token_${user.id}_${Date.now()}`,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  },

  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    try {
      // Get all users from MockAPI
      const users = await apiCall('/users');
      
      // Find user by username
      const foundUser = users.find((user: any) => user.username === credentials.username);
      
      if (!foundUser || foundUser.password !== credentials.password) {
        throw new Error('Invalid username or password');
      }

      // Update last login
      const updatedUser = await apiCall(`/users/${foundUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...foundUser,
          lastLogin: new Date().toISOString(),
        }),
      });

      // Create user object without password
      const user: User = {
        id: updatedUser.id,
        username: updatedUser.username,
        name: updatedUser.name,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
        createdAt: updatedUser.createdAt,
        lastLogin: updatedUser.lastLogin,
      };

      return {
        user,
        token: `token_${user.id}_${Date.now()}`,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  async getUserById(userId: string): Promise<User> {
    try {
      const userData = await apiCall(`/users/${userId}`);
      
      const user: User = {
        id: userData.id,
        username: userData.username,
        name: userData.name,
        email: userData.email,
        profileImage: userData.profileImage,
        createdAt: userData.createdAt,
        lastLogin: userData.lastLogin,
      };

      return user;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get user');
    }
  },

  async getAllUsers(): Promise<User[]> {
    try {
      const usersData = await apiCall('/users');
      
      return usersData.map((userData: any) => ({
        id: userData.id,
        username: userData.username,
        name: userData.name,
        email: userData.email,
        profileImage: userData.profileImage,
        createdAt: userData.createdAt,
        lastLogin: userData.lastLogin,
      }));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get users');
    }
  },

  async verifyToken(token: string): Promise<User> {
    try {
      // Extract user ID from token (simple implementation)
      const userId = token.split('_')[1];
      if (!userId) {
        throw new Error('Invalid token');
      }
      
      return await this.getUserById(userId);
    } catch (error: any) {
      throw new Error('Invalid token');
    }
  },

  async refreshToken(token: string): Promise<string> {
    try {
      const userId = token.split('_')[1];
      if (!userId) {
        throw new Error('Invalid token');
      }
      
      // Verify user still exists
      await this.getUserById(userId);
      
      return `token_${userId}_${Date.now()}`;
    } catch (error: any) {
      throw new Error('Invalid token');
    }
  },
};

export const accountsAPI = {
  async getAccounts(): Promise<BankAccount[]> {
    // For now, return mock data since MockAPI doesn't have accounts endpoint
    // In a real app, you would call the accounts endpoint
    return new Promise((resolve) => {
      setTimeout(() => resolve(MOCK_ACCOUNTS), 1200);
    });
  },

  async getUserAccounts(userId: string): Promise<BankAccount[]> {
    // In a real app, filter accounts by user ID
    // For demo purposes, return all mock accounts
    return new Promise((resolve) => {
      setTimeout(() => resolve(MOCK_ACCOUNTS), 1200);
    });
  },

  async getAccountById(accountId: string): Promise<BankAccount> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const account = MOCK_ACCOUNTS.find(acc => acc.id === accountId);
        if (!account) {
          reject(new Error('Account not found'));
        } else {
          resolve(account);
        }
      }, 800);
    });
  },

  async updateAccountBalance(accountId: string, newBalance: number): Promise<BankAccount> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const account = MOCK_ACCOUNTS.find(acc => acc.id === accountId);
        if (!account) {
          reject(new Error('Account not found'));
        } else {
          account.balance = newBalance;
          account.lastTransaction = new Date().toISOString();
          resolve(account);
        }
      }, 1000);
    });
  },
};

export default {
  auth: authAPI,
  accounts: accountsAPI,
};
