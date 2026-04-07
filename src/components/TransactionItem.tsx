import React from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import {AnimatedCard} from './AnimatedCard';
import {AppCard} from './AppCard';
import {PressableScale} from './PressableScale';
import {useTheme} from '../theme/ThemeContext';
import {formatCurrency} from '../utils/currency';
import { CheckIcon } from './icons/AppIcons';
import { Vibration } from 'react-native';

type Props = {
  expenseId: string;
  amount: number;
  category?: string;
  Icon: React.ComponentType<{color?: string; size?: number}>;
  index?: number;
  merchantColor?: string;
  name: string;
  onPressExpense?: (expenseId: string) => void;
  onToggleSelection?: (expenseId: string) => void;
  onEnterSelectionMode?: (expenseId: string) => void;
  paymentMethod?: string;
  time: string;
  isSelected?: boolean;
  selectionMode?: boolean;
};

const toRgba = (hexColor: string, alpha: number) => {
  const normalized = hexColor.replace('#', '');
  if (normalized.length !== 6) {
    return `rgba(59, 81, 211, ${alpha})`;
  }
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

function TransactionItemComponent({
  expenseId,
  amount,
  category,
  Icon,
  index = 0,
  merchantColor,
  name,
  onPressExpense,
  onToggleSelection,
  onEnterSelectionMode,
  paymentMethod,
  time,
  isSelected = false,
  selectionMode = false,
}: Props) {
  const {theme} = useTheme();
  const selectionScale = React.useRef(new Animated.Value(1)).current;
  const checkAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.spring(selectionScale, {
      toValue: isSelected ? 0.98 : 1,
      damping: 18,
      stiffness: 230,
      mass: 0.9,
      useNativeDriver: true,
    }).start();

    Animated.spring(checkAnim, {
      toValue: isSelected && selectionMode ? 1 : 0,
      damping: 14,
      stiffness: 220,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [checkAnim, isSelected, selectionMode, selectionScale]);

  const handlePress = () => {
    if (selectionMode) {
      onToggleSelection?.(expenseId);
    } else {
      onPressExpense?.(expenseId);
    }
  };

  const handleLongPress = () => {
    Vibration.vibrate(50);
    if (selectionMode) {
      onToggleSelection?.(expenseId);
    } else {
      onEnterSelectionMode?.(expenseId);
    }
  };

  const checkOpacity = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const checkScale = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.7, 1],
  });

  return (
    <AnimatedCard delay={index * 70}>
      <Animated.View style={{transform: [{scale: selectionScale}]}}>
        <PressableScale
          disabled={!onPressExpense && !onToggleSelection && !onEnterSelectionMode}
          onPress={handlePress}
          onLongPress={handleLongPress}
          scaleTo={0.99}
        >
          <AppCard
            elevated={false}
            style={[
              styles.card,
              isSelected && [
                styles.selectedCard,
                {
                  borderColor: theme.colors.primary,
                  backgroundColor: toRgba(theme.colors.primary, 0.1),
                },
              ],
            ]}>
            <View style={styles.leftSection}>
              {selectionMode && (
                <Animated.View
                  style={[
                    styles.checkIndicator,
                    {
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.surfaceAlt,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      opacity: checkOpacity,
                      transform: [{scale: checkScale}],
                    },
                  ]}>
                  {isSelected ? <CheckIcon size={10} color="#FFFFFF" /> : null}
                </Animated.View>
              )}
              <View
                style={[
                  styles.iconWrap,
                  {backgroundColor: merchantColor ?? theme.colors.accent},
                ]}>
                <Icon color="#FFFFFF" size={18} />
              </View>
            </View>
            <View style={styles.info}>
              <Text numberOfLines={1} style={[styles.name, {color: theme.colors.text}]}>
                {name}
              </Text>
              <Text style={[styles.time, {color: theme.colors.textMuted}]}>
                {category ? `${category} • ${paymentMethod ?? 'UPI'}` : time}
              </Text>
              {category ? (
                <Text style={[styles.subtleTime, {color: theme.colors.textSoft}]}>{time}</Text>
              ) : null}
            </View>
            <Text
              style={[
                styles.amount,
                {color: amount >= 0 ? theme.colors.success : theme.colors.danger},
              ]}>
              {formatCurrency(amount)}
            </Text>
          </AppCard>
        </PressableScale>
      </Animated.View>
    </AnimatedCard>
  );
}
export const TransactionItem = React.memo(
  TransactionItemComponent,
  (prev, next) =>
    prev.expenseId === next.expenseId &&
    prev.index === next.index &&
    prev.isSelected === next.isSelected &&
    prev.selectionMode === next.selectionMode &&
    prev.amount === next.amount &&
    prev.category === next.category &&
    prev.name === next.name &&
    prev.paymentMethod === next.paymentMethod &&
    prev.time === next.time &&
    prev.merchantColor === next.merchantColor &&
    prev.Icon === next.Icon,
);

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 12,
  },
  selectedCard: {
    borderWidth: 1,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  checkIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
    marginTop: 3,
  },
  subtleTime: {
    fontSize: 11,
    marginTop: 2,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});
