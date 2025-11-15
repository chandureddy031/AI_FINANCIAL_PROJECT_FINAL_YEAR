/* ========================================
   TRANSACTION MANAGEMENT
   ======================================== */

// Get user-specific storage key
function getUserStorageKey() {
    const user = getCurrentUser();
    return user ? `transactions_${user.username}` : 'transactions';
}

// Initialize transactions
function initTransactions() {
    let transactions = getLocalData(getUserStorageKey());
    if (!transactions || transactions.length === 0) {
        return [];
    }
    return transactions;
}

// Get all transactions
function getTransactions() {
    return getLocalData(getUserStorageKey()) || [];
}

// Add transaction
function addTransaction(transaction) {
    const transactions = getTransactions();
    transaction.id = generateId();
    transactions.push(transaction);
    saveLocalData(getUserStorageKey(), transactions);
    updateDashboard();
    return transaction;
}

// Delete transaction
function deleteTransaction(id) {
    let transactions = getTransactions();
    transactions = transactions.filter(t => t.id !== id);
    saveLocalData(getUserStorageKey(), transactions);
    updateDashboard();
    displayAllTransactions();
}

// Calculate totals
function calculateTotals() {
    const transactions = getTransactions();
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const balance = income - expenses;
    
    return { income, expenses, balance };
}

/* ========================================
   RECENT TRANSACTIONS DISPLAY
   ======================================== */

function displayRecentTransactions() {
    const transactions = getTransactions();
    const recentList = document.getElementById('recentTransactionsList');
    
    if (!recentList) return;
    
    const recent = transactions.slice(-5).reverse();
    
    if (recent.length === 0) {
        recentList.innerHTML = '<p style="text-align: center; color: #6b7280;">No transactions yet</p>';
        return;
    }
    
    recentList.innerHTML = recent.map(t => `
        <div class="transaction-item ${t.type}">
            <div class="transaction-info">
                <h4>${t.description || t.category}</h4>
                <p>${formatDate(t.date)} • ${t.category}</p>
            </div>
            <div class="transaction-amount ${t.type}">
                ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
            </div>
        </div>
    `).join('');
}

/* ========================================
   ALL TRANSACTIONS DISPLAY
   ======================================== */

function displayAllTransactions() {
    const transactions = getTransactions().reverse();
    const allList = document.getElementById('allTransactionsList');
    
    if (!allList) return;
    
    if (transactions.length === 0) {
        allList.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 20px;">No transactions found</p>';
        return;
    }
    
    allList.innerHTML = transactions.map(t => `
        <div class="transaction-item ${t.type}">
            <div class="transaction-info">
                <h4>${t.description || t.category}</h4>
                <p>${formatDate(t.date)} • ${t.category}</p>
            </div>
            <div style="display: flex; align-items: center; gap: 15px;">
                <div class="transaction-amount ${t.type}">
                    ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                </div>
                <button class="btn-icon" onclick="deleteTransaction('${t.id}')" style="background: #fee2e2; color: #ef4444;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

/* ========================================
   FORM HANDLER + SEARCH + FILTERS
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
    const transactionForm = document.getElementById('transactionForm');
    const transactionDate = document.getElementById('transactionDate');
    
    if (transactionDate) {
        transactionDate.value = getTodayDate();
    }
    
    if (transactionForm) {
        transactionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const transaction = {
                type: document.getElementById('transactionType').value,
                amount: Number(document.getElementById('transactionAmount').value),
                category: document.getElementById('transactionCategory').value,
                date: document.getElementById('transactionDate').value,
                description: document.getElementById('transactionDescription').value
            };
            
            if (transaction.amount <= 0) {
                showNotification('Please enter a valid amount', 'error');
                return;
            }
            
            addTransaction(transaction);
            showNotification('Transaction added successfully!', 'success');
            transactionForm.reset();
            transactionDate.value = getTodayDate();
            displayAllTransactions();
        });
    }
    
    // Search
    const searchInput = document.getElementById('searchTransactions');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const transactions = getTransactions();
            const filtered = transactions.filter(t => 
                t.description.toLowerCase().includes(searchTerm) ||
                t.category.toLowerCase().includes(searchTerm)
            );
            
            const allList = document.getElementById('allTransactionsList');
            if (allList) {
                allList.innerHTML = filtered.reverse().map(t => `
                    <div class="transaction-item ${t.type}">
                        <div class="transaction-info">
                            <h4>${t.description || t.category}</h4>
                            <p>${formatDate(t.date)} • ${t.category}</p>
                        </div>
                        <div class="transaction-amount ${t.type}">
                            ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                        </div>
                    </div>
                `).join('');
            }
        });
    }
    
    // Category filter
    const filterCategory = document.getElementById('filterCategory');
    if (filterCategory) {
        filterCategory.addEventListener('change', function(e) {
            const category = e.target.value;
            const transactions = getTransactions();
            const filtered = category ? transactions.filter(t => t.category === category) : transactions;
            
            const allList = document.getElementById('allTransactionsList');
            if (allList) {
                allList.innerHTML = filtered.reverse().map(t => `
                    <div class="transaction-item ${t.type}">
                        <div class="transaction-info">
                            <h4>${t.description || t.category}</h4>
                            <p>${formatDate(t.date)} • ${t.category}</p>
                        </div>
                        <div class="transaction-amount ${t.type}">
                            ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                        </div>
                    </div>
                `).join('');
            }
        });
    }
});
