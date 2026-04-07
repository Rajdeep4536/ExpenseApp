import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '../theme/ThemeContext';
import { radius, shadows } from '../theme/theme';
import { ChartIcon, HomeIcon, PlusIcon, UserIcon, WalletIcon } from '../components/icons/AppIcons';
import { PressableScale } from '../components/PressableScale';

const icons = {
  Home: HomeIcon,
  Budget: WalletIcon,
  AddExpense: PlusIcon,
  Insights: ChartIcon,
  Profile: UserIcon,
};

const hiddenRoutes = new Set([
  'EditExpense',
  'ProfileInformation',
  'ProfileNotifications',
  'ProfilePrivacy',
  'ProfileExport',
  'ProfileHelp',
  'ProfileMonthlyStory',
  'ProfileReferrals',
]);

function TabItem({
  isFocused,
  isSpecial,
  label,
  onPress,
  routeName,
}: {
  isFocused: boolean;
  isSpecial: boolean;
  label: string;
  onPress: () => void;
  routeName: keyof typeof icons;
}) {
  const { theme } = useTheme();
  const Icon = icons[routeName];
  const animated = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(animated, {
      damping: 14,
      stiffness: 180,
      toValue: isFocused ? 1 : 0,
      useNativeDriver: true,
    }).start();
  }, [animated, isFocused]);

  return (
    <PressableScale onPress={onPress} scaleTo={isSpecial ? 0.92 : 0.96} style={styles.item}>
      <Animated.View
        style={[
          styles.innerItem,
          isSpecial ? styles.specialContainer : undefined,
          {
            transform: [
              {
                scale: animated.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, isSpecial ? 1.06 : 1.02],
                }),
              },
            ],
          },
        ]}>
        {isSpecial ? (
          <View style={[styles.specialButton, shadows.floating]}>
            <Icon color={theme.colors.surface} size={24} />
          </View>
        ) : (
          <>
            <Icon color={isFocused ? theme.colors.primary : theme.colors.textMuted} size={20} />
            <Text
              style={[
                styles.label,
                { color: isFocused ? theme.colors.primary : theme.colors.textMuted },
              ]}>
              {label}
            </Text>
          </>
        )}
      </Animated.View>
    </PressableScale>
  );
}

export function CustomTabBar({ navigation, state }: BottomTabBarProps) {
  const { theme } = useTheme();
  const currentRoute = state.routes[state.index];

  if (currentRoute?.name && hiddenRoutes.has(currentRoute.name)) {
    return null;
  }

  const visibleRoutes = state.routes.filter(route => route.name in icons);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
          shadows.card,
        ]}>
        {visibleRoutes.map(route => (
          <TabItem
            key={route.key}
            isFocused={state.routes[state.index]?.key === route.key}
            isSpecial={route.name === 'AddExpense'}
            label={route.name === 'AddExpense' ? '' : route.name === 'Budget' ? 'Budget' : route.name}
            onPress={() => navigation.navigate(route.name)}
            routeName={route.name as keyof typeof icons}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  tabBar: {
    alignItems: 'center',
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 80,
    justifyContent: 'space-around',
    paddingBottom: 20,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  item: {
    alignItems: 'center',
    flex: 1,
  },
  innerItem: {
    alignItems: 'center',
    gap: 4,
    justifyContent: 'center',
  },
  specialContainer: {
    marginTop: -24,
  },
  specialButton: {
    alignItems: 'center',
    backgroundColor: '#3B51D3',
    borderRadius: radius.pill,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
  },
});
