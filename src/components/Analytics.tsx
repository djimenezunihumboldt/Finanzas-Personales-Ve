import React, { useState } from 'react';
import { TrendingUp, PieChart, Calendar, DollarSign } from 'lucide-react';
import { Expense, Category } from '../types';

interface AnalyticsProps {
  expenses: Expense[];
  categories: Category[];
}



const Analytics: React.FC<AnalyticsProps> = ({ expenses, categories }) => {
  const [altTheme, setAltTheme] = useState(false);
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });

  const totalMonthlySpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Category breakdown
  const categoryTotals = categories.map(category => {
    const categoryExpenses = monthlyExpenses.filter(expense => expense.category === category.id);
    const total = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const percentage = totalMonthlySpent > 0 ? (total / totalMonthlySpent) * 100 : 0;
    
    return {
      ...category,
      total,
      percentage,
      count: categoryExpenses.length
    };
  }).filter(category => category.total > 0).sort((a, b) => b.total - a.total);

  // Weekly spending pattern
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const dailySpending = last7Days.map(date => {
    const dayExpenses = expenses.filter(expense => expense.date === date);
    const total = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    return {
      date,
      total,
      label: new Date(date).toLocaleDateString('es-ES', { weekday: 'short' })
    };
  });

  const maxDailySpending = Math.max(...dailySpending.map(day => day.total), 1);

  return (
    <div
      className={`space-y-6 ${altTheme ? 'analytics-alt-theme' : ''} animate-fadein-slideup`}
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Analíticas</h2>
        <button
          type="button"
          onClick={() => setAltTheme(t => !t)}
          className={`px-3 py-1 rounded-lg font-medium text-xs transition-colors duration-200 border shadow ${altTheme ? 'bg-gradient-to-r from-pink-400 to-yellow-300 text-gray-900 border-yellow-300 hover:from-yellow-300 hover:to-pink-400' : 'bg-gradient-to-r from-cyan-500 to-indigo-400 text-white border-indigo-400 hover:from-indigo-400 hover:to-cyan-500'}`}
        >
          {altTheme ? 'Apariencia original' : 'Apariencia colorida'}
        </button>
      </div>

      {/* Resumen mensual */}
      <div className="grid grid-cols-2 gap-4">
        <div className={`${altTheme ? 'bg-gradient-to-br from-pink-400 to-yellow-300 text-gray-900' : 'bg-gradient-to-br from-purple-500 to-purple-600 text-white'} p-4 rounded-2xl`}>
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={20} />
            <span className="text-sm opacity-90">Total gastado</span>
          </div>
          <div className="text-2xl font-bold">{formatCurrency(totalMonthlySpent)}</div>
        </div>
        <div className={`${altTheme ? 'bg-gradient-to-br from-cyan-300 to-green-300 text-gray-900' : 'bg-gradient-to-br from-blue-500 to-blue-600 text-white'} p-4 rounded-2xl`}>
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={20} />
            <span className="text-sm opacity-90">Transacciones</span>
          </div>
          <div className="text-2xl font-bold">{monthlyExpenses.length}</div>
        </div>
      </div>

      {/* Gráfico semanal */}
      <div className={`${altTheme ? 'bg-gradient-to-br from-yellow-100 to-pink-100 border border-yellow-200' : 'bg-white dark:bg-gray-700'} rounded-2xl p-4`}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={20} className="text-blue-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Últimos 7 días</h3>
        </div>
        
        <div className="flex items-end gap-2 h-32">
          {dailySpending.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center">
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-t-lg relative overflow-hidden">
                <div
                  className="bg-gradient-to-t from-purple-500 to-blue-500 rounded-t-lg transition-all duration-500"
                  style={{ 
                    height: `${Math.max((day.total / maxDailySpending) * 100, 2)}px`,
                    minHeight: day.total > 0 ? '8px' : '2px'
                  }}
                ></div>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400 mt-2">{day.label}</span>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                ${day.total.toFixed(0)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Desglose por categoría */}
      <div className={`${altTheme ? 'bg-gradient-to-br from-green-100 to-cyan-100 border border-cyan-200' : 'bg-white dark:bg-gray-700'} rounded-2xl p-4`}>
        <div className="flex items-center gap-2 mb-4">
          <PieChart size={20} className="text-purple-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Categorías</h3>
        </div>
        
        {categoryTotals.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            No hay gastos este mes
          </p>
        ) : (
          <div className="space-y-3">
            {categoryTotals.map((category) => (
              <div key={category.id} className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-sm"
                  style={{ backgroundColor: `${category.color}20` }}
                >
                  {category.icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {category.name}
                    </span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(category.total)}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${category.percentage}%`,
                          backgroundColor: category.color
                        }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 min-w-[3rem] text-right">
                      {category.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;