import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Transaction, TransactionType } from '../types';
import { CATEGORIES } from '../constants';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
});

const Reports: React.FC = () => {
    const { state } = useAppContext();

    const expenseByCategory = useMemo(() => {
        const expenseMap = new Map<string, number>();
        state.transactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .forEach(t => {
                expenseMap.set(t.category, (expenseMap.get(t.category) || 0) + t.amount);
            });
        
        return Array.from(expenseMap.entries())
            .map(([id, amount]) => ({
                id,
                name: CATEGORIES.find(c => c.id === id)?.name || 'Other',
                value: amount,
                color: CATEGORIES.find(c => c.id === id)?.color.replace('bg-', '#')
                    .replace('emerald-500', '10b981').replace('sky-500', '0ea5e9')
                    .replace('amber-500', 'f59e0b').replace('rose-500', 'f43f5e')
                    .replace('indigo-500', '6366f1').replace('red-500', 'ef4444')
                    .replace('cyan-500', '06b6d4').replace('fuchsia-500', 'd946ef')
                    .replace('lime-500', '84cc16').replace('gray-500', '6b7280')
                    .replace('orange-500', 'f97316') || '#6b7280',
            }))
            .sort((a, b) => b.value - a.value);

    }, [state.transactions]);

    const monthlyTrends = useMemo(() => {
        const trends: { [key: string]: { income: number, expenses: number }} = {};
        
        state.transactions.forEach(t => {
            const month = new Date(t.date).toLocaleString('default', { month: 'short', year: '2-digit' });
            if (!trends[month]) {
                trends[month] = { income: 0, expenses: 0 };
            }
            if (t.type === TransactionType.INCOME) {
                trends[month].income += t.amount;
            } else {
                trends[month].expenses += t.amount;
            }
        });

        // Ensure we have data for the last 6 months, even if it's zero
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const monthKey = d.toLocaleString('default', { month: 'short', year: '2-digit' });
            if (!trends[monthKey]) {
                trends[monthKey] = { income: 0, expenses: 0 };
            }
        }
        
        const sortedMonths = Object.keys(trends).sort((a,b) => new Date(`01 ${a}`).getTime() - new Date(`01 ${b}`).getTime()).slice(-6);

        return sortedMonths.map(month => ({
            name: month,
            Income: trends[month].income,
            Expenses: trends[month].expenses,
        }));
    }, [state.transactions]);
    
    const handleExport = () => {
        const transactionPoints = state.transactions.map(t => {
            const type = t.type === TransactionType.INCOME ? 'Income' : 'Expense';
            const date = new Date(t.date).toLocaleDateString();
            const amount = currencyFormatter.format(t.amount);
            const categoryInfo = CATEGORIES.find(c => c.id === t.category);
            return `<li>
                <strong>Date:</strong> ${date}<br/>
                <strong>Type:</strong> ${type}<br/>
                <strong>Description:</strong> ${t.description}<br/>
                <strong>Category:</strong> ${categoryInfo?.name || t.category}<br/>
                <strong>Amount:</strong> ${amount}
            </li>`;
        }).join('');

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Transaction Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    h1 { color: #4f46e5; }
                    ul { list-style-type: none; padding: 0; }
                    li { border-bottom: 1px solid #e5e7eb; padding: 12px 0; margin-bottom: 12px; }
                    strong { display: inline-block; width: 120px; color: #374151; }
                </style>
            </head>
            <body>
                <h1>MoneyMap - Transaction Report</h1>
                <p>Generated on: ${new Date().toLocaleString()}</p>
                <hr/>
                <ul>
                    ${transactionPoints}
                </ul>
            </body>
            </html>
        `;

        const blob = new Blob([htmlContent], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "transaction_report.doc");
        document.body.appendChild(link);
        link.click();
        
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">Reports</h1>
                <button onClick={handleExport} className="bg-gradient-to-r from-secondary to-emerald-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:opacity-90 transition-transform transform hover:scale-105">
                    Export to Word
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Pie Chart */}
                <div className="lg:col-span-2 bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark">
                    <h2 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">Expense Breakdown</h2>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={expenseByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                    const radius = innerRadius + (outerRadius - innerRadius) * 1.2;
                                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                    return ( <text x={x} y={y} fill="currentColor" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs">{`${(percent * 100).toFixed(0)}%`}</text>);
                                }}>
                                    {expenseByCategory.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => currencyFormatter.format(value)} contentStyle={{ backgroundColor: 'var(--color-card-light)', border: '1px solid var(--color-border-light)' }} />
                                <Legend iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Line Chart */}
                <div className="lg:col-span-3 bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark">
                    <h2 className="text-xl font-bold mb-4 text-text-primary-light dark:text-text-primary-dark">Monthly Trends</h2>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={monthlyTrends}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
                                <XAxis dataKey="name" tick={{ fill: 'currentColor', fontSize: 12 }} />
                                <YAxis tickFormatter={(value: number) => currencyFormatter.format(value).replace('.00','')} tick={{ fill: 'currentColor', fontSize: 12 }} />
                                <Tooltip formatter={(value: number) => currencyFormatter.format(value)} contentStyle={{ backgroundColor: 'var(--color-card-light)', border: '1px solid var(--color-border-light)' }} />
                                <Legend />
                                <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2} activeDot={{ r: 8 }} />
                                <Line type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={2} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;