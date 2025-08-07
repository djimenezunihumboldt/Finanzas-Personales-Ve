// NOTA: Para obtener la tasa de cambio del BCV de forma compatible con GitHub Pages,
// se debe consumir una API pública que no requiera backend propio. Si el BCV no ofrece
// CORS abierto, se puede usar un servicio intermedio o una API pública de terceros.
// Ejemplo de integración (comentado):
//
// useEffect(() => {
//   fetch('https://api.bcv.org.ve/tasa-cambio')
//     .then(res => res.json())
//     .then(data => setTasaBCV(data.tasa));
// }, []);
//
// const [tasaBCV, setTasaBCV] = useState<number | null>(null);
// Mostrar la tasa en la UI si se obtiene correctamente.
import { useState, useEffect } from 'react';
import { PlusCircle } from 'lucide-react';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Analytics from './components/Analytics';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Settings from './components/Settings';
import { Expense, Category } from './types';

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories] = useState<Category[]>([
    { id: '1', name: 'Food & Dining', color: '#EF4444', icon: '🍽️' },
    { id: '2', name: 'Transportation', color: '#3B82F6', icon: '🚗' },
    { id: '3', name: 'Shopping', color: '#8B5CF6', icon: '🛍️' },
    { id: '4', name: 'Entertainment', color: '#F59E0B', icon: '🎬' },
    { id: '5', name: 'Health', color: '#10B981', icon: '🏥' },
    { id: '6', name: 'Bills & Utilities', color: '#6B7280', icon: '💡' },
    { id: '7', name: 'Education', color: '#EC4899', icon: '📚' },
    { id: '8', name: 'Other', color: '#6366F1', icon: '📦' }
  ]);
  const [activeTab, setActiveTab] = useState<'expenses' | 'analytics' | 'settings'>('expenses');
  const [search, setSearch] = useState('');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [monthlyBudget, setMonthlyBudget] = useState(2000);
  // Estado para la tasa USD/VES
  const [tasaBCV, setTasaBCV] = useState<number | null>(null);
  const [tasaFecha, setTasaFecha] = useState<string | null>(null);
  const [tasaError, setTasaError] = useState<string | null>(null);
  // Obtener tasa USD/VES desde ExchangeRate-API Open Access
  useEffect(() => {
    const fetchTasa = () => {
      fetch('https://open.er-api.com/v6/latest/USD')
        .then(res => res.json())
        .then(data => {
          if (data && data.rates && data.rates.VES) {
            setTasaBCV(data.rates.VES);
            setTasaFecha(data.time_last_update_utc || null);
            setTasaError(null);
          } else {
            setTasaError('No se pudo obtener la tasa USD/VES.');
          }
        })
        .catch(() => setTasaError('No se pudo obtener la tasa USD/VES.'));
    };
    fetchTasa();
    const intervalId = setInterval(fetchTasa, 5 * 60 * 1000); // cada 5 minutos
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    const savedBudget = localStorage.getItem('monthlyBudget');
    
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
    if (savedBudget) {
      setMonthlyBudget(Number(savedBudget));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('monthlyBudget', monthlyBudget.toString());
  }, [monthlyBudget]);

  // Permitir gastos en USD o VES
  const addExpense = (expense: Omit<Expense, 'id'> & { currency?: 'VES' | 'USD' }) => {
    let amountVES = expense.amount;
    const currency = expense.currency || 'VES';
    if (currency === 'USD' && tasaBCV) {
      amountVES = expense.amount * tasaBCV;
    }
    const newExpense: Expense = {
      ...expense,
      amount: amountVES,
      id: Date.now().toString(),
      originalAmount: expense.amount,
      originalCurrency: currency
    };
    setExpenses(prev => [newExpense, ...prev]);
    setShowExpenseForm(false);
  };

  const updateExpense = (expense: Expense) => {
    setExpenses(prev => prev.map(e => e.id === expense.id ? expense : e));
    setEditingExpense(null);
    setShowExpenseForm(false);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setShowExpenseForm(true);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });

  // Filtro de búsqueda
  const filteredExpenses = expenses.filter(expense =>
    expense.description.toLowerCase().includes(search.toLowerCase())
  );

  const totalMonthlySpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-teal-500/5 dark:from-purple-400/10 dark:via-blue-400/10 dark:to-teal-400/10"></div>

        <div className="relative z-10">
          <Header 
            totalMonthlySpent={totalMonthlySpent}
            monthlyBudget={monthlyBudget}
          />

          {/* Tasa BCV (USD/VES) */}
          <div className="px-4 pt-2 pb-1">
            <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
              <span className="font-semibold">Tasa referencial USD/VES:</span>
              {tasaError ? (
                <span className="text-red-500 font-bold">{tasaError} (algunos cálculos pueden no ser precisos)</span>
              ) : tasaBCV ? (
                <>
                  <span className="font-mono">{tasaBCV.toLocaleString('es-VE', { maximumFractionDigits: 2 })} Bs</span>
                  {tasaFecha && (
                    <span className="ml-2 text-gray-500">
                      {(() => {
                        const date = new Date(tasaFecha);
                        // Convertir a zona horaria de Caracas (UTC-4)
                        const caracasDate = new Date(date.toLocaleString('en-US', { timeZone: 'America/Caracas' }));
                        const dia = caracasDate.toLocaleDateString('es-VE', { weekday: 'short' });
                        const fecha = caracasDate.toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' });
                        let hora = caracasDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'America/Caracas' });
                        // Formatear hora a "hh:mm am/pm" en español
                        hora = hora.replace('AM', 'am').replace('PM', 'pm');
                        return `(${dia}, ${fecha}, ${hora})`;
                      })()}
                    </span>
                  )}
                </>
              ) : (
                <span>Cargando...</span>
              )}
              {/* Fuente eliminada por solicitud del usuario */}
            </div>
          </div>

          <main className="px-4 pb-24 pt-4">
  {activeTab === 'expenses' && (
    <>
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Buscar por descripción..."
        className="mb-4 w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        aria-label="Buscar gastos por descripción"
      />
      <ExpenseList
        expenses={filteredExpenses}
        categories={categories}
        onEdit={handleEditExpense}
        onDelete={deleteExpense}
        tasaBCV={tasaBCV}
      />
    </>
  )}
            
            {activeTab === 'analytics' && (
              <Analytics
                expenses={expenses}
                categories={categories}
              />
            )}
            
            {activeTab === 'settings' && (
              <Settings
                theme={theme}
                onThemeToggle={toggleTheme}
                monthlyBudget={monthlyBudget}
                onBudgetChange={setMonthlyBudget}
                expenses={expenses}
                categories={categories}
              />
            )}
          </main>

          {/* Floating Action Button */}
          {activeTab === 'expenses' && (
            <button
              onClick={() => {
                setEditingExpense(null);
                setShowExpenseForm(true);
              }}
              className="fixed bottom-20 right-6 bg-gradient-to-r from-purple-500 to-blue-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 z-50"
            >
              <PlusCircle size={24} />
            </button>
          )}

          <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

          {showExpenseForm && (
            <ExpenseForm
              categories={categories}
              onSubmit={editingExpense ? (e => updateExpense(e as Expense)) : addExpense}
              onClose={() => {
                setShowExpenseForm(false);
                setEditingExpense(null);
              }}
              expense={editingExpense}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;