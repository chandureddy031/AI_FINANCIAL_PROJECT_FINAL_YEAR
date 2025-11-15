/* ========================================
   NAVIGATION SYSTEM
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
    
    // Get all navigation items and pages
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const pageTitle = document.getElementById('page-title');
    
    // Page titles mapping
    const pageTitles = {
        'dashboard': 'Dashboard',
        'transactions': 'Transactions',
        'balance-simulator': 'Balance Simulator',
        'anomaly-detection': 'Anomaly Detection',
        'smart-recommendations': 'Smart Recommendations',
        'voice-input': 'Voice Input',
        'receipt-upload': 'Receipt OCR',
        'category-heatmap': 'Category Heatmap'
    };
    
    // Handle navigation clicks
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const targetPage = this.getAttribute('data-page');
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Update active page
            pages.forEach(page => page.classList.remove('active'));
            const activePage = document.getElementById(targetPage);
            if (activePage) {
                activePage.classList.add('active');
            }
            
            // Update page title
            if (pageTitle && pageTitles[targetPage]) {
                pageTitle.textContent = pageTitles[targetPage];
            }
            
            // Trigger page-specific actions
            handlePageSwitch(targetPage);
        });
    });
    
    // Handle page-specific actions
    function handlePageSwitch(pageName) {
        switch(pageName) {
            case 'dashboard':
                updateDashboard();
                break;
            case 'transactions':
                displayAllTransactions();
                break;
            case 'anomaly-detection':
                detectAnomalies();
                break;
            case 'smart-recommendations':
                generateRecommendations();
                break;
            case 'category-heatmap':
                generateHeatmap();
                renderCategoryChart();
                break;
        }
    }
    
    // Modal functionality
    const modal = document.getElementById('modal');
    const closeBtn = document.querySelector('.close');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Notification button
    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            showModal('Notifications', `
                <div class="notification-list">
                    <div class="notification-item">
                        <i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i>
                        <div>
                            <h4>Unusual Spending Detected</h4>
                            <p>You spent ₹8,500 on Shopping today</p>
                        </div>
                    </div>
                    <div class="notification-item">
                        <i class="fas fa-lightbulb" style="color: #f59e0b;"></i>
                        <div>
                            <h4>Smart Tip</h4>
                            <p>You can save ₹2,000 this month by reducing dining expenses</p>
                        </div>
                    </div>
                    <div class="notification-item">
                        <i class="fas fa-check-circle" style="color: #10b981;"></i>
                        <div>
                            <h4>Budget Goal Achieved</h4>
                            <p>You've reached 75% of your savings goal!</p>
                        </div>
                    </div>
                </div>
            `);
        });
    }
    
    // Settings button
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', function() {
            showModal('Settings', `
                <div class="settings-content">
                    <div class="setting-item">
                        <label>Currency</label>
                        <select class="form-control">
                            <option>Indian Rupee (₹)</option>
                            <option>US Dollar ($)</option>
                            <option>Euro (€)</option>
                        </select>
                    </div>
                    <div class="setting-item">
                        <label>Theme</label>
                        <select class="form-control">
                            <option>Light Mode</option>
                            <option>Dark Mode</option>
                            <option>Auto</option>
                        </select>
                    </div>
                    <div class="setting-item">
                        <label>Notifications</label>
                        <label class="switch">
                            <input type="checkbox" checked>
                            <span class="slider-switch"></span>
                        </label>
                    </div>
                </div>
            `);
        });
    }
    
    function showModal(title, content) {
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        
        if (modalTitle) modalTitle.textContent = title;
        if (modalBody) modalBody.innerHTML = content;
        modal.style.display = 'block';
    }
});
