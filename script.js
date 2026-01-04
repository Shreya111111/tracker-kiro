// Expense and Budget Tracker Application
// Main JavaScript file with modular structure

// Data Models

/**
 * Budget Model
 * Represents the user's monthly budget
 */
class Budget {
    constructor(amount) {
        this.amount = amount;
        this.lastUpdated = new Date();
    }

    /**
     * Update the budget amount
     * @param {number} newAmount - The new budget amount
     */
    updateAmount(newAmount) {
        this.amount = newAmount;
        this.lastUpdated = new Date();
    }

    /**
     * Validate budget amount
     * @param {number} amount - Amount to validate
     * @returns {boolean} - True if valid, false otherwise
     */
    static isValidAmount(amount) {
        return typeof amount === 'number' && amount > 0 && !isNaN(amount);
    }

    /**
     * Create Budget from plain object (for localStorage)
     * @param {Object} data - Plain object with budget data
     * @returns {Budget} - Budget instance
     */
    static fromObject(data) {
        const budget = new Budget(data.amount);
        budget.lastUpdated = new Date(data.lastUpdated);
        return budget;
    }

    /**
     * Convert to plain object for storage
     * @returns {Object} - Plain object representation
     */
    toObject() {
        return {
            amount: this.amount,
            lastUpdated: this.lastUpdated.toISOString()
        };
    }
}

/**
 * Expense Model
 * Represents a single expense entry
 */
class Expense {
    constructor(category, amount, description = '') {
        this.id = this.generateId();
        this.category = category;
        this.amount = amount;
        this.date = new Date();
        this.description = description;
    }

