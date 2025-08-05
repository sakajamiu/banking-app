import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { AccountCard } from '../components/ui';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchAccountsStart, fetchAccountsSuccess, fetchAccountsFailure, selectAccount } from '../store/accounts-slice';
import { Colors, Typography, Spacing } from '../constants';
import { accountsAPI } from '../services/api';
import { BankAccount } from '../types';

const { width: screenWidth } = Dimensions.get('window');
const CARD_WIDTH = screenWidth - (Spacing.lg * 2);

const DashboardScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { accounts, selectedAccount, loading } = useAppSelector((state) => state.accounts);
  
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    if (!user?.id) return;

    dispatch(fetchAccountsStart());
    
    try {
      const userAccounts = await accountsAPI.getUserAccounts(user.id);
      dispatch(fetchAccountsSuccess(userAccounts));
    } catch (error: any) {
      dispatch(fetchAccountsFailure(error.message || 'Failed to load accounts'));
    }
  };

  const handleAccountSelect = (account: BankAccount) => {
    dispatch(selectAccount(account));
  };

  const getTotalBalance = () => {
    return accounts.reduce((total, account) => {
      if (account.accountType === 'credit') {
        return total - Math.abs(account.balance); // Credit balances are negative
      }
      return total + account.balance;
    }, 0);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadAccounts} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}, {user?.name?.split(' ')[0] || 'User'}
            </Text>
            <Text style={styles.totalBalanceLabel}>Total Balance</Text>
            <Text style={styles.totalBalance}>
              {formatCurrency(getTotalBalance())}
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <View style={styles.quickActionItem}>
              <Text style={styles.quickActionText}>Transfer</Text>
            </View>
            <View style={styles.quickActionItem}>
              <Text style={styles.quickActionText}>Pay Bills</Text>
            </View>
            <View style={styles.quickActionItem}>
              <Text style={styles.quickActionText}>Deposit</Text>
            </View>
          </View>
        </View>

        {/* Accounts Section */}
        <View style={styles.accountsSection}>
          <Text style={styles.sectionTitle}>Your Accounts</Text>
          
          {accounts.length > 0 ? (
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.accountsContainer}
              snapToInterval={CARD_WIDTH + Spacing.md}
              decelerationRate="fast"
            >
              {accounts.map((account, index) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onPress={handleAccountSelect}
                  isSelected={selectedAccount?.id === account.id}
                  style={styles.accountCard}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.noAccountsContainer}>
              <Text style={styles.noAccountsText}>No accounts found</Text>
            </View>
          )}
        </View>

        {/* Recent Transactions */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <View style={styles.transactionItem}>
            <Text style={styles.transactionText}>Coffee Shop Purchase</Text>
            <Text style={styles.transactionAmount}>-$4.50</Text>
          </View>
          <View style={styles.transactionItem}>
            <Text style={styles.transactionText}>Salary Deposit</Text>
            <Text style={[styles.transactionAmount, styles.positiveAmount]}>+$3,500.00</Text>
          </View>
          <View style={styles.transactionItem}>
            <Text style={styles.transactionText}>Grocery Store</Text>
            <Text style={styles.transactionAmount}>-$125.30</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  greeting: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  totalBalanceLabel: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  totalBalance: {
    fontSize: Typography.sizes.xxxl,
    fontWeight: Typography.weights.bold,
    color: Colors.text,
  },
  quickActionsContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semiBold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    flex: 1,
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.lg,
    marginHorizontal: Spacing.xs,
    borderRadius: 12,
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    color: Colors.text,
  },
  accountsSection: {
    marginBottom: Spacing.xl,
  },
  accountsContainer: {
    paddingLeft: Spacing.md,
  },
  accountCard: {
    width: CARD_WIDTH,
    marginRight: Spacing.md,
  },
  noAccountsContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  noAccountsText: {
    fontSize: Typography.sizes.md,
    color: Colors.textSecondary,
  },
  transactionsSection: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  transactionText: {
    fontSize: Typography.sizes.md,
    color: Colors.text,
  },
  transactionAmount: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semiBold,
    color: Colors.error,
  },
  positiveAmount: {
    color: Colors.success,
  },
});

export default DashboardScreen;
