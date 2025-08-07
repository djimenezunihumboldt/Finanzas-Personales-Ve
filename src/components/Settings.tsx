import React, { useState } from 'react';
import { Moon, Sun, Download, DollarSign, Palette, Info, FileText } from 'lucide-react';
import { Expense, Category } from '../types';

interface SettingsProps {
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  monthlyBudget: number;
  onBudgetChange: (budget: number) => void;
  expenses: Expense[];
  categories: Category[];
}

const Settings: React.FC<SettingsProps> = ({ 
  theme, 
  onThemeToggle, 
  monthlyBudget, 
  onBudgetChange, 
  expenses, 
  categories 
}) => {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(monthlyBudget.toString());

  const handleBudgetSubmit = () => {
    const newBudget = parseFloat(budgetInput);
    if (newBudget > 0) {
      onBudgetChange(newBudget);
    }
    setIsEditingBudget(false);
  };

  const exportData = () => {
    const data = {
      expenses: expenses.map(expense => ({
        ...expense,
        categoryName: categories.find(c => c.id === expense.category)?.name
      })),
      exportDate: new Date().toISOString(),
      monthlyBudget
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Configuración</h2>
      
      {/* Estadísticas de la app */}
      <div className="bg-white dark:bg-gray-700 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Info size={20} className="text-blue-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Estadísticas</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {expenses.length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total de gastos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(totalExpenses)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total acumulado</div>
          </div>
        </div>
      </div>

      {/* Presupuesto mensual */}
      <div className="bg-white dark:bg-gray-700 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign size={20} className="text-green-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Presupuesto mensual</h3>
        </div>
        
        {isEditingBudget ? (
          <div className="flex gap-2">
            <input
              type="number"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-600 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ingresa el monto del presupuesto"
            />
            <button
              onClick={handleBudgetSubmit}
              className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors duration-200"
            >
              Guardar
            </button>
            <button
              onClick={() => setIsEditingBudget(false)}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors duration-200"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(monthlyBudget)}
            </div>
            <button
              onClick={() => setIsEditingBudget(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors duration-200"
            >
              Editar
            </button>
          </div>
        )}
      </div>

      {/* Apariencia */}
      <div className="bg-white dark:bg-gray-700 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Palette size={20} className="text-purple-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Apariencia</h3>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
            <span className="text-gray-900 dark:text-white">
              {theme === 'light' ? 'Claro' : 'Oscuro'}
            </span>
          </div>
          <button
            onClick={onThemeToggle}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ${
              theme === 'dark' ? 'bg-purple-500' : 'bg-gray-300'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                theme === 'dark' ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Exportar datos */}
      <div className="bg-white dark:bg-gray-700 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <FileText size={20} className="text-orange-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Gestión de datos</h3>
        </div>
        
        <button
          onClick={exportData}
          className="w-full flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
        >
          <Download size={20} />
          Exportar datos
        </button>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
          Descarga tus gastos en un archivo JSON
        </p>
      </div>

      {/* Información de la app */}
      <div className="bg-gradient-to-r from-purple-500 via-blue-500 to-teal-500 text-white p-4 rounded-2xl">
        <h3 className="font-semibold mb-2">Control de Gastos</h3>
        <p className="text-sm opacity-90 mb-3">
          Una app intuitiva para ayudarte a gestionar tus finanzas de forma efectiva.
        </p>
        <div className="text-xs opacity-75">
          Desarrollado por el Ing. Daniel Jimenez
        </div>
      </div>
    </div>
  );
};

export default Settings;