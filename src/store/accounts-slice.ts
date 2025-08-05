import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AccountsState, BankAccount } from '../types';

const initialState: AccountsState = {
  accounts: [],
  selectedAccount: null,
  loading: false,
  error: null,
};

const accountsSlice = createSlice({
  name: 'accounts',
  initialState,
  reducers: {
    fetchAccountsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAccountsSuccess: (state, action: PayloadAction<BankAccount[]>) => {
      state.accounts = action.payload;
      state.loading = false;
      state.error = null;
      // Set first account as selected if none is selected
      if (!state.selectedAccount && action.payload.length > 0) {
        state.selectedAccount = action.payload[0];
      }
    },
    fetchAccountsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    selectAccount: (state, action: PayloadAction<BankAccount>) => {
      state.selectedAccount = action.payload;
    },
    updateAccountBalance: (state, action: PayloadAction<{ accountId: string; balance: number }>) => {
      const account = state.accounts.find(acc => acc.id === action.payload.accountId);
      if (account) {
        account.balance = action.payload.balance;
      }
      if (state.selectedAccount && state.selectedAccount.id === action.payload.accountId) {
        state.selectedAccount.balance = action.payload.balance;
      }
    },
    clearAccountsError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchAccountsStart,
  fetchAccountsSuccess,
  fetchAccountsFailure,
  selectAccount,
  updateAccountBalance,
  clearAccountsError,
} = accountsSlice.actions;

export default accountsSlice.reducer;
