import {
  CarIcon,
  CoffeeIcon,
  FilmIcon,
  GamepadIcon,
  HeartIcon,
  HomeIcon,
  PlaneIcon,
  ShoppingBagIcon,
  UsersIcon,
  UtensilsIcon,
  ZapIcon,
} from '../components/icons/AppIcons';
import {colors} from '../theme/colors';

export const homeCategories = [
  {name: 'Food', amount: 4500, percentage: 45, color: colors.chart1},
  {name: 'Travel', amount: 2800, percentage: 28, color: colors.chart2},
  {name: 'Shopping', amount: 2700, percentage: 27, color: colors.chart3},
];

export const transactions = [
  {id: '1', name: 'Swiggy', time: 'Today, 2:30 PM', amount: -249, category: 'Food', paymentMethod: 'UPI', merchantColor: colors.warning, Icon: UtensilsIcon},
  {id: '2', name: 'Uber', time: 'Today, 10:15 AM', amount: -185, category: 'Travel', paymentMethod: 'UPI', merchantColor: '#111111', Icon: CarIcon},
  {id: '3', name: 'Amazon', time: 'Yesterday', amount: -1299, category: 'Shopping', paymentMethod: 'Card', merchantColor: '#EDB200', Icon: ShoppingBagIcon},
  {id: '4', name: 'Zomato', time: 'Yesterday', amount: -450, category: 'Food', paymentMethod: 'UPI', merchantColor: colors.danger, Icon: UtensilsIcon},
];

export const groups = [
  {id: '1', name: 'Flatmates', members: 4, balance: -1250, lastActivity: 'Electricity bill added', Icon: HomeIcon},
  {id: '2', name: 'Goa Trip 2024', members: 6, balance: 2800, lastActivity: 'Settled with Ankit', Icon: PlaneIcon},
  {id: '3', name: 'Office Lunch', members: 8, balance: -450, lastActivity: 'Lunch at Sagar', Icon: CoffeeIcon},
  {id: '4', name: 'Weekend Squad', members: 5, balance: 0, lastActivity: 'All settled up!', Icon: UsersIcon},
];

export const expenseCategories = [
  {id: 'food', name: 'Food', color: colors.chart1, Icon: UtensilsIcon},
  {id: 'travel', name: 'Travel', color: colors.chart2, Icon: CarIcon},
  {id: 'shopping', name: 'Shopping', color: colors.chart3, Icon: ShoppingBagIcon},
  {id: 'bills', name: 'Bills', color: colors.chart4, Icon: ZapIcon},
  {id: 'fun', name: 'Fun', color: colors.chart5, Icon: FilmIcon},
  {id: 'health', name: 'Health', color: colors.primary, Icon: HeartIcon},
  {id: 'trip', name: 'Trip', color: colors.chart2, Icon: PlaneIcon},
  {id: 'other', name: 'Other', color: colors.textMuted, Icon: GamepadIcon},
];

export const monthlySpending = [
  {month: 'Jan', amount: 8500},
  {month: 'Feb', amount: 12000},
  {month: 'Mar', amount: 9800},
  {month: 'Apr', amount: 11200},
  {month: 'May', amount: 10500},
  {month: 'Jun', amount: 12450},
];

export const categoryBreakdown = [
  {name: 'Food', amount: 4500, percentage: 36, color: colors.chart1},
  {name: 'Travel', amount: 2800, percentage: 22, color: colors.chart2},
  {name: 'Shopping', amount: 2700, percentage: 22, color: colors.chart3},
  {name: 'Bills', amount: 1650, percentage: 13, color: colors.chart4},
  {name: 'Other', amount: 800, percentage: 7, color: colors.chart5},
];
