import React, { Fragment, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { enableScreens } from 'react-native-screens';
import { CustomTabBar } from './CustomTabBar';
import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { EditExpenseScreen } from '../screens/EditExpenseScreen';
import { BudgetScreen } from '../screens/BudgetScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ExportDataScreen } from '../screens/profile/ExportDataScreen';
import { HelpSupportScreen } from '../screens/profile/HelpSupportScreen';
import { NotificationsSettingsScreen } from '../screens/profile/NotificationsSettingsScreen';
import { PrivacyScreen } from '../screens/profile/PrivacyScreen';
import { ProfileInformationScreen } from '../screens/profile/ProfileInformationScreen';
import { MonthlyStoryScreen } from '../screens/profile/MonthlyStoryScreen';
import { ReferralInviteScreen } from '../screens/profile/ReferralInviteScreen';
import { useAuth } from '../context/AuthContext';
import { AppReadyGate } from '../context/AppReadyContext';
import { initializeExpenseStore, resetExpenseStore } from '../store/expenseStore';
import { PushNotificationManager } from '../components/PushNotificationManager';
import { useTheme } from '../theme/ThemeContext';

enableScreens();

export type RootTabParamList = {
  Home: undefined;
  Budget: undefined;
  AddExpense: undefined;
  EditExpense: { expenseId: string; expense?: object };
  Insights: undefined;
  Profile: undefined;
  ProfileInformation: undefined;
  ProfileNotifications: undefined;
  ProfilePrivacy: undefined;
  ProfileExport: undefined;
  ProfileHelp: undefined;
  ProfileMonthlyStory: undefined;
  ProfileReferrals: undefined;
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
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) {
      resetExpenseStore();
      return;
    }

    initializeExpenseStore(user.uid).catch(() => {
      // The store exposes the error state to screens, so we only prevent an unhandled promise here.
    });

    return () => {
      resetExpenseStore();
    };
  }, [user?.uid]);

  return (
    <Fragment>
      <PushNotificationManager />
      <AppReadyGate>
        <Tab.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: theme.colors.background },
          }}
          tabBar={renderTabBar}>
          <Tab.Screen component={HomeRoute} name="Home" />
          <Tab.Screen component={BudgetScreen} name="Budget" />
          <Tab.Screen component={AddTransactionScreen} name="AddExpense" />
          <Tab.Screen component={EditExpenseScreen} name="EditExpense" options={{ headerShown: false }} />
          <Tab.Screen component={InsightsScreen} name="Insights" />
          <Tab.Screen component={ProfileScreen} name="Profile" />
          <Tab.Screen component={ProfileInformationScreen} name="ProfileInformation" options={{ headerShown: false }} />
          <Tab.Screen component={NotificationsSettingsScreen} name="ProfileNotifications" options={{ headerShown: false }} />
          <Tab.Screen component={PrivacyScreen} name="ProfilePrivacy" options={{ headerShown: false }} />
          <Tab.Screen component={ExportDataScreen} name="ProfileExport" options={{ headerShown: false }} />
          <Tab.Screen component={HelpSupportScreen} name="ProfileHelp" options={{ headerShown: false }} />
          <Tab.Screen component={MonthlyStoryScreen} name="ProfileMonthlyStory" options={{ headerShown: false }} />
          <Tab.Screen component={ReferralInviteScreen} name="ProfileReferrals" options={{ headerShown: false }} />
        </Tab.Navigator>
      </AppReadyGate>
    </Fragment>
  );
}
