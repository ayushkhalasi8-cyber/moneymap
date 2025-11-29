import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { BellIcon, CheckCircleIcon } from './icons/Icons';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const Notifications: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [showSuccess, setShowSuccess] = useState<string | null>(null);

    const handlePayBill = (billId: string, billName: string) => {
        dispatch({ type: 'MARK_BILL_PAID', payload: billId });
        setShowSuccess(billName);
        setTimeout(() => setShowSuccess(null), 3000);
    };

    const upcomingBills = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);

        return state.bills.filter(bill => {
            const dueDate = new Date(bill.dueDate);
            return bill.status === 'unpaid' && dueDate >= today && dueDate <= nextWeek;
        });
    }, [state.bills]);

    const getDaysUntilDue = (dueDate: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays < 0) return 'Overdue';
        if (diffDays === 0) return 'Due today';
        if (diffDays === 1) return 'Due tomorrow';
        return `Due in ${diffDays} days`;
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">Notifications</h1>

            <div className="bg-card-light dark:bg-card-dark rounded-xl shadow-sm border border-border-light dark:border-border-dark p-6">
                <h2 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">Upcoming Bills (Next 7 Days)</h2>
                {upcomingBills.length > 0 ? (
                    <ul className="space-y-4">
                        {upcomingBills.map(bill => {
                            const daysUntilDueText = getDaysUntilDue(bill.dueDate);
                            return (
                                <li key={bill.id} className="p-4 flex items-center justify-between bg-background-light dark:bg-background-dark rounded-lg group">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 rounded-full bg-yellow-500/10">
                                            <BellIcon className="w-6 h-6 text-yellow-500" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-text-primary-light dark:text-text-primary-dark">{bill.name}</p>
                                            <p className={`text-sm font-medium ${daysUntilDueText === 'Due today' || daysUntilDueText === 'Overdue' ? 'text-red-500' : 'text-text-secondary-light dark:text-text-secondary-dark'}`}>
                                                {daysUntilDueText}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-bold text-lg text-text-primary-light dark:text-text-primary-dark">
                                            {currencyFormatter.format(bill.amount)}
                                        </span>
                                        <button 
                                            onClick={() => handlePayBill(bill.id, bill.name)}
                                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-white bg-green-500 rounded-lg shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-background-light dark:focus:ring-offset-background-dark transition-all transform opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100"
                                        >
                                            <CheckCircleIcon className="w-4 h-4" />
                                            Pay Bill
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-center text-text-secondary-light dark:text-text-secondary-dark py-8">
                        You're all caught up! No unpaid bills due in the next week.
                    </p>
                )}
            </div>

            {showSuccess && (
                <div className="fixed bottom-5 right-5 bg-green-500 text-white py-3 px-5 rounded-lg shadow-lg z-50 animate-bounce">
                    Paid "{showSuccess}"! A transaction has been created.
                </div>
            )}
        </div>
    );
};

export default Notifications;