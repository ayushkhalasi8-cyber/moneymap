import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { CATEGORIES } from '../constants';
import { SparklesIcon } from './icons/Icons';
import { GoogleGenAI } from '@google/genai';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const AIAssistant: React.FC = () => {
    const { state } = useAppContext();
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<string>('');
    const [error, setError] = useState<string>('');
    // FIX: Removed state and local storage for API key to comply with guidelines.

    const { totalIncome, totalExpenses, expenseBreakdown } = useMemo(() => {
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

        const breakdown = monthlyTransactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .reduce((acc, t) => {
                const categoryName = CATEGORIES.find(c => c.id === t.category)?.name || 'Other';
                acc[categoryName] = (acc[categoryName] || 0) + t.amount;
                return acc;
            }, {} as Record<string, number>);

        return { totalIncome: income, totalExpenses: expenses, expenseBreakdown: breakdown };
    }, [state.transactions]);

    const handleGeneratePlan = async () => {
        setIsLoading(true);
        setError('');
        setResult('');
        
        if (totalIncome === 0 && totalExpenses === 0) {
            setError("You don't have any transaction data for the current month. Please add some income and expenses to get a personalized budget plan.");
            setIsLoading(false);
            return;
        }

        const prompt = `
            Analyze the following personal finance data for a user in India and suggest a suitable budget framework.

            Data for the current month:
            - Total Income: ${currencyFormatter.format(totalIncome)}
            - Total Expenses: ${currencyFormatter.format(totalExpenses)}
            - Net Savings: ${currencyFormatter.format(totalIncome - totalExpenses)}

            Expense Breakdown by Category:
            ${Object.entries(expenseBreakdown).map(([cat, amount]) => `- ${cat}: ${currencyFormatter.format(amount)}`).join('\n')}

            Based on this data, recommend a budgeting framework (e.g., 50/30/20 rule, zero-based budgeting, envelope system).
            1.  Start with a clear heading for your recommendation, like "**Your Recommended Budget Plan**".
            2.  Clearly state which budget framework you recommend and briefly explain why it's a good fit for this user's income and spending pattern.
            3.  Provide a simple, actionable breakdown based on the recommended framework using the user's actual income numbers. For example, for the 50/30/20 rule, calculate 50% for Needs, 30% for Wants, and 20% for Savings based on their total income.
            4.  Offer 2-3 specific, personalized tips based on their expense breakdown. For example, if their 'Food & Dining' is high, suggest ways to save.
            5.  Conclude with an encouraging sentence.
            Keep the entire response concise, friendly, and easy to understand for someone new to budgeting. Format key phrases with Markdown for emphasis (e.g., using **bold** for headings).
        `;

        try {
            // FIX: Initialize GoogleGenAI with API_KEY from environment variables as per guidelines.
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setResult(response.text);
        } catch (err) {
            console.error(err);
            // FIX: Updated error message to not reference API key.
            setError('Failed to generate budget plan. The service may be temporarily unavailable. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    const formatResult = (text: string) => {
        return text
            .split('\n')
            .map(line => line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'))
            .join('<br />');
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">AI Budget Assistant</h1>
            
            <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark space-y-4">
                <p className="text-text-secondary-light dark:text-text-secondary-dark">
                    Get a personalized budget plan based on your spending habits for the current month. Our AI will analyze your income and expenses to recommend a budgeting framework that works for you.
                </p>
                
                {/* FIX: Removed API key input field to comply with security guidelines. */}

                <button
                    onClick={handleGeneratePlan}
                    // FIX: Removed apiKey check from disabled logic.
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-gradient-to-r from-primary to-indigo-600 rounded-lg shadow-md hover:opacity-90 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <SparklesIcon className="w-5 h-5" />
                    <span>{isLoading ? 'Analyzing Your Finances...' : 'Generate Budget Plan'}</span>
                </button>
            </div>

            {error && (
                <div className="bg-red-500/10 text-danger p-4 rounded-lg">
                    <p className="font-bold">An error occurred</p>
                    <p>{error}</p>
                </div>
            )}
            
            {result && (
                 <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl shadow-sm border border-border-light dark:border-border-dark">
                    <div className="prose prose-indigo dark:prose-invert" dangerouslySetInnerHTML={{ __html: formatResult(result) }} />
                </div>
            )}
        </div>
    );
};

export default AIAssistant;