import { useAppContext } from '../context/useAppContext.js';

export default function ExpenseSummary() {
  const { expenseSummaryData, expenseCategories } = useAppContext();
  const categoriesToDisplay = expenseSummaryData.length
    ? expenseSummaryData.map((item) => ({
        name: item.categoryName,
        percentage: item.percentage,
      }))
    : expenseCategories.map((name) => ({ name, percentage: '0.00%' }));

  return (
    <section className="panel" aria-labelledby="summary-heading">
      <header className="panel-header">
        <h2 id="summary-heading">Expense Summary</h2>
      </header>
      <div className="table-wrap">
        <table className="expense-table summary-table">
          <thead>
            <tr>
              <th scope="col">Expense Category</th>
              <th scope="col">%</th>
            </tr>
          </thead>
          <tbody>
            {categoriesToDisplay.length ? (
              categoriesToDisplay.map((category) => (
                <tr key={category.name}>
                  <td>{category.name}</td>
                  <td>{category.percentage}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className="empty-state">
                  No categories available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
