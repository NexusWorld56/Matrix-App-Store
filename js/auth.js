// ============================================
// AUTH.JS - Authentication management
// ============================================

import { utils } from './main.js';

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.authProviders = ['google', 'facebook', 'github'];
    }
    
    // Check if user is authenticated
    checkAuth() {
        // In production, this would check actual authentication
        const userData = this.getStoredUser();
        if (userData) {
            this.currentUser = userData;
            this.updateUIForAuthenticatedUser();
        }
    }
    
    // Get stored user data
    getStoredUser() {
        try {
            const userData = sessionStorage.getItem('user');
            return userData ? JSON.parse(userData) : null;
        } catch {
            return null;
        }
    }
    
    // Store user data
    storeUser(userData) {
        sessionStorage.setItem('user', JSON.stringify(userData));
        this.currentUser = userData;
    }
    
    // Show login modal
    showLoginModal() {
        const modal = this.createAuthModal('login');
        document.body.appendChild(modal);
    }
    
    // Show signup modal
    showSignupModal() {
        const modal = this.createAuthModal('signup');
        document.body.appendChild(modal);
    }
    
    // Create authentication modal
    createAuthModal(type) {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h2>${type === 'login' ? 'Login' : 'Sign Up'}</h2>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="social-auth">
                        <button class="btn-social google" data-provider="google">
                            <span>🔍</span> Continue with Google
                        </button>
                        <button class="btn-social facebook" data-provider="facebook">
                            <span>📘</span> Continue with Facebook
                        </button>
                        <button class="btn-social github" data-provider="github">
                            <span>🐙</span> Continue with GitHub
                        </button>
                    </div>
                    <div class="divider">
                        <span>or</span>
                    </div>
                    <form id="authForm">
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-input" name="email" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Password</label>
                            <input type="password" class="form-input" name="password" required>
                        </div>
                        ${type === 'signup' ? `
                        <div class="form-group">
                            <label class="form-label">Confirm Password</label>
                            <input type="password" class="form-input" name="confirmPassword" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Display Name</label>
                            <input type="text" class="form-input" name="displayName" required>
                        </div>
                        ` : ''}
                        <button type="submit" class="btn-primary" style="width: 100%;">
                            ${type === 'login' ? 'Login' : 'Create Account'}
                        </button>
                    </form>
                    <p class="text-center mt-md">
                        ${type === 'login' ? 
                            'Don\'t have an account? <a href="#" id="switchToSignup">Sign up</a>' :
                            'Already have an account? <a href="#" id="switchToLogin">Login</a>'
                        }
                    </p>
                </div>
            </div>
        `;
        
        // Add styles for social buttons
        const style = document.createElement('style');
        style.textContent = `
            .social-auth { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem; }
            .btn-social { 
                width: 100%; 
                padding: 0.75rem; 
                border: 1px solid var(--border-color); 
                background: white; 
                border-radius: var(--radius-md); 
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
                transition: all 0.2s;
                font-weight: 600;
            }
            .btn-social:hover { border-color: var(--primary-color); box-shadow: var(--shadow-md); }
            .divider { 
                position: relative; 
                text-align: center; 
                margin: 1.5rem 0;
            }
            .divider::before,
            .divider::after {
                content: '';
                position: absolute;
                top: 50%;
                width: 45%;
                height: 1px;
                background: var(--border-color);
            }
            .divider::before { left: 0; }
            .divider::after { right: 0; }
            .divider span {
                background: white;
                padding: 0 1rem;
                color: var(--text-secondary);
            }
        `;
        document.head.appendChild(style);
        
        // Event listeners
        overlay.querySelector('.modal-close').onclick = () => overlay.remove();
        overlay.onclick = (e) => {
            if (e.target === overlay) overlay.remove();
        };
        
        // Social auth buttons
        overlay.querySelectorAll('.btn-social').forEach(btn => {
            btn.onclick = () => {
                const provider = btn.dataset.provider;
                this.authenticateWithProvider(provider, overlay);
            };
        });
        
        // Form submission
        overlay.querySelector('#authForm').onsubmit = (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            if (type === 'login') {
                this.handleLogin(formData, overlay);
            } else {
                this.handleSignup(formData, overlay);
            }
        };
        
        // Switch between login/signup
        const switchLink = overlay.querySelector(type === 'login' ? '#switchToSignup' : '#switchToLogin');
        if (switchLink) {
            switchLink.onclick = (e) => {
                e.preventDefault();
                overlay.remove();
                type === 'login' ? this.showSignupModal() : this.showLoginModal();
            };
        }
        
        return overlay;
    }
    
    // Handle social authentication
    authenticateWithProvider(provider, modal) {
        // Simulate OAuth flow
        utils.showToast(`Authenticating with ${provider}...`, 'info');
        
        setTimeout(() => {
            const userData = {
                id: Date.now(),
                name: `User from ${provider}`,
                email: `user@${provider}.com`,
                avatar: `https://ui-avatars.com/api/?name=${provider}&background=random`,
                provider: provider,
                verified: true
            };
            
            this.storeUser(userData);
            this.updateUIForAuthenticatedUser();
            modal.remove();
            utils.showToast('Successfully logged in!', 'success');
        }, 1000);
    }
    
    // Handle email/password login
    handleLogin(formData, modal) {
        const email = formData.get('email');
        const password = formData.get('password');
        
        if (!utils.isValidEmail(email)) {
            utils.showToast('Please enter a valid email', 'error');
            return;
        }
        
        // Simulate login
        const userData = {
            id: Date.now(),
            name: email.split('@')[0],
            email: email,
            avatar: `https://ui-avatars.com/api/?name=${email}&background=random`,
            provider: 'email',
            verified: true
        };
        
        this.storeUser(userData);
        this.updateUIForAuthenticatedUser();
        modal.remove();
        utils.showToast('Successfully logged in!', 'success');
    }
    
    // Handle signup
    handleSignup(formData, modal) {
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const displayName = formData.get('displayName');
        
        if (!utils.isValidEmail(email)) {
            utils.showToast('Please enter a valid email', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            utils.showToast('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            utils.showToast('Password must be at least 6 characters', 'error');
            return;
        }
        
        // Simulate signup
        const userData = {
            id: Date.now(),
            name: displayName,
            email: email,
            avatar: `https://ui-avatars.com/api/?name=${displayName}&background=random`,
            provider: 'email',
            verified: false
        };
        
        this.storeUser(userData);
        this.updateUIForAuthenticatedUser();
        modal.remove();
        utils.showToast('Account created successfully!', 'success');
    }
    
    // Update UI for authenticated user
    updateUIForAuthenticatedUser() {
        const navAuth = document.querySelector('.nav-auth');
        if (navAuth && this.currentUser) {
            navAuth.innerHTML = `
                <div class="user-menu">
                    <img src="${this.currentUser.avatar}" alt="${this.currentUser.name}" class="user-avatar">
                    <span>${this.currentUser.name}</span>
                    <button class="btn-secondary" id="logoutBtn">Logout</button>
                </div>
            `;
            
            // Add styles
            const style = document.createElement('style');
            style.textContent = `
                .user-menu { 
                    display: flex; 
                    align-items: center; 
                    gap: 0.75rem; 
                }
                .user-avatar { 
                    width: 36px; 
                    height: 36px; 
                    border-radius: 50%; 
                }
            `;
            document.head.appendChild(style);
            
            document.getElementById('logoutBtn').onclick = () => this.logout();
        }
    }
    
    // Logout
    logout() {
        sessionStorage.removeItem('user');
        this.currentUser = null;
        utils.showToast('Logged out successfully', 'success');
        window.location.reload();
    }
    
    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }
    
    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }
}

// Export singleton instance
export const authManager = new AuthManager();