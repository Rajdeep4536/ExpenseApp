import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { enableScreens } from 'react-native-screens';
import { CustomTabBar } from './CustomTabBar';
import { AddExpenseScreen } from '../screens/AddExpenseScreen';
import { GroupsScreen } from '../screens/GroupsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useTheme } from '../theme/ThemeContext';

enableScreens();

export type RootTabParamList = {
  Home: undefined;
  Groups: undefined;
  AddExpense: undefined;
  Insights: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function renderTabBar(props: any) {
  return <CustomTabBar {...props} />;
}

function HomeRoute() {
  const navigation = useNavigation<any>();

  return (
    <HomeScreen
      onQuickAction={screen => navigation.navigate(screen)}
    />
  );
}

export function AppNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.colors.background },
      }}
      tabBar={renderTabBar}>
      <Tab.Screen component={HomeRoute} name="Home" />
      <Tab.Screen component={GroupsScreen} name="Groups" />
      <Tab.Screen component={AddExpenseScreen} name="AddExpense" />
      <Tab.Screen component={InsightsScreen} name="Insights" />
      <Tab.Screen component={ProfileScreen} name="Profile" />
    </Tab.Navigator>
  );
}