    /**
     * Generate unique ID for expense
     * @returns {string} - Unique identifier
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    /**
     * Validate expense data
     * @param {string} category - Expense category
     * @param {number} amount - Expense amount
     * @returns {Object} - Validation result with isValid and errors
     */
    static validate(category, amount) {
        const errors = [];
        const validCategories = ['Rent', 'Food', 'Travel', 'Utilities', 'Other'];

        if (!category || !validCategories.includes(category)) {
            errors.push('Category must be one of: Rent, Food, Travel, Utilities, Other');
        }

        if (typeof amount !== 'number' || amount <= 0 || isNaN(amount)) {
            errors.push('Amount must be a positive number');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Create Expense from plain object (for localStorage)
     * @param {Object} data - Plain object with expense data
     * @returns {Expense} - Expense instance
     */
    static fromObject(data) {
        const expense = new Expense(data.category, data.amount, data.description);
        expense.id = data.id;
        expense.date = new Date(data.date);
        return expense;
    }

    /**
     * Convert to plain object for storage
     * @returns {Object} - Plain object representation
     */
    toObject() {
        return {
            id: this.id,
            category: this.category,
            amount: this.amount,
            date: this.date.toISOString(),
            description: this.description
        };
    }

    /**
     * Get available expense categories
     * @returns {Array<string>} - Array of valid categories
     */
    static getCategories() {
        return ['Rent', 'Food', 'Travel', 'Utilities', 'Other'];
    }
}

/**
 * DataManager Class
 * Handles data operations and localStorage
 */
class DataManager {
    constructor() {
        this.BUDGET_KEY = 'expense_tracker_budget';
        this.EXPENSES_KEY = 'expense_tracker_expenses';
    }

    /**
     * Save budget to localStorage
     * @param {Budget} budget - Budget instance to save
     */
    saveBudget(budget) {
        try {
            localStorage.setItem(this.BUDGET_KEY, JSON.stringify(budget.toObject()));
        } catch (error) {
            console.error('Error saving budget:', error);
            throw new Error('Failed to save budget data');
        }
    }

    /**
     * Load budget from localStorage
     * @returns {Budget|null} - Budget instance or null if not found
     */
    loadBudget() {
        try {
            const budgetData = localStorage.getItem(this.BUDGET_KEY);
            if (budgetData) {
                const parsed = JSON.parse(budgetData);
                return Budget.fromObject(parsed);
            }
            return null;
        } catch (error) {
            console.error('Error loading budget:', error);
            return null;
        }
    }

    /**
     * Save expenses array to localStorage
     * @param {Array<Expense>} expenses - Array of expense instances
     */
    saveExpenses(expenses) {
        try {
            const expenseData = expenses.map(expense => expense.toObject());
            localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(expenseData));
        } catch (error) {
            console.error('Error saving expenses:', error);
            throw new Error('Failed to save expense data');
        }
    }

    /**
     * Load expenses from localStorage
     * @returns {Array<Expense>} - Array of expense instances
     */
    loadExpenses() {
        try {
            const expensesData = localStorage.getItem(this.EXPENSES_KEY);
            if (expensesData) {
                const parsed = JSON.parse(expensesData);
                return parsed.map(data => Expense.fromObject(data));
            }
            return [];
        } catch (error) {
            console.error('Error loading expenses:', error);
            return [];
        }
    }

    /**
     * Add a single expense
     * @param {Expense} expense - Expense instance to add
     */
    addExpense(expense) {
        const expenses = this.loadExpenses();
        expenses.push(expense);
        this.saveExpenses(expenses);
    }

    /**
     * Delete expense by ID
     * @param {string} id - Expense ID to delete
     */
    deleteExpense(id) {
        const expenses = this.loadExpenses();
        const filteredExpenses = expenses.filter(expense => expense.id !== id);
        this.saveExpenses(filteredExpenses);
    }

    /**
     * Clear all data from localStorage
     */
    clearAllData() {
        try {
            localStorage.removeItem(this.BUDGET_KEY);
            localStorage.removeItem(this.EXPENSES_KEY);
        } catch (error) {
            console.error('Error clearing data:', error);
            throw new Error('Failed to clear data');
        }
    }
}

/**
 * BudgetInput Component
 * Handles budget input form with validation
 */
class BudgetInput {
    constructor(container, dataManager, onBudgetChange) {
        this.container = container;
        this.dataManager = dataManager;
        this.onBudgetChange = onBudgetChange;
        this.currentBudget = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadExistingBudget();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.budgetInput = document.getElementById('budget-input');
        this.setBudgetBtn = document.getElementById('set-budget-btn');
        this.budgetDisplay = document.getElementById('budget-display');
        this.currentBudgetSpan = document.getElementById('current-budget');
        this.budgetError = document.getElementById('budget-error');
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        this.setBudgetBtn.addEventListener('click', () => this.handleSetBudget());
        this.budgetInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSetBudget();
            }
        });
        
        // Clear error on input
        this.budgetInput.addEventListener('input', () => {
            this.clearError();
        });
    }

    /**
     * Handle budget setting
     */
    handleSetBudget() {
        const amount = parseFloat(this.budgetInput.value);
        
        if (this.validateBudget(amount)) {
            this.setBudget(amount);
        }
    }

    /**
     * Set budget amount
     * @param {number} amount - Budget amount to set
     */
    setBudget(amount) {
        try {
            this.currentBudget = new Budget(amount);
            this.dataManager.saveBudget(this.currentBudget);
            
            this.updateDisplay();
            this.clearInput();
            this.clearError();
            
            // Notify parent component of budget change
            if (this.onBudgetChange) {
                this.onBudgetChange(this.currentBudget);
            }
            
        } catch (error) {
            this.showError('Failed to save budget. Please try again.');
        }
    }

    /**
     * Get current budget
     * @returns {Budget|null} - Current budget instance
     */
    getBudget() {
        return this.currentBudget;
    }

    /**
     * Validate budget amount
     * @param {number} amount - Amount to validate
     * @returns {boolean} - True if valid
     */
    validateBudget(amount) {
        this.clearError();
        
        if (isNaN(amount) || amount === null || amount === undefined) {
            this.showError('Please enter a valid number');
            return false;
        }
        
        if (amount <= 0) {
            this.showError('Budget amount must be greater than zero');
            return false;
        }
        
        if (amount > 1000000) {
            this.showError('Budget amount seems too large. Please enter a reasonable amount');
            return false;
        }
        
        return true;
    }

    /**
     * Load existing budget from storage
     */
    loadExistingBudget() {
        try {
            this.currentBudget = this.dataManager.loadBudget();
            if (this.currentBudget) {
                this.updateDisplay();
            }
        } catch (error) {
            console.error('Error loading budget:', error);
        }
    }

    /**
     * Update budget display
     */
    updateDisplay() {
        if (this.currentBudget) {
            this.currentBudgetSpan.textContent = `$${this.currentBudget.amount.toFixed(2)}`;
            this.budgetDisplay.classList.remove('hidden');
        } else {
            this.budgetDisplay.classList.add('hidden');
        }
    }

    /**
     * Clear input field
     */
    clearInput() {
        this.budgetInput.value = '';
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.budgetError.textContent = message;
        this.budgetError.classList.remove('hidden');
        this.budgetInput.focus();
    }

    /**
     * Clear error message
     */
    clearError() {
        this.budgetError.classList.add('hidden');
        this.budgetError.textContent = '';
    }
}

