import { useState } from 'react';
import { requestJson } from '../api.js';
import { useAppContext } from '../context/useAppContext.js';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatDate(value) {
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        weekday: 'short',
      });
}

export default function ExpenseDetails({ expenses, loading, onEdit }) {
  const {
    month,
    fetchExpenseData,
    showToast,
    expenseIdToBeDeleted,
    setExpenseIdToBeDeleted,
  } = useAppContext();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const confirmDelete = (id) => {
    setExpenseIdToBeDeleted(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setExpenseIdToBeDeleted(null);
  };

  const handleDelete = async () => {
    if (!expenseIdToBeDeleted) return;

    try {
      await requestJson(`/expenses/${encodeURIComponent(expenseIdToBeDeleted)}`, {
        method: 'DELETE',
      });
    } catch (error) {
      showToast(`Could not delete expense: ${error.message}`);
      closeDeleteModal();
      return;
    }

    closeDeleteModal();
    try {
      await fetchExpenseData(month);
      showToast('Expense deleted successfully.');
    } catch (error) {
      showToast(`Expense deleted, but the dashboard could not refresh: ${error.message}`);
    }
  };

  return (
    <>
      <section className="panel" aria-labelledby="details-heading">
        <header className="panel-header">
          <h2 id="details-heading">Expense Details</h2>
        </header>

        <div className="table-wrap">
          <table className="expense-table details-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Amount</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="empty-state" role="status">
                    Loading expenses…
                  </td>
                </tr>
              ) : expenses.length ? (
                expenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>{formatDate(expense.date)}</td>
                    <td className="expense-description">{expense.description}</td>
                    <td className="amount-cell">{currency.format(expense.amount)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button"
                          type="button"
                          aria-label={`Edit ${expense.description}`}
                          title="Edit expense"
                          onClick={() => onEdit(expense)}
                        >
                          ✎
                        </button>
                        <button
                          className="icon-button icon-button-danger"
                          type="button"
                          aria-label={`Delete ${expense.description}`}
                          title="Delete expense"
                          onClick={() => confirmDelete(expense._id)}
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty-state">
                    No expenses recorded for this month yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showDeleteModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteModal();
          }}
        >
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-heading"
          >
            <h2 id="delete-heading">Delete this expense?</h2>
            <p className="modal-description">
              This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                className="button button-secondary"
                type="button"
                onClick={closeDeleteModal}
              >
                Cancel
              </button>
              <button
                className="button button-danger"
                type="button"
                onClick={handleDelete}
              >
                Delete expense
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
