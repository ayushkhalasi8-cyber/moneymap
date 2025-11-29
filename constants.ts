
import { Category } from './types';
import {
  HomeIcon,
  ShoppingCartIcon,
  FilmIcon,
  ReceiptTaxIcon,
  GiftIcon,
  HeartIcon,
  ChartBarIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  CashIcon,
  GlobeIcon,
  QuestionMarkCircleIcon,
} from './components/icons/Icons';

export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: ReceiptTaxIcon, color: 'bg-emerald-500' },
  { id: 'groceries', name: 'Groceries', icon: ShoppingCartIcon, color: 'bg-orange-500' },
  { id: 'shopping', name: 'Shopping', icon: ShoppingCartIcon, color: 'bg-sky-500' },
  { id: 'housing', name: 'Housing', icon: HomeIcon, color: 'bg-amber-500' },
  { id: 'transportation', name: 'Transportation', icon: GlobeIcon, color: 'bg-rose-500' },
  { id: 'entertainment', name: 'Entertainment', icon: FilmIcon, color: 'bg-indigo-500' },
  { id: 'health', name: 'Health & Wellness', icon: HeartIcon, color: 'bg-red-500' },
  { id: 'education', name: 'Education', icon: AcademicCapIcon, color: 'bg-cyan-500' },
  { id: 'gifts', name: 'Gifts & Donations', icon: GiftIcon, color: 'bg-fuchsia-500' },
  { id: 'investments', name: 'Investments', icon: ChartBarIcon, color: 'bg-lime-500' },
  { id: 'other', name: 'Other', icon: QuestionMarkCircleIcon, color: 'bg-gray-500' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', icon: BriefcaseIcon, color: 'bg-green-500' },
  { id: 'freelance', name: 'Freelance', icon: CashIcon, color: 'bg-teal-500' },
  { id: 'investments', name: 'Investments', icon: ChartBarIcon, color: 'bg-lime-500' },
  { id: 'other', name: 'Other', icon: QuestionMarkCircleIcon, color: 'bg-gray-500' },
];