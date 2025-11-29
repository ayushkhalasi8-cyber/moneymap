import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, AppAction, Transaction, Budget, TransactionType, Bill } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CATEGORIES } from '../constants';

const initialState: AppState = {
  transactions: [],
  budgets: CATEGORIES.map(c => ({ category: c.id, limit: 0, rollover: false })),
  bills: [],
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}>({
  state: initialState,
  dispatch: () => null,
});

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      };
    case 'UPDATE_TRANSACTION':
        return {
            ...state,
            transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        }
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload),
      };
    case 'UPDATE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.map(b =>
          b.category === action.payload.category ? action.payload : b
        ),
      };
    case 'ADD_BILL': {
      const newBill: Bill = { ...action.payload, status: 'unpaid' };
      return {
        ...state,
        bills: [...state.bills, newBill].sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
      };
    }
    case 'UPDATE_BILL':
      return {
        ...state,
        bills: state.bills.map(b => b.id === action.payload.id ? action.payload : b).sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
      };
    case 'DELETE_BILL':
      return {
        ...state,
        bills: state.bills.filter(b => b.id !== action.payload),
      };
    case 'MARK_BILL_PAID': {
        const billId = action.payload;
        const billToPay = state.bills.find(b => b.id === billId);

        if (!billToPay) return state;

        const newTransaction: Transaction = {
            id: new Date().toISOString(),
            type: TransactionType.EXPENSE,
            category: billToPay.category,
            amount: billToPay.amount,
            date: new Date().toISOString(),
            description: `${billToPay.name} - Bill Payment`,
        };

        return {
            ...state,
            bills: state.bills.map(b => b.id === billId ? { ...b, status: 'paid' } : b),
            transactions: [newTransaction, ...state.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        };
    }
    case 'SET_STATE':
        return action.payload;
    default:
      return state;
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persistedState, setPersistedState] = useLocalStorage<AppState>('budget-app-state', initialState);

  // FIX: Implemented robust state hydration. This ensures that essential state
  // properties are always arrays, preventing crashes if the user has an older,
  // incompatible state shape in their local storage.
  const hydratedState: AppState = {
    ...initialState,
    ...persistedState,
    transactions: persistedState?.transactions || [],
    budgets: persistedState?.budgets || initialState.budgets,
    bills: persistedState?.bills || [],
  };
  
  const [state, dispatch] = useReducer(appReducer, hydratedState);

  useEffect(() => {
    setPersistedState(state);
  }, [state, setPersistedState]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  return useContext(AppContext);
};