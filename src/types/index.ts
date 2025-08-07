export interface Expense {
  id: string;
  description: string;
  category: string;
  date: string;
  amount: number; // Siempre en VES
  originalAmount?: number; // Monto original ingresado
  originalCurrency?: 'VES' | 'USD'; // Moneda original
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}