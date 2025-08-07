import React from 'react';
import { Edit3, Trash2, Calendar } from 'lucide-react';
import { Expense, Category } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  tasaBCV?: number | null;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, categories, onEdit, onDelete, tasaBCV }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-VE', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryById = (id: string) => {
    return categories.find(cat => cat.id === id);
  };

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-gradient-to-r from-purple-500 to-blue-500 w-16 h-16 rounded-full flex items-center justify-center mb-4">
          <Calendar size={24} className="text-white" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          No hay gastos aún
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Comienza a registrar tus gastos agregando tu primera entrada
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Gastos recientes
      </h2>
      
      {expenses.map((expense) => {
        const category = getCategoryById(expense.category);
        return (
          <div
            key={expense.id}
            className="bg-white dark:bg-gray-700 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-600 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between">
    <div className="space-y-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-lg"
                  style={{ backgroundColor: `${category?.color}20` }}
                >
                  {category?.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {expense.description}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {category?.name} • {formatDate(expense.date)}
                  </p>
                  {expense.originalCurrency === 'USD' && expense.originalAmount && tasaBCV ? (
                    <div className="text-xs text-blue-500 mt-1">{`Registrado: $${expense.originalAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD (al cambio)`}</div>
                  ) : null}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-gray-900 dark:text-white">
                  {formatCurrency(expense.amount)}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => onEdit(expense)}
                    className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(expense.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ExpenseList;