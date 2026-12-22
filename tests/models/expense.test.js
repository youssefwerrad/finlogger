import mongoose from 'mongoose';
import { expect} from 'chai';
import Expense from '../../models/expense.js';
import ExpenseCategory from '../../models/expenseCategory.js';
import '../test_helper.js';

// Define the test suite for the Expense Model
describe('Expense Model', () => {
  let category;

  // Before each test, create a new category in the database
  beforeEach(async () => {
    category = await ExpenseCategory.create({ _id: 'FOOD', name: 'Food' });
  });

  // Test case: Check if an expense can be created successfully
  it('should create an expense successfully', async () => {
    const expense = new Expense({
      user_id: 'USER_2',
      description: 'Lunch',
      amount: 10,
      date: new Date(),
      category_id: category._id
    });

    const savedExpense = await expense.save();

    expect(savedExpense._id).to.exist;
    expect(savedExpense.user_id).to.equal('USER_2');
  });
});
