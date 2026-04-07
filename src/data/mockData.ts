import {
  CarIcon,
  CoffeeIcon,
  FilmIcon,
  GamepadIcon,
  GridIcon,
  GiftIcon,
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
  {id: 'food', name: 'Food', color: colors.chart1, Icon: UtensilsIcon, iconId: 'utensils'},
  {id: 'travel', name: 'Travel', color: colors.chart2, Icon: CarIcon, iconId: 'car'},
  {id: 'shopping', name: 'Shopping', color: colors.chart3, Icon: ShoppingBagIcon, iconId: 'shopping-bag'},
  {id: 'bills', name: 'Bills', color: colors.chart4, Icon: ZapIcon, iconId: 'zap'},
  {id: 'fun', name: 'Fun', color: colors.chart5, Icon: FilmIcon, iconId: 'film'},
  {id: 'health', name: 'Health', color: colors.primary, Icon: HeartIcon, iconId: 'heart'},
  {id: 'trip', name: 'Trip', color: colors.chart2, Icon: PlaneIcon, iconId: 'plane'},
  {id: 'other', name: 'Other', color: colors.textMuted, Icon: GridIcon, iconId: 'grid'},
];

export const incomeCategories = [
  {id: 'salary', name: 'Salary', color: colors.success, Icon: BriefcaseIcon, iconId: 'briefcase'},
  {id: 'freelance', name: 'Freelance', color: colors.primary, Icon: BriefcaseIcon, iconId: 'briefcase'},
  {id: 'bonus', name: 'Bonus', color: colors.chart1, Icon: GiftIcon, iconId: 'gift'},
  {id: 'other', name: 'Other', color: colors.textMuted, Icon: GridIcon, iconId: 'grid'},
];
