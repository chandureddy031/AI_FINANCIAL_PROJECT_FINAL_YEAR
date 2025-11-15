/* ========================================
   MAIN APPLICATION
   ======================================== */

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Smart Expense Tracker Initialized');
    
    // Check if user is logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
        // Initialize data
        initTransactions();
        
        // Update dashboard
        updateDashboard();
        
        // Initialize balance simulator
        initBalanceSimulator();
    }
});

// Update dashboard
function updateDashboard() {
    const totals = calculateTotals();
    
    // Update stat cards
    const currentBalance = document.getElementById('currentBalance');
    const totalIncome = document.getElementById('totalIncome');
    const totalExpenses = document.getElementById('totalExpenses');
    const savingsRate = document.getElementById('savingsRate');
    
    if (currentBalance) currentBalance.textContent = formatCurrency(totals.balance);
    if (totalIncome) totalIncome.textContent = formatCurrency(totals.income);
    if (totalExpenses) totalExpenses.textContent = formatCurrency(totals.expenses);
    
    // Calculate savings rate
    if (savingsRate) {
        const rate = totals.income > 0 ? ((totals.balance / totals.income) * 100).toFixed(0) : 0;
        savingsRate.textContent = rate + '%';
    }
    
    // Update recent transactions
    displayRecentTransactions();
    
    // Update charts
    setTimeout(() => {
        renderSpendingChart();
    }, 100);
}

// Initialize balance simulator with current balance
function initBalanceSimulator() {
    const balanceSlider = document.getElementById('balanceSlider');
    const simulatedBalance = document.getElementById('simulatedBalance');
    
    if (balanceSlider) {
        const totals = calculateTotals();
        balanceSlider.value = Math.max(0, totals.balance);
        
        if (simulatedBalance) {
            simulatedBalance.textContent = formatCurrency(totals.balance);
        }
        
        // Trigger initial calculation
        balanceSlider.dispatchEvent(new Event('input'));
    }
}

// Console welcome message
console.log(`
%c Smart Expense Tracker v2.0 
%c AI-Powered Personal Finance Management 
`, 
'color: #6366f1; font-size: 20px; font-weight: bold;',
'color: #8b5cf6; font-size: 14px;'
);
