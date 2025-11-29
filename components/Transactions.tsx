import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Transaction, TransactionType } from '../types';
import { CATEGORIES, INCOME_CATEGORIES } from '../constants';
import { PlusCircleIcon, PencilIcon, TrashIcon, XIcon } from './icons/Icons';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const getCategoryInfo = (id: string, type: TransactionType) => {
    const source = type === TransactionType.EXPENSE ? CATEGORIES : INCOME_CATEGORIES;
    return source.find(c => c.id === id) || CATEGORIES.find(c => c.id === 'other');
};

const TransactionModal: React.FC<{
    transaction?: Transaction | null;
    onSave: (transaction: Transaction) => void;
    onClose: () => void;
}> = ({ transaction, onSave, onClose }) => {
    const [type, setType] = useState<TransactionType>(transaction?.type || TransactionType.EXPENSE);
    const [amount, setAmount] = useState<number | ''>(transaction?.amount || '');
    const [category, setCategory] = useState<string>(transaction?.category || '');
    const [date, setDate] = useState<string>(transaction ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
    const [description, setDescription] = useState<string>(transaction?.description || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount) return;
        
        const newTransaction: Transaction = {
            id: transaction?.id || new Date().toISOString(),
            type,
            amount: Number(amount),
            category,
            date: new Date(date).toISOString(),
            description
        };
        onSave(newTransaction);
    };

    const categoryOptions = type === TransactionType.EXPENSE ? CATEGORIES : INCOME_CATEGORIES;
    const inputClasses = "w-full px-3 py-2 border border-border-light dark:border-border-dark rounded-md shadow-sm bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:text-primary dark:focus:text-indigo-300";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-xl w-full max-w-lg">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">{transaction ? 'Edit' : 'Add'} Transaction</h2>
                    <button onClick={onClose} className="text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"><XIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Transaction Type */}
                    <div className="grid grid-cols-2 gap-4">
                       <button type="button" onClick={() => setType(TransactionType.EXPENSE)} className={`py-2 rounded-md font-semibold ${type === TransactionType.EXPENSE ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Expense</button>
                       <button type="button" onClick={() => setType(TransactionType.INCOME)} className={`py-2 rounded-md font-semibold ${type === TransactionType.INCOME ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Income</button>
                    </div>

                    {/* Amount & Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="amount" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Amount</label>
                            <input type="number" id="amount" value={amount} onChange={e => setAmount(Number(e.target.value))} required className={`mt-1 ${inputClasses}`} placeholder="0.00" step="0.01" />
                        </div>
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Category</label>
                            <select id="category" value={category} onChange={e => setCategory(e.target.value)} required className={`mt-1 ${inputClasses}`}>
                                <option value="" disabled>Select category</option>
                                {categoryOptions.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    {/* Date & Description */}
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Date</label>
                        <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} required className={`mt-1 ${inputClasses}`} />
                    </div>
                     <div>
                        <label htmlFor="description" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Description</label>
                        <input type="text" id="description" value={description} onChange={e => setDescription(e.target.value)} required className={`mt-1 ${inputClasses}`} placeholder="e.g., Groceries from BigBasket" />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md font-semibold text-text-secondary-light dark:text-text-secondary-dark hover:bg-gray-200 dark:hover:bg-gray-700">Cancel</button>
                        <button type="submit" className="px-6 py-2 rounded-md font-semibold text-white bg-gradient-to-r from-primary to-indigo-600 hover:opacity-90">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Transactions: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    const handleAdd = () => {
        setEditingTransaction(null);
        setIsModalOpen(true);
    };

    const handleEdit = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            dispatch({ type: 'DELETE_TRANSACTION', payload: id });
        }
    };
    
    const handleSave = (transaction: Transaction) => {
        if (editingTransaction) {
            dispatch({ type: 'UPDATE_TRANSACTION', payload: transaction });
        } else {
            dispatch({ type: 'ADD_TRANSACTION', payload: transaction });
        }
        setIsModalOpen(false);
        setEditingTransaction(null);
    };

    return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">Transactions</h1>
            <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 font-semibold text-white bg-gradient-to-r from-primary to-indigo-600 rounded-lg shadow-md hover:opacity-90 transition-transform transform hover:scale-105">
                <PlusCircleIcon className="w-5 h-5" />
                <span>Add Transaction</span>
            </button>
        </div>
        
        <div className="bg-card-light dark:bg-card-dark rounded-xl shadow-sm border border-border-light dark:border-border-dark">
            <ul className="divide-y divide-border-light dark:divide-border-dark">
                {state.transactions.map(t => {
                    const category = getCategoryInfo(t.category, t.type);
                    const Icon = category?.icon;
                    const isIncome = t.type === TransactionType.INCOME;

                    return (
                        <li key={t.id} className="p-4 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                {Icon && <div className={`p-2 rounded-full ${category?.color}/20`}><Icon className={`w-6 h-6 ${category?.color.replace('bg-', 'text-')}`} /></div>}
                                <div>
                                    <p className="font-semibold text-text-primary-light dark:text-text-primary-dark">{t.description}</p>
                                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">{new Date(t.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`font-bold ${isIncome ? 'text-green-500' : 'text-red-500'}`}>
                                    {isIncome ? '+' : '-'} {currencyFormatter.format(t.amount)}
                                </span>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                    <button onClick={() => handleEdit(t)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><PencilIcon className="w-4 h-4 text-text-secondary-light dark:text-text-secondary-dark" /></button>
                                    <button onClick={() => handleDelete(t.id)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><TrashIcon className="w-4 h-4 text-danger" /></button>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>

        {isModalOpen && <TransactionModal transaction={editingTransaction} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
    </div>
  );
};

export default Transactions;