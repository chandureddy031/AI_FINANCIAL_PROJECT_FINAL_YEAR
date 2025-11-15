/* ========================================
   AUTHENTICATION SYSTEM
   ======================================== */

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    
    // Apply saved theme
    applySavedTheme();
    
    if (currentUser) {
        showApp();
        loadUserProfile(currentUser);
    } else {
        showAuthScreen();
    }
    
    // Auth form handlers
    setupAuthHandlers();
    setupProfileHandlers();
});

// Setup authentication handlers
function setupAuthHandlers() {
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');
    const loginForm = document.getElementById('loginFormSubmit');
    const signupForm = document.getElementById('signupFormSubmit');
    
    // Toggle between login and signup
    if (showSignupBtn) {
        showSignupBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('loginForm').classList.remove('active');
            document.getElementById('signupForm').classList.add('active');
        });
    }
    
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('signupForm').classList.remove('active');
            document.getElementById('loginForm').classList.add('active');
        });
    }
    
    // Handle signup
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('signupName').value.trim();
            const username = document.getElementById('signupUsername').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value;
            
            // Validation
            if (name.length < 2) {
                showNotification('Name must be at least 2 characters long!', 'error');
                return;
            }
            
            if (username.length < 3) {
                showNotification('Username must be at least 3 characters long!', 'error');
                return;
            }
            
            if (password.length < 6) {
                showNotification('Password must be at least 6 characters long!', 'error');
                return;
            }
            
            // Check if username already exists
            const users = getUsers();
            if (users[username]) {
                showNotification('Username "' + username + '" is already taken! Please choose a different username.', 'error');
                return;
            }
            
            // Check if email already exists
            const emailExists = Object.values(users).some(u => u.email === email);
            if (emailExists) {
                showNotification('Email address is already registered!', 'error');
                return;
            }
            
            // Create new user
            users[username] = {
                name: name,
                username: username,
                email: email,
                password: password, // In production, hash this!
                createdAt: new Date().toISOString()
            };
            
            saveUsers(users);
            showNotification('Account created successfully! Please login.', 'success');
            
            // Switch to login and fill username
            document.getElementById('signupForm').classList.remove('active');
            document.getElementById('loginForm').classList.add('active');
            document.getElementById('loginUsername').value = username;
            signupForm.reset();
        });
    }
    
    // Handle login
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;
            
            // Check if fields are empty
            if (!username || !password) {
                showNotification('Please enter both username and password!', 'error');
                return;
            }
            
            const users = getUsers();
            const user = users[username];
            
            // Check if username exists
            if (!user) {
                showNotification('Username "' + username + '" does not exist! Please check your username or sign up.', 'error');
                document.getElementById('loginUsername').style.borderColor = '#ef4444';
                setTimeout(() => {
                    document.getElementById('loginUsername').style.borderColor = '';
                }, 2000);
                return;
            }
            
            // Check if password is correct
            if (user.password !== password) {
                showNotification('Incorrect password! Please try again.', 'error');
                document.getElementById('loginPassword').style.borderColor = '#ef4444';
                document.getElementById('loginPassword').value = '';
                setTimeout(() => {
                    document.getElementById('loginPassword').style.borderColor = '';
                }, 2000);
                return;
            }
            
            // Set current user
            setCurrentUser(username);
            showNotification('Welcome back, ' + user.name + '!', 'success');
            
            // Show app
            showApp();
            loadUserProfile(user);
            loginForm.reset();
        });
    }
}

// Setup profile handlers
function setupProfileHandlers() {
    const userProfile = document.getElementById('userProfile');
    const profileDropdown = document.getElementById('profileDropdown');
    const logoutBtn = document.getElementById('logoutBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    
    // Toggle profile dropdown
    if (userProfile && profileDropdown) {
        userProfile.addEventListener('click', function(e) {
            e.stopPropagation();
            profileDropdown.classList.toggle('active');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            profileDropdown.classList.remove('active');
        });
    }
    
    // Handle logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }
    
    // Handle settings
    if (settingsBtn) {
        settingsBtn.addEventListener('click', function() {
            showSettingsModal();
        });
    }
}

// Show settings modal
function showSettingsModal() {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    modalTitle.textContent = 'Settings';
    modalBody.innerHTML = `
        <div class="settings-content">
            <div class="setting-item">
                <label><i class="fas fa-palette"></i> Theme</label>
                <select id="themeSelect" class="form-control">
                    <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>Light Mode</option>
                    <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>Dark Mode</option>
                </select>
            </div>
            
            <div class="setting-item">
                <label><i class="fas fa-rupee-sign"></i> Currency</label>
                <select class="form-control">
                    <option selected>Indian Rupee (₹)</option>
                    <option>US Dollar ($)</option>
                    <option>Euro (€)</option>
                </select>
            </div>
            
            <div class="setting-item">
                <label><i class="fas fa-bell"></i> Notifications</label>
                <label class="switch">
                    <input type="checkbox" id="notificationToggle" checked>
                    <span class="slider-toggle"></span>
                </label>
            </div>
            
            <button class="btn btn-primary" id="saveSettings" style="margin-top: 20px;">
                <i class="fas fa-save"></i> Save Settings
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Handle theme change
    const themeSelect = document.getElementById('themeSelect');
    themeSelect.addEventListener('change', function(e) {
        applyTheme(e.target.value);
    });
    
    // Handle save settings
    setTimeout(() => {
        const saveBtn = document.getElementById('saveSettings');
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                const theme = document.getElementById('themeSelect').value;
                localStorage.setItem('theme', theme);
                applyTheme(theme);
                showNotification('Settings saved successfully!', 'success');
                modal.style.display = 'none';
            });
        }
    }, 100);
}

// Apply theme
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
    }
}

// Apply saved theme on load
function applySavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    }
}

// Get all users
function getUsers() {
    return getLocalData('users') || {};
}

// Save users
function saveUsers(users) {
    saveLocalData('users', users);
}

// Get current user
function getCurrentUser() {
    const username = localStorage.getItem('currentUser');
    if (!username) return null;
    
    const users = getUsers();
    return users[username] || null;
}

// Set current user
function setCurrentUser(username) {
    localStorage.setItem('currentUser', username);
}

// Logout
function logout() {
    const user = getCurrentUser();
    localStorage.removeItem('currentUser');
    showNotification('Goodbye, ' + (user ? user.name : 'User') + '!', 'success');
    
    // Reload after 1 second
    setTimeout(() => {
        location.reload();
    }, 1000);
}

// Show app
function showApp() {
    document.getElementById('authScreen').style.display = 'none';
    document.getElementById('appContainer').style.display = 'flex';
}

// Show auth screen
function showAuthScreen() {
    document.getElementById('authScreen').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
}

// Load user profile
function loadUserProfile(user) {
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    
    if (profileName) profileName.textContent = user.name;
    if (profileEmail) profileEmail.textContent = user.email;
}
