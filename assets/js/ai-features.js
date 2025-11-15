/* ========================================
   AI-LIKE FEATURES
   ======================================== */

// Balance Simulator
document.addEventListener('DOMContentLoaded', function() {
    const balanceSlider = document.getElementById('balanceSlider');
    const simulatedBalance = document.getElementById('simulatedBalance');
    const weeklyCapacity = document.getElementById('weeklyCapacity');
    const monthlyProjection = document.getElementById('monthlyProjection');
    const savingsRate = document.getElementById('savingsRate');
    
    if (balanceSlider) {
        balanceSlider.addEventListener('input', function(e) {
            const balance = Number(e.target.value);
            
            if (simulatedBalance) {
                simulatedBalance.textContent = formatCurrency(balance);
            }
            
            // Calculate projections
            const weekly = balance / 4;
            const monthly = balance * 0.8;
            const savings = ((balance / 50000) * 100).toFixed(0);
            
            if (weeklyCapacity) weeklyCapacity.textContent = formatCurrency(weekly);
            if (monthlyProjection) monthlyProjection.textContent = formatCurrency(monthly);
            if (savingsRate) savingsRate.textContent = Math.min(savings, 100) + '%';
        });
    }
});

// Anomaly Detection
function detectAnomalies() {
    const transactions = getTransactions();
    const anomalyList = document.getElementById('anomalyList');
    
    if (!anomalyList) return;
    
    // Calculate average spending per category
    const categoryAverages = {};
    const categoryCounts = {};
    
    transactions.filter(t => t.type === 'expense').forEach(t => {
        if (!categoryAverages[t.category]) {
            categoryAverages[t.category] = 0;
            categoryCounts[t.category] = 0;
        }
        categoryAverages[t.category] += Number(t.amount);
        categoryCounts[t.category]++;
    });
    
    // Calculate averages
    Object.keys(categoryAverages).forEach(cat => {
        categoryAverages[cat] = categoryAverages[cat] / categoryCounts[cat];
    });
    
    // Find anomalies (transactions > 2x average)
    const threshold = 2;
    const anomalies = transactions.filter(t => {
        if (t.type !== 'expense') return false;
        const avg = categoryAverages[t.category] || 0;
        return Number(t.amount) > avg * threshold;
    });
    
    if (anomalies.length === 0) {
        anomalyList.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <i class="fas fa-check-circle" style="font-size: 4em; color: #10b981; margin-bottom: 15px;"></i>
                <h3 style="color: #10b981;">No Anomalies Detected</h3>
                <p style="color: #6b7280;">Your spending patterns look normal!</p>
            </div>
        `;
        return;
    }
    
    anomalyList.innerHTML = `
        <div style="background: #fee2e2; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
            <h4 style="color: #ef4444; margin-bottom: 5px;">
                <i class="fas fa-exclamation-triangle"></i> ${anomalies.length} Unusual Transaction${anomalies.length > 1 ? 's' : ''} Found
            </h4>
            <p style="color: #991b1b;">These transactions are significantly higher than your usual spending</p>
        </div>
        ${anomalies.map(t => `
            <div class="transaction-item anomaly">
                <div class="transaction-info">
                    <h4>${t.description || t.category}</h4>
                    <p>${formatDate(t.date)} • ${t.category}</p>
                    <span class="anomaly-badge">ANOMALY</span>
                </div>
                <div class="transaction-amount expense">
                    -${formatCurrency(t.amount)}
                </div>
            </div>
        `).join('')}
    `;
}

// Smart Recommendations
function generateRecommendations() {
    const recommendationsList = document.getElementById('recommendationsList');
    if (!recommendationsList) return;
    
    const transactions = getTransactions();
    const totals = calculateTotals();
    const expenses = transactions.filter(t => t.type === 'expense');
    
    const recommendations = [];
    
    // Analyze spending by category
    const categorySpending = {};
    expenses.forEach(t => {
        if (!categorySpending[t.category]) {
            categorySpending[t.category] = 0;
        }
        categorySpending[t.category] += Number(t.amount);
    });
    
    // Generate recommendations
    Object.entries(categorySpending).forEach(([category, amount]) => {
        const percentage = (amount / totals.expenses) * 100;
        
        if (percentage > 30 && category === 'Food') {
            recommendations.push({
                type: 'smart',
                icon: 'utensils',
                title: 'High Food Spending Detected',
                message: `You're spending ${percentage.toFixed(0)}% of your budget on food. Consider meal planning or cooking at home to save ${formatCurrency(amount * 0.2)} per month.`
            });
        }
        
        if (percentage > 25 && category === 'Shopping') {
            recommendations.push({
                type: 'smart',
                icon: 'shopping-bag',
                title: 'Shopping Alert',
                message: `Shopping expenses are ${percentage.toFixed(0)}% of your budget. Try the 30-day rule: wait 30 days before making non-essential purchases.`
            });
        }
        
        if (percentage > 20 && category === 'Entertainment') {
            recommendations.push({
                type: 'smart',
                icon: 'film',
                title: 'Entertainment Optimization',
                message: `Consider subscription optimization. You could save ${formatCurrency(amount * 0.15)} by reviewing unused subscriptions.`
            });
        }
    });
    
    // Add savings recommendation
    const savingsRate = ((totals.balance / totals.income) * 100).toFixed(0);
    if (savingsRate < 20) {
        recommendations.push({
            type: 'smart',
            icon: 'piggy-bank',
            title: 'Boost Your Savings',
            message: `You're saving ${savingsRate}% of your income. Try to increase this to 20% by reducing discretionary spending.`
        });
    } else {
        recommendations.push({
            type: 'smart',
            icon: 'trophy',
            title: 'Excellent Savings!',
            message: `You're saving ${savingsRate}% of your income. You're on track to reach your financial goals!`
        });
    }
    
    // General tips
    recommendations.push({
        type: 'info',
        icon: 'lightbulb',
        title: 'Smart Tip: 50/30/20 Rule',
        message: 'Allocate 50% for needs, 30% for wants, and 20% for savings to maintain a balanced budget.'
    });
    
    recommendationsList.innerHTML = recommendations.map(r => `
        <div class="recommendation ${r.type}">
            <h4><i class="fas fa-${r.icon}"></i> ${r.title}</h4>
            <p>${r.message}</p>
        </div>
    `).join('');
}

