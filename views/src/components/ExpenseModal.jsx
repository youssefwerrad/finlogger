import { useState } from 'react';
import { requestJson } from '../api.js';
import { useAppContext } from '../context/useAppContext.js';

function dateInputValue(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString().slice(0, 10)
    : parsed.toISOString().slice(0, 10);
}

export default function ExpenseModal({
  isOpen,
  modalMode,
  modalData,
  onClose,
}) {
  const {
    month,
    expenseCategories,
    fetchExpenseData,
    showToast,
  } = useAppContext();
  const [description, setDescription] = useState(modalData?.description || '');
  const [amount, setAmount] = useState(
    modalData?.amount === undefined ? '' : String(modalData.amount),
  );
  const [date, setDate] = useState(() => dateInputValue(modalData?.date));
  const [categoryName, setCategoryName] = useState(
    modalData?.categoryName || '',
  );
  const [submitting, setSubmitting] = useState(false);
  const isEditing = modalMode === 'edit';

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const expenseData = {
      user_id: 'USER_1',
      description: description.trim(),
      amount: Number(amount),
      date,
      categoryName,
    };

    const apiURL = isEditing
      ? `/expenses/${encodeURIComponent(modalData._id)}`
      : '/expenses';
    const method = isEditing ? 'PUT' : 'POST';

    setSubmitting(true);
    try {
      await requestJson(apiURL, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseData),
      });
    } catch (error) {
      showToast(`Could not ${isEditing ? 'save' : 'submit'} expense: ${error.message}`);
      setSubmitting(false);
      return;
    }

    try {
      await fetchExpenseData(month);
    } catch (error) {
      showToast(`Expense saved, but the dashboard could not refresh: ${error.message}`);
      setSubmitting(false);
      onClose();
      return;
    }

    showToast(isEditing ? 'Expense saved successfully.' : 'Expense submitted successfully.');
    setSubmitting(false);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-heading"
      >
        <h2 id="expense-modal-heading">
          {isEditing ? 'Edit expense' : 'Add expense'}
        </h2>
        <p className="modal-description">
          {isEditing
            ? 'Update the details for this transaction.'
            : 'Add a transaction to your monthly expenses.'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-fields">
            <div className="form-field">
              <label htmlFor="expense-description">Description</label>
              <input
                className="form-control"
                id="expense-description"
                name="description"
                required
                maxLength="120"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="expense-amount">Amount</label>
              <input
                className="form-control"
                id="expense-amount"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="expense-date">Date</label>
              <input
                className="form-control"
                id="expense-date"
                name="date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="expense-category">Category</label>
              <select
                className="form-control"
                id="expense-category"
                name="categoryName"
                required
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
              >
                <option value="" disabled>
                  Select a category
                </option>
                {expenseCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button
              className="button button-secondary"
              type="button"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={submitting || expenseCategories.length === 0}
            >
              {submitting
                ? 'Saving…'
                : isEditing
                  ? 'Save changes'
                  : 'Submit expense'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
