import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Bill } from '../types';
import { CATEGORIES } from '../constants';
import { PlusCircleIcon, PencilIcon, TrashIcon, XIcon, CalendarIcon, CheckCircleIcon } from './icons/Icons';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const BillModal: React.FC<{
    bill?: Bill | null;
    onSave: (bill: Bill) => void;
    onClose: () => void;
}> = ({ bill, onSave, onClose }) => {
    const [name, setName] = useState(bill?.name || '');
    const [amount, setAmount] = useState<number | ''>(bill?.amount || '');
    const [dueDate, setDueDate] = useState(bill ? new Date(bill.dueDate).toISOString().split('T')[0] : '');
    const [isRecurring, setIsRecurring] = useState(bill?.isRecurring || false);
    const [category, setCategory] = useState(bill?.category || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !amount || !dueDate || !category) return;

        onSave({
            id: bill?.id || new Date().toISOString(),
            name,
            amount: Number(amount),
            dueDate,
            isRecurring,
            category,
            status: bill?.status || 'unpaid',
        });
    };

    const inputClasses = "w-full px-3 py-2 border border-border-light dark:border-border-dark rounded-md shadow-sm bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent focus:text-primary dark:focus:text-indigo-300";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-xl w-full max-w-lg">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">{bill ? 'Edit' : 'Add'} Bill</h2>
                    <button onClick={onClose} className="text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"><XIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Bill Name</label>
                            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className={`mt-1 ${inputClasses}`} placeholder="e.g., Internet Bill" />
                        </div>
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Category</label>
                            <select id="category" value={category} onChange={e => setCategory(e.target.value)} required className={`mt-1 ${inputClasses}`}>
                                <option value="" disabled>Select category</option>
                                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="amount" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Amount</label>
                            <input type="number" id="amount" value={amount} onChange={e => setAmount(Number(e.target.value))} required className={`mt-1 ${inputClasses}`} placeholder="0.00" step="0.01" />
                        </div>
                        <div>
                            <label htmlFor="dueDate" className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Due Date</label>
                            <input type="date" id="dueDate" value={dueDate} onChange={e => setDueDate(e.target.value)} required className={`mt-1 ${inputClasses}`} />
                        </div>
                    </div>
                    <div className="flex items-center">
                        <input id="isRecurring" type="checkbox" checked={isRecurring} onChange={e => setIsRecurring(e.target.checked)} className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" />
                        <label htmlFor="isRecurring" className="ml-2 block text-sm text-text-primary-light dark:text-text-primary-dark">This is a recurring bill</label>
                    </div>
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md font-semibold text-text-secondary-light dark:text-text-secondary-dark hover:bg-gray-200 dark:hover:bg-gray-700">Cancel</button>
                        <button type="submit" className="px-6 py-2 rounded-md font-semibold text-white bg-gradient-to-r from-primary to-indigo-600 hover:opacity-90">Save Bill</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Bills: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBill, setEditingBill] = useState<Bill | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSave = (bill: Bill) => {
        if (editingBill) {
            dispatch({ type: 'UPDATE_BILL', payload: bill });
        } else {
            dispatch({ type: 'ADD_BILL', payload: bill });
        }
        setIsModalOpen(false);
        setEditingBill(null);
    };
    
    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this bill?')) {
            dispatch({ type: 'DELETE_BILL', payload: id });
        }
    };
    
    const handleMarkAsPaid = (billId: string) => {
        dispatch({ type: 'MARK_BILL_PAID', payload: billId });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">Bills & Subscriptions</h1>
                <button onClick={() => { setEditingBill(null); setIsModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 font-semibold text-white bg-gradient-to-r from-primary to-indigo-600 rounded-lg shadow-md hover:opacity-90 transition-transform transform hover:scale-105">
                    <PlusCircleIcon className="w-5 h-5" />
                    <span>Add Bill</span>
                </button>
            </div>
            
            <div className="bg-card-light dark:bg-card-dark rounded-xl shadow-sm border border-border-light dark:border-border-dark">
                <ul className="divide-y divide-border-light dark:divide-border-dark">
                    {state.bills.length > 0 ? state.bills.map(bill => (
                        <li key={bill.id} className="p-4 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-full ${bill.status === 'paid' ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                                    {bill.status === 'paid' ? <CheckCircleIcon className="w-6 h-6 text-green-500" /> : <CalendarIcon className="w-6 h-6 text-blue-500" />}
                                </div>
                                <div>
                                    <p className={`font-semibold text-text-primary-light dark:text-text-primary-dark ${bill.status === 'paid' ? 'line-through' : ''}`}>{bill.name}</p>
                                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                                        Due on {new Date(bill.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'})} {bill.isRecurring && '(Recurring)'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`font-bold text-lg text-text-primary-light dark:text-text-primary-dark ${bill.status === 'paid' ? 'line-through text-text-secondary-light dark:text-text-secondary-dark' : ''}`}>{currencyFormatter.format(bill.amount)}</span>
                                {bill.status === 'paid' ? (
                                    <span className="flex items-center gap-1 text-sm font-semibold text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                                        <CheckCircleIcon className="w-4 h-4" /> Paid
                                    </span>
                                ) : (
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                        <button onClick={() => handleMarkAsPaid(bill.id)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" title="Mark as Paid">
                                            <CheckCircleIcon className="w-5 h-5 text-green-500" />
                                        </button>
                                        <button onClick={() => { setEditingBill(bill); setIsModalOpen(true); }} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><PencilIcon className="w-4 h-4 text-text-secondary-light dark:text-text-secondary-dark" /></button>
                                        <button onClick={() => handleDelete(bill.id)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><TrashIcon className="w-4 h-4 text-danger" /></button>
                                    </div>
                                )}
                            </div>
                        </li>
                    )) : (
                        <p className="p-6 text-center text-text-secondary-light dark:text-text-secondary-dark">No bills added yet. Click 'Add Bill' to get started!</p>
                    )}
                </ul>
            </div>

            {isModalOpen && <BillModal bill={editingBill} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
            {showSuccess && (
                <div className="fixed bottom-5 right-5 bg-green-500 text-white py-3 px-5 rounded-lg shadow-lg z-50 animate-bounce">
                    Bill marked as paid and transaction created!
                </div>
            )}
        </div>
    );
};

export default Bills;