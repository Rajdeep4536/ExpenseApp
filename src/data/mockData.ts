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
  BriefcaseIcon,
  DollarIcon,
} from '../components/icons/AppIcons';
import {colors} from '../theme/colors';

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

export const incomeCategories = [
  {id: 'salary', name: 'Salary', color: colors.success, Icon: BriefcaseIcon},
  {id: 'freelance', name: 'Freelance', color: colors.primary, Icon: DollarIcon},
  {id: 'bonus', name: 'Bonus', color: colors.chart1, Icon: DollarIcon},
  {id: 'other', name: 'Other', color: colors.textMuted, Icon: GamepadIcon},
];
