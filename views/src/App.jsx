import { useEffect, useState } from 'react';
import ExpenseDetails from './components/ExpenseDetails.jsx';
import ExpenseModal from './components/ExpenseModal.jsx';
import ExpenseSummary from './components/ExpenseSummary.jsx';
import { useAppContext } from './context/useAppContext.js';
import './App.css';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
const monthlyIncome = 1400;

function App() {
  const {
    month,
    setMonth,
    totalExpenses,
    expenseDetailsData,
    fetchExpenseCategories,
    fetchExpenseData,
    showToast,
  } = useAppContext();
  const [loadedMonth, setLoadedMonth] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [modalData, setModalData] = useState(null);
  const loading = loadedMonth !== month;
  const balance = monthlyIncome - totalExpenses;

  useEffect(() => {
    fetchExpenseCategories().catch((error) => {
      showToast(`Could not load expense categories: ${error.message}`);
    });
  }, [fetchExpenseCategories, showToast]);

  useEffect(() => {
    let active = true;
    fetchExpenseData(month)
      .catch((error) => {
        if (active) showToast(`Could not load expenses: ${error.message}`);
      })
      .finally(() => {
        if (active) setLoadedMonth(month);
      });
    return () => {
      active = false;
    };
  }, [fetchExpenseData, month, showToast]);

  const openAddModal = () => {
    setModalData(null);
    setModalMode('add');
  };

  const openEditModal = (expense) => {
    setModalData(expense);
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setModalData(null);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="FinLogger home">
          <span>FinLogger</span>
        </a>
        <span className="tagline">Your financial diary</span>
      </header>

      <section className="dashboard">
        <div className="page-heading">
          <div>
            <h1>Overview</h1>
          </div>
          <div className="toolbar">
            <label className="month-picker">
              <span className="visually-hidden">Select month</span>
              <input
                type="month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
              />
            </label>
            <button className="button button-primary" onClick={openAddModal}>
              <span aria-hidden="true">+</span> Add expense
            </button>
          </div>
        </div>

        <section className="overview-cards" aria-label="Monthly overview">
          <article className="overview-card">
            <span className="card-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" focusable="false">
                <path d="M5 11h20v16H5zM8 11V7l13-3 3 7M9 16h12M9 20h8M3 27h24" />
                <path d="M22 4v7" />
              </svg>
            </span>
            <div>
              <p>Expenses</p>
              <strong>{currency.format(totalExpenses)}</strong>
            </div>
          </article>
          <article className="overview-card">
            <span className="card-icon card-icon-lilac" aria-hidden="true">
              <svg viewBox="0 0 32 32" focusable="false">
                <path d="M4 20c4-5 8-7 12-6l4 2h7c2 0 2 3 0 4H17l-5-2M5 22l6 5h11l7-7M3 18l4-2 5 7-4 3z" />
                <path d="M16 5v8M13 8h6M15 5h2" />
              </svg>
            </span>
            <div>
              <p>Monthly Income</p>
              <strong>{currency.format(monthlyIncome)}</strong>
            </div>
          </article>
          <article className="overview-card">
            <span className="card-icon card-icon-sand" aria-hidden="true">
              <svg viewBox="0 0 32 32" focusable="false">
                <path d="M16 5v22M5 9h22M8 9l-5 10h10L8 9zM24 9l-5 10h10L24 9zM10 27h12" />
                <path d="M13 5h6" />
              </svg>
            </span>
            <div>
              <p>Balance</p>
              <strong>{currency.format(balance)}</strong>
            </div>
          </article>
        </section>

        <div className="dashboard-grid">
          <ExpenseSummary />
          <ExpenseDetails
            expenses={expenseDetailsData}
            loading={loading}
            onEdit={openEditModal}
          />
        </div>
      </section>

      <ExpenseModal
        key={`${modalMode || 'closed'}-${modalData?._id || 'new'}`}
        isOpen={Boolean(modalMode)}
        modalMode={modalMode}
        modalData={modalData}
        onClose={closeModal}
      />
    </main>
  );
}

export default App;
