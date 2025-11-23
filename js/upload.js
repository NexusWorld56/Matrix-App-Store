// ============================================
// UPLOAD.JS - App upload functionality
// ============================================

import { appManager } from './appManager.js';
import { authManager } from './auth.js';
import { utils } from './main.js';

document.addEventListener('DOMContentLoaded', () => {
    initUploadPage();
});

function initUploadPage() {
    // Check if user is logged in
    if (!authManager.isAuthenticated()) {
        showAuthRequired();
        return;
    }
    
    setupFileUploads();
    setupFormSubmission();
}

function showAuthRequired() {
    const formContainer = document.querySelector('.upload-form-container');
    formContainer.innerHTML = `
        <div style="text-align: center; padding: var(--spacing-2xl); background: var(--bg-secondary); border-radius: var(--radius-lg);">
            <span style="font-size: 4rem;">🔒</span>
            <h2>Login Required</h2>
            <p style="margin: var(--spacing-lg) 0;">You need to be logged in to upload apps.</p>
            <button class="btn-primary btn-large" onclick="document.getElementById('loginBtn').click()">
                Login Now
            </button>
        </div>
    `;
}

function setupFileUploads() {
    // App Logo Upload
    const logoUpload = document.getElementById('logoUpload');
    const logoInput = document.getElementById('appLogo');
    const logoPreview = document.getElementById('logoPreview');
    
    logoUpload.addEventListener('click', () => logoInput.click());
    
    logoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                logoPreview.src = e.target.result;
                logoUpload.querySelector('.upload-content').style.display = 'none';
                logoUpload.querySelector('.preview-container').style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
    
    // App File Upload
    const appFileUpload = document.getElementById('appFileUpload');
    const appFileInput = document.getElementById('appFile');
    
    appFileUpload.addEventListener('click', () => appFileInput.click());
    
    appFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const fileName = document.getElementById('fileName');
            const fileSize = document.getElementById('fileSize');
            const fileInfo = appFileUpload.querySelector('.file-info');
            
            fileName.textContent = file.name;
            fileSize.textContent = formatFileSize(file.size);
            
            appFileUpload.querySelector('.upload-content').style.display = 'none';
            fileInfo.style.display = 'flex';
            fileInfo.style.justifyContent = 'space-between';
            fileInfo.style.padding = '1rem';
        }
    });
    
    // Screenshots Upload
    const screenshotsUpload = document.getElementById('screenshotsUpload');
    const screenshotsInput = document.getElementById('screenshots');
    const screenshotPreviews = document.getElementById('screenshotPreviews');
    
    screenshotsUpload.addEventListener('click', () => screenshotsInput.click());
    
    screenshotsInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files).slice(0, 5);
        screenshotPreviews.innerHTML = '';
        
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.style.cssText = 'width: 150px; height: 100px; object-fit: cover; border-radius: 0.5rem; border: 2px solid var(--border-color);';
                screenshotPreviews.appendChild(img);
            };
            reader.readAsDataURL(file);
        });
        
        screenshotPreviews.style.cssText = 'display: flex; gap: 1rem; margin-top: 1rem; flex-wrap: wrap;';
    });
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function setupFormSubmission() {
    const form = document.getElementById('uploadForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(form);
        const appData = {
            name: formData.get('appName'),
            description: formData.get('description'),
            category: formData.get('category'),
            platform: formData.get('platform'),
            version: formData.get('version'),
            size: formData.get('size') + 'MB',
            website: formData.get('website'),
            developer: authManager.getCurrentUser().name,
            developerId: authManager.getCurrentUser().id,
            logo: URL.createObjectURL(document.getElementById('appLogo').files[0])
        };
        
        // Validate
        if (!validateAppData(appData)) {
            return;
        }
        
        // Show loading
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<div class="spinner" style="width: 24px; height: 24px; border-width: 2px; margin: 0;"></div> Uploading...';
        submitBtn.disabled = true;
        
        // Simulate upload
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Add app
        const newApp = appManager.addApp(appData);
        
        // Show success
        utils.showToast('App submitted successfully! It will be reviewed within 24-48 hours.', 'success');
        
        // Redirect after delay
        setTimeout(() => {
            window.location.href = `app-details.html?id=${newApp.id}`;
        }, 1500);
    });
}

function validateAppData(data) {
    if (!data.name || data.name.length < 3) {
        utils.showToast('App name must be at least 3 characters long', 'error');
        return false;
    }
    
    if (!data.description || data.description.length < 20) {
        utils.showToast('Description must be at least 20 characters long', 'error');
        return false;
    }
    
    if (!data.category) {
        utils.showToast('Please select a category', 'error');
        return false;
    }
    
    if (!data.platform) {
        utils.showToast('Please select a platform', 'error');
        return false;
    }
    
    if (!data.version) {
        utils.showToast('Please enter a version number', 'error');
        return false;
    }
    
    const logoFile = document.getElementById('appLogo').files[0];
    if (!logoFile) {
        utils.showToast('Please upload an app logo', 'error');
        return false;
    }
    
    const appFile = document.getElementById('appFile').files[0];
    if (!appFile) {
        utils.showToast('Please upload your app file', 'error');
        return false;
    }
    
    return true;
}