/**
 * ExpenseEntry Component
 * Handles expense entry form with validation and submission
 */
class ExpenseEntry {
    constructor(container, dataManager, onExpenseAdd) {
        this.container = container;
        this.dataManager = dataManager;
        this.onExpenseAdd = onExpenseAdd;
        
        this.initializeElements();
        this.setupEventListeners();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.expenseForm = document.getElementById('expense-form');
        this.categorySelect = document.getElementById('expense-category');
        this.amountInput = document.getElementById('expense-amount');
        this.addExpenseBtn = document.getElementById('add-expense-btn');
        this.expenseError = document.getElementById('expense-error');
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        this.expenseForm.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Clear errors on input change
        this.categorySelect.addEventListener('change', () => this.clearError());
        this.amountInput.addEventListener('input', () => this.clearError());
        
        // Handle Enter key in amount input
        this.amountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleSubmit(e);
            }
        });
    }

    /**
     * Handle form submission
     * @param {Event} event - Form submit event
     */
    handleSubmit(event) {
        event.preventDefault();
        
        const category = this.categorySelect.value;
        const amount = parseFloat(this.amountInput.value);
        
        if (this.validateExpense(category, amount)) {
            this.addExpense(category, amount);
        }
    }

    /**
     * Add expense to the system
     * @param {string} category - Expense category
     * @param {number} amount - Expense amount
     */
    addExpense(category, amount) {
        try {
            // Create new expense instance
            const expense = new Expense(category, amount);
            
            // Save to localStorage through DataManager
            this.dataManager.addExpense(expense);
            
            // Clear form after successful addition
            this.clearForm();
            this.clearError();
            
            // Notify parent component of expense addition
            if (this.onExpenseAdd) {
                this.onExpenseAdd(expense);
            }
            
        } catch (error) {
            console.error('Error adding expense:', error);
            this.showError('Failed to add expense. Please try again.');
        }
    }

    /**
     * Validate expense data
     * @param {string} category - Expense category
     * @param {number} amount - Expense amount
     * @returns {boolean} - True if valid
     */
    validateExpense(category, amount) {
        this.clearError();
        
        // Validate category selection
        if (!category || category === '') {
            this.showError('Please select a category');
            this.categorySelect.focus();
            return false;
        }
        
        // Validate amount
        if (isNaN(amount) || amount === null || amount === undefined) {
            this.showError('Please enter a valid amount');
            this.amountInput.focus();
            return false;
        }
        
        if (amount <= 0) {
            this.showError('Amount must be greater than zero');
            this.amountInput.focus();
            return false;
        }
        
        if (amount > 1000000) {
            this.showError('Amount seems too large. Please enter a reasonable amount');
            this.amountInput.focus();
            return false;
        }
        
        // Use Expense model validation for additional checks
        const validation = Expense.validate(category, amount);
        if (!validation.isValid) {
            this.showError(validation.errors[0]);
            return false;
        }
        
        return true;
    }

    /**
     * Clear the form fields
     */
    clearForm() {
        this.categorySelect.value = '';
        this.amountInput.value = '';
        this.categorySelect.focus();
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.expenseError.textContent = message;
        this.expenseError.classList.remove('hidden');
    }

    /**
     * Clear error message
     */
    clearError() {
        this.expenseError.classList.add('hidden');
        this.expenseError.textContent = '';
    }

    /**
     * Get available categories
     * @returns {Array<string>} - Array of expense categories
     */
    getCategories() {
        return Expense.getCategories();
    }
}

