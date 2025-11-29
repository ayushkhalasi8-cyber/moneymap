import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Budget, TransactionType } from '../types';
import { CATEGORIES } from '../constants';
import { XIcon } from './icons/Icons';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const ProgressBar: React.FC<{ value: number, maxValue: number, color: string }> = ({ value, maxValue, color }) => {
    const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
    const isOverBudget = percentage > 100;
    return (
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 relative overflow-hidden">
            <div className={`${isOverBudget ? 'bg-danger' : color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
        </div>
    );
};

const EditBudgetModal: React.FC<{ budget: Budget, onSave: (updatedBudget: Budget) => void, onClose: () => void }> = ({ budget, onSave, onClose }) => {
    const [limit, setLimit] = useState(budget.limit);
    const categoryInfo = CATEGORIES.find(c => c.id === budget.category);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...budget, limit });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">Edit Budget for "{categoryInfo?.name}"</h2>
                    <button onClick={onClose} className="text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"><XIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label htmlFor="limit" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">
                            New Monthly Limit
                        </label>
                        <input
                            type="number"
                            id="limit"
                            value={limit}
                            onChange={(e) => setLimit(Number(e.target.value))}
                            className="w-full px-3 py-2 border border-border-light dark:border-border-dark rounded-md shadow-sm bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:text-primary dark:focus:text-indigo-300"
                            min="0"
                            step="10"
                        />
                    </div>
                    <div className="pt-4 flex justify-end space-x-4">
                         <button type="button" onClick={onClose} className="px-4 py-2 rounded-md font-semibold text-text-secondary-light dark:text-text-secondary-dark hover:bg-gray-200 dark:hover:bg-gray-700">Cancel</button>
                        <button type="submit" className="px-6 py-2 rounded-md font-semibold text-white bg-gradient-to-r from-primary to-indigo-600 hover:opacity-90">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const BudgetCard: React.FC<{ budget: any, onEdit: () => void }> = ({ budget, onEdit }) => {
    const category = CATEGORIES.find(c => c.id === budget.category);
    if (!category) return null;
    const { icon: Icon, name, color } = category;
    const remaining = budget.limit - budget.spent;
    const isOverBudget = remaining < 0;

    return (
        <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark flex flex-col justify-between">
            <div>
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <Icon className={`w-8 h-8 p-1 rounded-full ${color} text-white`} />
                        <h3 className="font-bold text-lg text-text-primary-light dark:text-text-primary-dark">{name}</h3>
                    </div>
                    <button onClick={onEdit} className="text-sm font-semibold text-primary hover:underline">Edit</button>
                </div>
                <div className="mt-4">
                    <ProgressBar value={budget.spent} maxValue={budget.limit} color={color} />
                </div>
                <div className="flex justify-between items-baseline mt-2">
                    <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Spent: {currencyFormatter.format(budget.spent)}</span>
                    <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Limit: {currencyFormatter.format(budget.limit)}</span>
                </div>
            </div>
            <div className={`mt-4 text-center p-2 rounded-lg ${isOverBudget ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
                <p className={`font-bold text-xl ${isOverBudget ? 'text-danger' : 'text-green-500'}`}>{currencyFormatter.format(Math.abs(remaining))}</p>
                <p className={`text-xs font-medium uppercase ${isOverBudget ? 'text-danger' : 'text-green-500'}`}>{isOverBudget ? 'Over Budget' : 'Remaining'}</p>
            </div>
        </div>
    );
}

const Budgets: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

    const budgetStatus = useMemo(() => {
        return state.budgets.map(budget => {
            const spent = state.transactions
                .filter(t => t.type === TransactionType.EXPENSE && t.category === budget.category)
                .reduce((sum, t) => sum + t.amount, 0);
            return { ...budget, spent };
        }).sort((a,b) => (b.spent/b.limit) - (a.spent/a.limit)); // Sort by percentage spent
    }, [state.transactions, state.budgets]);
    
    const handleSaveBudget = (updatedBudget: Budget) => {
        dispatch({ type: 'UPDATE_BUDGET', payload: updatedBudget });
        setEditingBudget(null);
    };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">Budgets</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgetStatus.map(budget => (
            <BudgetCard key={budget.category} budget={budget} onEdit={() => setEditingBudget(budget)} />
        ))}
      </div>
      {editingBudget && (
        <EditBudgetModal 
            budget={editingBudget} 
            onSave={handleSaveBudget} 
            onClose={() => setEditingBudget(null)} 
        />
      )}
    </div>
  );
};

export default Budgets;