// Voice Input (Placeholder)
document.addEventListener('DOMContentLoaded', function() {
    const voiceBtn = document.getElementById('voiceBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceTranscript = document.getElementById('voiceTranscript');
    
    if (voiceBtn) {
        voiceBtn.addEventListener('click', function() {
            voiceBtn.classList.add('active');
            voiceStatus.textContent = 'Listening...';
            voiceTranscript.textContent = 'Processing your voice input...';
            
            // Simulate voice recognition (placeholder)
            setTimeout(() => {
                const sampleTranscripts = [
                    'Add expense of 500 rupees for food',
                    'Add income of 50000 rupees as salary',
                    'Spent 200 on transport',
                    'Add expense 1500 for entertainment'
                ];
                
                const transcript = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];
                voiceTranscript.textContent = transcript;
                voiceStatus.textContent = 'Voice input captured! (Demo Mode)';
                voiceBtn.classList.remove('active');
                
                showNotification('Voice input feature coming soon! This is a demo.', 'info');
            }, 2000);
        });
    }
});

// Receipt Upload (Placeholder)
document.addEventListener('DOMContentLoaded', function() {
    const uploadZone = document.getElementById('uploadZone');
    const receiptInput = document.getElementById('receiptInput');
    const uploadedReceipts = document.getElementById('uploadedReceipts');
    
    if (uploadZone && receiptInput) {
        uploadZone.addEventListener('click', () => receiptInput.click());
        
        receiptInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    uploadedReceipts.innerHTML = `
                        <div style="background: #f0fdf4; border: 2px solid #10b981; border-radius: 10px; padding: 20px; margin-top: 20px;">
                            <h4 style="color: #10b981; margin-bottom: 15px;">
                                <i class="fas fa-check-circle"></i> Receipt Uploaded Successfully!
                            </h4>
                            <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                                <img src="${event.target.result}" style="max-width: 100%; border-radius: 8px;">
                            </div>
                            <div style="background: white; padding: 15px; border-radius: 8px;">
                                <h4 style="margin-bottom: 10px;">Extracted Data (Demo):</h4>
                                <p><strong>Amount:</strong> ₹1,250</p>
                                <p><strong>Merchant:</strong> Sample Store</p>
                                <p><strong>Date:</strong> ${getTodayDate()}</p>
                                <p><strong>Category:</strong> Shopping</p>
                            </div>
                            <button class="btn btn-primary" style="margin-top: 15px;">
                                <i class="fas fa-plus"></i> Add to Transactions
                            </button>
                        </div>
                    `;
                    showNotification('OCR processing complete (Demo Mode)', 'success');
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// Category Heatmap
function generateHeatmap() {
    const heatmapGrid = document.getElementById('heatmapGrid');
    if (!heatmapGrid) return;
    
    const transactions = getTransactions();
    const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare'];
    const categoryData = {};
    
    categories.forEach(cat => {
        const amount = transactions
            .filter(t => t.type === 'expense' && t.category === cat)
            .reduce((sum, t) => sum + Number(t.amount), 0);
        categoryData[cat] = amount;
    });
    
    const maxAmount = Math.max(...Object.values(categoryData));
    
    const icons = {
        'Food': 'utensils',
        'Transport': 'car',
        'Shopping': 'shopping-bag',
        'Bills': 'file-invoice',
        'Entertainment': 'film',
        'Healthcare': 'heartbeat'
    };
    
    heatmapGrid.innerHTML = categories.map(cat => {
        const amount = categoryData[cat] || 0;
        const intensity = maxAmount > 0 ? (amount / maxAmount) : 0;
        
        let heatClass = 'heat-low';
        if (intensity > 0.6) heatClass = 'heat-high';
        else if (intensity > 0.3) heatClass = 'heat-medium';
        
        return `
            <div class="heatmap-cell ${heatClass}">
                <i class="fas fa-${icons[cat]}"></i>
                <h4>${cat}</h4>
                <p>${formatCurrency(amount)}</p>
            </div>
        `;
    }).join('');
}
