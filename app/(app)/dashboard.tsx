import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { AccountCard } from '@/src/components/ui';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { fetchAccountsStart, fetchAccountsSuccess, fetchAccountsFailure, selectAccount } from '@/src/store/accounts-slice';
import { Colors, Typography, Spacing } from '@/src/constants';
import { accountsAPI } from '@/src/services/api';
import { BankAccount } from '@/src/types';
import { formatCurrency } from '@/src/utils';
const { width: screenWidth } = Dimensions.get('window');
const CARD_WIDTH = screenWidth - (Spacing.lg * 2);

export default function DashboardScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { accounts, selectedAccount, loading } = useAppSelector((state) => state.accounts);
  
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadAccounts();
  }, []);

  useEffect(() => {
    if (!user) {
      router.replace('/(auth)/login');
    }
  }, [user]);

  const loadAccounts = async () => {
    try {
      dispatch(fetchAccountsStart());
      const accountsData = await accountsAPI.getAccounts();
      dispatch(fetchAccountsSuccess(accountsData));
      
      if (accountsData.length > 0 && !selectedAccount) {
        dispatch(selectAccount(accountsData[0]));
      }
    } catch (error: any) {
      dispatch(fetchAccountsFailure(error.message));
    }
  };

  const handleRefresh = () => {
    loadAccounts();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    let timeGreeting = '';
    
    if (hour < 12) {
      timeGreeting = 'Good morning';
    } else if (hour < 17) {
      timeGreeting = 'Good afternoon';
    } else {
      timeGreeting = 'Good evening';
    }
    
    // Use the user's actual name from Redux store
    const userName = user?.name || user?.firstName || 'there';
    return `${timeGreeting}, ${userName}!`;
  };

  const onAccountPress = (account: BankAccount) => {
    dispatch(selectAccount(account));
  };

  const getAccountActions = () => [
    {
      icon: 'send' as keyof typeof Ionicons.glyphMap,
      label: 'Transfer',
      onPress: () => router.push('/transfer'),
      color: Colors.primary,
    },
    {
      icon: 'card' as keyof typeof Ionicons.glyphMap,
      label: 'Pay Bills',
      onPress: () => console.log('Pay Bills'),
      color: Colors.secondary,
    },
    {
      icon: 'add-circle' as keyof typeof Ionicons.glyphMap,
      label: 'Deposit',
      onPress: () => console.log('Deposit'),
      color: Colors.accent,
    },
    {
      icon: 'trending-up' as keyof typeof Ionicons.glyphMap,
      label: 'Invest',
      onPress: () => console.log('Invest'),
      color: Colors.success,
    },
  ];

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Greeting */}
        <LinearGradient
          colors={Colors.gradient.primary as any}
          style={styles.header}
        >
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.subtitle}>What would you like to do today?</Text>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {getAccountActions().map((action, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.actionButton, { backgroundColor: action.color }]}
                onPress={action.onPress}
              >
                <Ionicons name={action.icon} size={24} color={Colors.background} />
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bank Accounts Section */}
        <View style={styles.accountsSection}>
          <Text style={styles.sectionTitle}>Your Accounts</Text>
          
          {accounts.length > 0 ? (
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.accountsScrollContainer}
              snapToInterval={CARD_WIDTH + Spacing.md}
              decelerationRate="fast"
            >
              {accounts.map((account, index) => (
                <View key={account.id} style={styles.accountCardContainer}>
                  <AccountCard
                    account={account}
                    onPress={() => onAccountPress(account)}
                    isSelected={selectedAccount?.id === account.id}
                  />
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="card-outline" size={48} color={Colors.textLight} />
              <Text style={styles.emptyStateText}>No accounts found</Text>
              <Text style={styles.emptyStateSubtext}>
                Contact your bank to add accounts
              </Text>
            </View>
          )}
        </View>

        {/* Recent Transactions */}
        {selectedAccount && selectedAccount.recentTransactions && (
          <View style={styles.transactionsSection}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <View style={styles.transactionsList}>
              {selectedAccount.recentTransactions.slice(0, 5).map((transaction) => (
                <View key={transaction.id} style={styles.transactionItem}>
                  <View style={styles.transactionIcon}>
                    <Ionicons
                      name={transaction.type === 'credit' ? 'arrow-down' : 'arrow-up'}
                      size={20}
                      color={transaction.type === 'credit' ? Colors.success : Colors.error}
                    />
                  </View>
                  <View style={styles.transactionDetails}>
                    <Text style={styles.transactionDescription}>
                      {transaction.description}
                    </Text>
                    <Text style={styles.transactionDate}>
                      {new Date(transaction.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color: transaction.type === 'credit' ? Colors.success : Colors.error,
                      },
                    ]}
                  >
                    {transaction.type === 'credit' ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount), selectedAccount.currency)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greetingContainer: {
    marginTop: Spacing.md,
  },
  greeting: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    color: Colors.background,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    color: Colors.background,
    opacity: 0.9,
  },
  actionsContainer: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semiBold,
    color: Colors.onBackground,
    marginBottom: Spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    aspectRatio: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  actionLabel: {
    color: Colors.background,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.xs,
  },
  accountsSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  accountsScrollContainer: {
    paddingHorizontal: Spacing.sm,
  },
  accountCardContainer: {
    width: CARD_WIDTH,
    marginHorizontal: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyStateText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.medium,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  emptyStateSubtext: {
    fontSize: Typography.sizes.sm,
    color: Colors.textLight,
    marginTop: Spacing.xs,
  },
  transactionsSection: {
    paddingHorizontal: Spacing.lg,
  },
  transactionsList: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    color: Colors.onSurface,
  },
  transactionDate: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semiBold,
  },
});
