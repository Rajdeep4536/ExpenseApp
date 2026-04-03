import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors } from '../theme/colors';
import { radius, shadows } from '../theme/theme';
import { ChartIcon, HomeIcon, PlusIcon, UsersIcon, UserIcon } from '../components/icons/AppIcons';
import { PressableScale } from '../components/PressableScale';

const icons = {
  Home: HomeIcon,
  Groups: UsersIcon,
  AddExpense: PlusIcon,
  Insights: ChartIcon,
  Profile: UserIcon,
};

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
            <Icon color={colors.surface} size={24} />
          </View>
        ) : (
          <>
            <Icon color={isFocused ? colors.primary : colors.textMuted} size={20} />
            <Text style={[styles.label, isFocused && styles.activeLabel]}>{label}</Text>
          </>
        )}
      </Animated.View>
    </PressableScale>
  );
}

export function CustomTabBar({ navigation, state }: BottomTabBarProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.tabBar, shadows.card]}>
        {state.routes.map((route, index) => (
          <TabItem
            key={route.key}
            isFocused={state.index === index}
            isSpecial={route.name === 'AddExpense'}
            label={route.name === 'AddExpense' ? '' : route.name}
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
    bottom: 16,
    left: 16,
    position: 'absolute',
    right: 16,
  },
  tabBar: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    flexDirection: 'row',
    height: 78,
    justifyContent: 'space-around',
    paddingBottom: 8,
    paddingHorizontal: 8,
    paddingTop: 6,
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
    marginTop: -28,
  },
  specialButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  activeLabel: {
    color: colors.primary,
  },
});
