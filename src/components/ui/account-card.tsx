import React from 'react';
import {
  View,
  Text,
  Image,
  ViewStyle,
  TextStyle,
  ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from './card';
import { BankAccount } from '../../types';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants';
import { formatCurrency, getAccountTypeColor } from '../../utils';

export interface AccountCardProps {
  account: BankAccount;
  onPress?: (account: BankAccount) => void;
  showDetails?: boolean;
  style?: ViewStyle;
  isSelected?: boolean;
}

const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onPress,
  showDetails = true,
  style,
  isSelected = false,
}) => {
  const accountTypeColor = getAccountTypeColor(account.accountType);
  const isNegativeBalance = account.balance < 0;
  
  const gradientColors = [
    accountTypeColor,
    accountTypeColor + '88', // Add transparency
  ];

  // Helper function to determine image source type
  const getImageSource = (logo: any): ImageSourcePropType => {
    if (typeof logo === 'string' && (logo.startsWith('http') || logo.startsWith('https'))) {
      return { uri: logo };
    }
    return logo; // Assume it's a local asset imported with require()
  };

  const getBalanceStyle = (): TextStyle => ({
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    color: Colors.background,
    marginBottom: Spacing.xs,
  });

  const getAccountNameStyle = (): TextStyle => ({
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semiBold,
    color: Colors.background,
    marginBottom: Spacing.xs,
  });

  const getAccountNumberStyle = (): TextStyle => ({
    fontSize: Typography.sizes.sm,
    color: Colors.background,
    opacity: 0.9,
    marginBottom: Spacing.md,
  });

  const getBankInfoStyle = (): ViewStyle => ({
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  });

  const getBankNameStyle = (): TextStyle => ({
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    color: Colors.background,
    opacity: 0.9,
  });

  const getAccountTypeStyle = (): TextStyle => ({
    fontSize: Typography.sizes.xs,
    textTransform: 'uppercase',
    fontWeight: Typography.weights.semiBold,
    color: Colors.background,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  });

  const getCardStyle = (): ViewStyle => ({
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.sm,
    ...(isSelected && {
      transform: [{ scale: 1.02 }],
    }),
    ...style,
  });

  const handlePress = () => {
    onPress?.(account);
  };

  return (
    <Card
      variant="gradient"
      gradientColors={gradientColors}
      onPress={handlePress}
      style={getCardStyle()}
      accessibilityLabel={`${account.accountName} account with balance ${formatCurrency(account.balance, account.currency)}`}
      accessibilityHint="Double tap to view account details"
    >
      <View>
        {/* Balance Section */}
        <View style={{ marginBottom: Spacing.md }}>
          <Text style={getBalanceStyle()}>
            {isNegativeBalance && '-'}
            {formatCurrency(Math.abs(account.balance), account.currency)}
          </Text>
          <Text style={getAccountNameStyle()}>{account.accountName}</Text>
          <Text style={getAccountNumberStyle()}>{account.accountNumber}</Text>
        </View>

        {/* Bank Info Section */}
        {showDetails && (
          <View style={getBankInfoStyle()}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {account.bankLogo ? (
                <Image
                  source={getImageSource(account.bankLogo)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: BorderRadius.sm,
                    marginRight: Spacing.sm,
                  }}
                  resizeMode="contain"
                />
              ) : (
                <Ionicons
                  name="card"
                  size={24}
                  color={Colors.background}
                  style={{ marginRight: Spacing.sm }}
                />
              )}
              <Text style={getBankNameStyle()}>{account.bankName}</Text>
            </View>
            
            <Text style={getAccountTypeStyle() as any}>
              {account.accountType}
            </Text>
          </View>
        )}

        {/* Status Indicator */}
        {isSelected && (
          <View
            style={{
              position: 'absolute',
              top: -Spacing.sm,
              right: -Spacing.sm,
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              borderRadius: BorderRadius.full,
              padding: Spacing.xs,
            }}
          >
            <Ionicons name="checkmark" size={16} color={Colors.background} />
          </View>
        )}
      </View>
    </Card>
  );
};

export default AccountCard;
