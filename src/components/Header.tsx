import React from 'react';
import { Wallet, TrendingUp, AlertCircle } from 'lucide-react';

interface HeaderProps {
  totalMonthlySpent: number;
  monthlyBudget: number;
}

const Header: React.FC<HeaderProps> = ({ totalMonthlySpent, monthlyBudget }) => {
  const remaining = monthlyBudget - totalMonthlySpent;
  const percentage = (totalMonthlySpent / monthlyBudget) * 100;
  const isOverBudget = totalMonthlySpent > monthlyBudget;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="bg-gradient-to-r from-purple-500 via-blue-500 to-teal-500 text-white p-6 rounded-b-3xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Wallet size={24} />
          <h1 className="text-xl font-bold">Control de Gastos</h1>
        </div>
        <div className="text-xs opacity-90">
          {new Date().toLocaleDateString('es-VE', { month: 'long', year: 'numeric' })}
        </div>
      </div>

      <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm opacity-90">Gasto mensual</span>
          <div className="flex items-center gap-1">
            {isOverBudget ? (
              <AlertCircle size={16} className="text-red-300" />
            ) : (
              <TrendingUp size={16} className="text-green-300" />
            )}
          </div>
        </div>
        <div className="text-2xl font-bold mb-2">
          {formatCurrency(totalMonthlySpent)}
        </div>
        <div className="w-full bg-white/20 rounded-full h-2 mb-2">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              isOverBudget ? 'bg-red-400' : 'bg-green-400'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs opacity-90">
          <span>
            {isOverBudget ? 'Sobrepasaste el presupuesto por ' : 'Restante: '}
            {formatCurrency(Math.abs(remaining))}
          </span>
          <span>{percentage.toFixed(1)}% del presupuesto</span>
        </div>
      </div>
    </div>
  );
};

export default Header;