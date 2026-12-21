import {
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { requestJson } from '../api.js';
import ToastNotification from '../components/ToastNotification.jsx';
import { AppContext } from './AppContext.js';

export function AppProvider({ children }) {
  const [month, setMonth] = useState('2020-01');
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [expenseDetailsData, setExpenseDetailsData] = useState([]);
  const [expenseSummaryData, setExpenseSummaryData] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [expenseIdToBeDeleted, setExpenseIdToBeDeleted] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '' });
  const expenseRequestId = useRef(0);

  const showToast = useCallback((message) => {
    setToast({ show: true, message });
  }, []);

  const hideToast = useCallback(() => {
    setToast({ show: false, message: '' });
  }, []);

  const fetchExpenseCategories = useCallback(async () => {
    const data = await requestJson('/expenses/categories');
    if (!Array.isArray(data.categories)) {
      throw new Error('The categories API returned an invalid response.');
    }
    setExpenseCategories(data.categories);
    return data.categories;
  }, []);

  const fetchExpenseData = useCallback(async (selectedMonth = month) => {
    const requestId = ++expenseRequestId.current;
    const query = new URLSearchParams({
      userId: 'USER_1',
      month: selectedMonth,
    });
    const [dataDetails, dataSummary] = await Promise.all([
      requestJson(`/expenses?${query}`),
      requestJson(`/expenses/summary?${query}`),
    ]);

    if (!Array.isArray(dataDetails.expenses) || !Array.isArray(dataSummary)) {
      throw new Error('The expenses API returned an invalid response.');
    }

    if (requestId === expenseRequestId.current) {
      setExpenseDetailsData(dataDetails.expenses);
      setExpenseSummaryData(dataSummary);
      setTotalExpenses(Number(dataDetails.totalExpenses) || 0);
    }
  }, [month]);

  const contextValue = useMemo(
    () => ({
      month,
      setMonth,
      totalExpenses,
      expenseDetailsData,
      expenseSummaryData,
      expenseCategories,
      expenseIdToBeDeleted,
      setExpenseIdToBeDeleted,
      fetchExpenseCategories,
      fetchExpenseData,
      showToast,
      hideToast,
    }),
    [
      month,
      totalExpenses,
      expenseDetailsData,
      expenseSummaryData,
      expenseCategories,
      expenseIdToBeDeleted,
      fetchExpenseCategories,
      fetchExpenseData,
      showToast,
      hideToast,
    ],
  );

  return (
    <AppContext.Provider value={contextValue}>
      {children}
      <ToastNotification
        show={toast.show}
        message={toast.message}
        onClose={hideToast}
      />
    </AppContext.Provider>
  );
}
