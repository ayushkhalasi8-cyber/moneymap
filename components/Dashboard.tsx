import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { TransactionType, View } from '../types';
import { CATEGORIES } from '../constants';
import { ArrowUpRightIcon, CashIcon, ReceiptTaxIcon, PiggyBank, BellIcon } from './icons/Icons';

interface DashboardProps {
  setActiveView: (view: View) => void;
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const getCategoryInfo = (id: string) => {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES.find(c => c.id === 'other');
}

const SummaryCard: React.FC<{title: string, amount: number, icon: React.FC<{className?:string}>, colorClass: string}> = ({title, amount, icon: Icon, colorClass}) => (
    <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark transition-transform duration-300 hover:scale-[1.03] hover:shadow-lg">
        <div className="flex justify-between items-start">
            <div className={`p-3 rounded-full ${colorClass.replace('text-', 'bg-')}/10`}>
                <Icon className={`w-6 h-6 ${colorClass}`} />
            </div>
            <ArrowUpRightIcon className="w-5 h-5 text-text-secondary-light dark:text-text-secondary-dark" />
        </div>
        <div className="mt-4">
            <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">{currencyFormatter.format(amount)}</p>
            <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">{title}</h3>
        </div>
    </div>
);

const ProgressBar: React.FC<{ value: number, maxValue: number, color: string }> = ({ value, maxValue, color }) => {
    const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
    return (
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div className={`${color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
        </div>
    );
};

const Dashboard: React.FC<DashboardProps> = ({ setActiveView }) => {
  const { state } = useAppContext();

  const { totalIncome, totalExpenses, netSavings } = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyTransactions = state.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });

    const income = monthlyTransactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = monthlyTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);

    return { totalIncome: income, totalExpenses: expenses, netSavings: income - expenses };
  }, [state.transactions]);
  
  const budgetStatus = useMemo(() => {
    return state.budgets.map(budget => {
        const spent = state.transactions
            .filter(t => t.type === TransactionType.EXPENSE && t.category === budget.category)
            .reduce((sum, t) => sum + t.amount, 0);
        return { ...budget, spent };
    });
  }, [state.transactions, state.budgets]);

  const upcomingBillsCount = useMemo(() => {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    return state.bills.filter(bill => {
      const dueDate = new Date(bill.dueDate);
      return bill.status === 'unpaid' && dueDate >= today && dueDate <= nextWeek;
    }).length;
  }, [state.bills]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1"><SummaryCard title="Monthly Income" amount={totalIncome} icon={CashIcon} colorClass="text-green-500" /></div>
        <div className="lg:col-span-1"><SummaryCard title="Monthly Expenses" amount={totalExpenses} icon={ReceiptTaxIcon} colorClass="text-red-500" /></div>
        <div className="lg:col-span-1"><SummaryCard title="Net Savings" amount={netSavings} icon={PiggyBank} colorClass={netSavings >= 0 ? 'text-blue-500' : 'text-red-500'} /></div>
        {/* Upcoming Bills Card */}
        <div 
            className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark transition-transform duration-300 hover:scale-[1.03] hover:shadow-lg cursor-pointer"
            onClick={() => setActiveView('notifications')}
        >
            <div className="flex justify-between items-start">
                <div className="p-3 rounded-full bg-yellow-500/10">
                    <BellIcon className="w-6 h-6 text-yellow-500" />
                </div>
            </div>
            <div className="mt-4">
                <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">{upcomingBillsCount}</p>
                <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">Upcoming Bills</h3>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
        {/* Budget Overview */}
        <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark">
            <h2 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">Budget Overview</h2>
            <div className="space-y-4">
                {budgetStatus.slice(0, 5).map(budget => {
                    const category = getCategoryInfo(budget.category);
                    const Icon = category?.icon;
                    return (
                        <div key={budget.category}>
                            <div className="flex justify-between items-center mb-1">
                                <div className="flex items-center">
                                  {Icon && <Icon className={`w-5 h-5 mr-2 ${category?.color.replace('bg-', 'text-')}`} />}
                                  <span className="font-medium text-text-primary-light dark:text-text-primary-dark">{category?.name}</span>
                                </div>
                                <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                    {currencyFormatter.format(budget.spent)} / {currencyFormatter.format(budget.limit)}
                                </span>
                            </div>
                            <ProgressBar value={budget.spent} maxValue={budget.limit} color={category?.color || 'bg-gray-500'} />
                        </div>
                    );
                })}
                 <button onClick={() => setActiveView('budgets')} className="text-sm font-semibold text-primary hover:underline mt-4">View All Budgets →</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;