/**
 * ExpenseList Component
 * Handles expense display and management in table format
 */
class ExpenseList {
    constructor(container, dataManager, onExpenseDelete, onExpensesClear) {
        this.container = container;
        this.dataManager = dataManager;
        this.onExpenseDelete = onExpenseDelete;
        this.onExpensesClear = onExpensesClear;
        this.expenses = [];
        
        this.initializeElements();
        this.setupEventListeners();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.expenseTable = document.getElementById('expense-table');
        this.expenseTableBody = document.getElementById('expense-table-body');
        this.emptyExpensesDiv = document.getElementById('empty-expenses');
        this.clearAllBtn = document.getElementById('clear-all-btn');
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Clear all expenses button
        this.clearAllBtn.addEventListener('click', () => this.handleClearAllExpenses());
        
        // Event delegation for delete buttons (since they're dynamically created)
        this.expenseTableBody.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const expenseId = e.target.dataset.expenseId;
                this.handleDeleteExpense(expenseId);
            }
        });
    }

    /**
     * Render expenses in table format
     * @param {Array<Expense>} expenses - Array of expense instances to render
     */
    renderExpenses(expenses) {
        this.expenses = expenses;
        
        // Clear existing table content
        this.expenseTableBody.innerHTML = '';
        
        if (expenses.length === 0) {
            this.showEmptyState();
        } else {
            this.showExpenseTable();
            this.populateExpenseTable(expenses);
        }
        
        // Show/hide clear all button based on expense count
        this.updateClearAllButton();
    }

    /**
     * Show empty state when no expenses exist
     */
    showEmptyState() {
        this.expenseTable.classList.add('hidden');
        this.emptyExpensesDiv.classList.remove('hidden');
    }

    /**
     * Show expense table when expenses exist
     */
    showExpenseTable() {
        this.expenseTable.classList.remove('hidden');
        this.emptyExpensesDiv.classList.add('hidden');
    }

    /**
     * Populate expense table with expense data
     * @param {Array<Expense>} expenses - Array of expense instances
     */
    populateExpenseTable(expenses) {
        // Sort expenses by date (newest first)
        const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        sortedExpenses.forEach(expense => {
            const row = this.createExpenseRow(expense);
            this.expenseTableBody.appendChild(row);
        });
    }

    /**
     * Create a table row for an expense
     * @param {Expense} expense - Expense instance
     * @returns {HTMLTableRowElement} - Table row element
     */
    createExpenseRow(expense) {
        const row = document.createElement('tr');
        
        // Format date
        const formattedDate = new Date(expense.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        // Format amount
        const formattedAmount = `$${expense.amount.toFixed(2)}`;
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${expense.category}</td>
            <td>${formattedAmount}</td>
            <td>
                <button class="delete-btn" data-expense-id="${expense.id}" title="Delete expense">
                    Delete
                </button>
            </td>
        `;
        
        return row;
    }

    /**
     * Handle individual expense deletion with confirmation
     * @param {string} expenseId - ID of expense to delete
     */
    handleDeleteExpense(expenseId) {
        // Find the expense to get details for confirmation
        const expense = this.expenses.find(exp => exp.id === expenseId);
        if (!expense) {
            console.error('Expense not found:', expenseId);
            return;
        }
        
        // Show confirmation dialog
        const confirmMessage = `Are you sure you want to delete this expense?\n\nCategory: ${expense.category}\nAmount: $${expense.amount.toFixed(2)}\nDate: ${new Date(expense.date).toLocaleDateString()}`;
        
        if (confirm(confirmMessage)) {
            this.deleteExpense(expenseId);
        }
    }

    /**
     * Delete expense from storage and update display
     * @param {string} expenseId - ID of expense to delete
     */
    deleteExpense(expenseId) {
        try {
            // Delete from storage through DataManager
            this.dataManager.deleteExpense(expenseId);
            
            // Reload expenses from storage
            const updatedExpenses = this.dataManager.loadExpenses();
            
            // Re-render the expense list
            this.renderExpenses(updatedExpenses);
            
            // Notify parent component of expense deletion
            if (this.onExpenseDelete) {
                this.onExpenseDelete(expenseId, updatedExpenses);
            }
            
        } catch (error) {
            console.error('Error deleting expense:', error);
            alert('Failed to delete expense. Please try again.');
        }
    }

    /**
     * Handle clear all expenses with confirmation
     */
    handleClearAllExpenses() {
        if (this.expenses.length === 0) {
            return;
        }
        
        const confirmMessage = `Are you sure you want to delete ALL expenses?\n\nThis will remove ${this.expenses.length} expense(s) and cannot be undone.`;
        
        if (confirm(confirmMessage)) {
            this.clearAllExpenses();
        }
    }

    /**
     * Clear all expenses from storage and update display
     */
    clearAllExpenses() {
        try {
            // Clear all expenses by saving empty array
            this.dataManager.saveExpenses([]);
            
            // Re-render with empty array
            this.renderExpenses([]);
            
            // Notify parent component of expenses clearing
            if (this.onExpensesClear) {
                this.onExpensesClear();
            }
            
        } catch (error) {
            console.error('Error clearing expenses:', error);
            alert('Failed to clear expenses. Please try again.');
        }
    }

    /**
     * Update clear all button visibility
     */
    updateClearAllButton() {
        if (this.expenses.length > 0) {
            this.clearAllBtn.classList.remove('hidden');
        } else {
            this.clearAllBtn.classList.add('hidden');
        }
    }

    /**
     * Get current expenses
     * @returns {Array<Expense>} - Current expenses array
     */
    getExpenses() {
        return this.expenses;
    }

    /**
     * Refresh expense list from storage
     */
    refresh() {
        const expenses = this.dataManager.loadExpenses();
        this.renderExpenses(expenses);
    }
}

class ExpenseBudgetTracker {
    constructor() {
        this.dataManager = new DataManager();
        this.budgetInput = null;
        this.expenseEntry = null;
        this.expenseList = null;
        this.budget = null;
        this.expenses = [];
        this.init();
    }

    init() {
        // Initialize the application
        this.setupComponents();
        this.setupEventListeners();
        this.loadData();
        this.updateUI();
    }

    setupComponents() {
        // Initialize BudgetInput component
        const budgetSection = document.querySelector('.budget-section');
        this.budgetInput = new BudgetInput(
            budgetSection, 
            this.dataManager, 
            (budget) => this.handleBudgetChange(budget)
        );
        
        // Initialize ExpenseEntry component
        const expenseSection = document.querySelector('.expense-entry-section');
        this.expenseEntry = new ExpenseEntry(
            expenseSection,
            this.dataManager,
            (expense) => this.handleExpenseAdd(expense)
        );
        
        // Initialize ExpenseList component
        const expenseListSection = document.querySelector('.expense-list-section');
        this.expenseList = new ExpenseList(
            expenseListSection,
            this.dataManager,
            (expenseId, updatedExpenses) => this.handleExpenseDelete(expenseId, updatedExpenses),
            () => this.handleExpensesClear()
        );
    }

    setupEventListeners() {
        // Additional event listeners can be added here if needed
        // The ExpenseList component now handles its own clear all button
    }

    handleBudgetChange(budget) {
        this.budget = budget;
        this.updateUI();
    }

    handleExpenseAdd(expense) {
        // Reload expenses from storage to get the latest data
        this.expenses = this.dataManager.loadExpenses();
        this.updateUI();
    }

    handleExpenseDelete(expenseId, updatedExpenses) {
        // Update local expenses array
        this.expenses = updatedExpenses;
        this.updateUI();
    }

    handleExpensesClear() {
        // Update local expenses array to empty
        this.expenses = [];
        this.updateUI();
    }

    handleSetBudget() {
        // This is now handled by the BudgetInput component
        console.log('Budget setting is handled by BudgetInput component');
    }

    handleAddExpense(event) {
        // This is now handled by the ExpenseEntry component
        console.log('Expense addition is handled by ExpenseEntry component');
    }

    loadData() {
        // Load budget (handled by BudgetInput component)
        this.budget = this.dataManager.loadBudget();
        
        // Load expenses
        this.expenses = this.dataManager.loadExpenses();
    }

    updateUI() {
        // Update summary dashboard
        this.updateSummaryDashboard();
        
        // Update expense list
        this.updateExpenseList();
        
        // Update category breakdown
        this.updateCategoryBreakdown();
    }

    updateSummaryDashboard() {
        const totalExpenses = this.calculateTotalExpenses();
        const remainingBalance = this.calculateRemainingBalance();
        
        // Update total expenses display
        const totalExpensesElement = document.getElementById('total-expenses');
        totalExpensesElement.textContent = `$${totalExpenses.toFixed(2)}`;
        
        // Update remaining balance display
        const remainingBalanceElement = document.getElementById('remaining-balance');
        remainingBalanceElement.textContent = `$${remainingBalance.toFixed(2)}`;
        
        // Apply styling based on balance
        if (remainingBalance < 0) {
            remainingBalanceElement.classList.add('negative');
            remainingBalanceElement.classList.remove('positive');
        } else {
            remainingBalanceElement.classList.add('positive');
            remainingBalanceElement.classList.remove('negative');
        }
        
        // Show/hide budget alert
        this.updateBudgetAlert(remainingBalance);
    }

    updateBudgetAlert(remainingBalance) {
        const budgetAlert = document.getElementById('budget-alert');
        const overageAmount = document.getElementById('overage-amount');
        
        if (remainingBalance < 0) {
            overageAmount.textContent = `$${Math.abs(remainingBalance).toFixed(2)}`;
            budgetAlert.classList.remove('hidden');
        } else {
            budgetAlert.classList.add('hidden');
        }
    }

    updateExpenseList() {
        // Use the ExpenseList component to render expenses
        if (this.expenseList) {
            this.expenseList.renderExpenses(this.expenses);
        }
    }

    updateCategoryBreakdown() {
        const categorySummary = document.getElementById('category-summary');
        
        if (this.expenses.length === 0) {
            categorySummary.innerHTML = '<p class="empty-state">No expenses recorded yet</p>';
            return;
        }
        
        // Calculate category totals and percentages
        const categoryData = this.calculateCategoryBreakdown();
        
        // Clear existing content
        categorySummary.innerHTML = '';
        
        // Create category items
        categoryData.forEach(category => {
            const categoryItem = document.createElement('div');
            categoryItem.className = 'category-item';
            
            categoryItem.innerHTML = `
                <span class="category-name">${category.name}</span>
                <div class="category-details">
                    <span class="category-amount">$${category.total.toFixed(2)}</span>
                    <span class="category-percentage">${category.percentage.toFixed(1)}%</span>
                </div>
            `;
            
            categorySummary.appendChild(categoryItem);
        });
    }

    calculateCategoryBreakdown() {
        const budgetAmount = this.budget ? this.budget.amount : 0;
        const categories = Expense.getCategories();
        
        return categories.map(categoryName => {
            const categoryExpenses = this.expenses.filter(expense => expense.category === categoryName);
            const total = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
            const percentage = budgetAmount > 0 ? (total / budgetAmount) * 100 : 0;
            
            return {
                name: categoryName,
                total: total,
                percentage: percentage,
                count: categoryExpenses.length
            };
        }).filter(category => category.total > 0); // Only show categories with expenses
    }

    calculateTotalExpenses() {
        return this.expenses.reduce((total, expense) => total + expense.amount, 0);
    }

    calculateRemainingBalance() {
        const budgetAmount = this.budget ? this.budget.amount : 0;
        const totalExpenses = this.calculateTotalExpenses();
        return budgetAmount - totalExpenses;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ExpenseBudgetTracker();
});