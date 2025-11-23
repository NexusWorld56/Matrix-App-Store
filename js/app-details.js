// ============================================
// APP-DETAILS.JS - App detail page functionality
// ============================================

import { appManager } from './appManager.js';
import { utils } from './main.js';

let currentApp = null;

document.addEventListener('DOMContentLoaded', () => {
    initAppDetailsPage();
});

function initAppDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get('id');
    
    if (!appId) {
        showNotFound();
        return;
    }
    
    loadAppDetails(appId);
}

function loadAppDetails(appId) {
    // Simulate loading
    setTimeout(() => {
        currentApp = appManager.getAppById(appId);
        
        if (!currentApp) {
            showNotFound();
            return;
        }
        
        displayAppDetails(currentApp);
        loadSimilarApps(currentApp);
    }, 500);
}

function displayAppDetails(app) {
    // Hide loading, show content
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('appContent').style.display = 'block';
    
    // Update page title
    document.title = `${app.name} - FreeAppHub`;
    
    // App Header
    document.getElementById('appLogo').src = app.logo;
    document.getElementById('appLogo').alt = app.name;
    document.getElementById('appName').textContent = app.name;
    
    const developerLink = document.getElementById('developerLink');
    developerLink.textContent = app.developer;
    developerLink.href = `developer.html?id=${app.developerId}`;
    
    if (app.verified) {
        document.getElementById('verifiedBadge').style.display = 'inline';
    }
    
    // Meta info
    document.getElementById('appCategory').textContent = app.category;
    document.getElementById('appPlatform').innerHTML = `${utils.getPlatformIcon(app.platform)} ${app.platform}`;
    document.getElementById('appVersion').textContent = `v${app.version}`;
    
    // Rating
    document.getElementById('ratingNumber').textContent = app.rating;
    document.getElementById('ratingStars').textContent = utils.generateStars(parseFloat(app.rating));
    
    // Generate fake rating count based on downloads
    const ratingCount = Math.floor(app.downloads * 0.3);
    document.getElementById('ratingCount').textContent = `${utils.formatNumber(ratingCount)} ratings`;
    
    // Stats
    document.getElementById('downloads').textContent = utils.formatNumber(app.downloads);
    document.getElementById('size').textContent = app.size;
    document.getElementById('releaseDate').textContent = utils.formatDate(app.releaseDate);
    document.getElementById('version').textContent = app.version;
    
    // Description
    document.getElementById('appDescription').textContent = app.description + 
        ` This ${app.category} application for ${app.platform} has been carefully crafted to provide the best user experience. 
        With regular updates and active support, ${app.name} continues to improve and add new features based on user feedback.`;
    
    // Download button
    document.getElementById('downloadBtn').addEventListener('click', () => {
        handleDownload(app);
    });
    
    // Generate fake screenshots (optional)
    generateFakeScreenshots(app);
}

function generateFakeScreenshots(app) {
    const screenshotsSection = document.getElementById('screenshotsSection');
    const screenshotsGallery = document.getElementById('screenshotsGallery');
    
    // Generate 3-5 fake screenshots
    const numScreenshots = Math.floor(Math.random() * 3) + 3;
    const screenshots = [];
    
    for (let i = 1; i <= numScreenshots; i++) {
        screenshots.push({
            url: `https://via.placeholder.com/600x400/6366f1/ffffff?text=${app.name}+Screenshot+${i}`,
            alt: `${app.name} Screenshot ${i}`
        });
    }
    
    if (screenshots.length > 0) {
        screenshotsSection.style.display = 'block';
        screenshotsGallery.innerHTML = screenshots.map(screenshot => `
            <img src="${screenshot.url}" alt="${screenshot.alt}" class="screenshot" 
                 onclick="openImageModal('${screenshot.url}', '${screenshot.alt}')">
        `).join('');
    }
}

function openImageModal(imageUrl, alt) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal" style="max-width: 90vw; max-height: 90vh;">
            <div class="modal-header">
                <h3>${alt}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div style="overflow: auto;">
                <img src="${imageUrl}" alt="${alt}" style="width: 100%; height: auto; border-radius: var(--radius-md);">
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.querySelector('.modal-close').onclick = () => modal.remove();
    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
}

// Make it globally available
window.openImageModal = openImageModal;

function loadSimilarApps(app) {
    const similarAppsContainer = document.getElementById('similarApps');
    
    // Get apps from same category, excluding current app
    let similarApps = appManager.getAppsByCategory(app.category)
        .filter(a => a.id !== app.id)
        .slice(0, 3);
    
    // If not enough, add from same platform
    if (similarApps.length < 3) {
        const platformApps = appManager.getAppsByPlatform(app.platform)
            .filter(a => a.id !== app.id && !similarApps.find(sa => sa.id === a.id))
            .slice(0, 3 - similarApps.length);
        similarApps = [...similarApps, ...platformApps];
    }
    
    if (similarApps.length > 0) {
        similarAppsContainer.innerHTML = similarApps
            .map(app => appManager.generateAppCard(app))
            .join('');
    } else {
        similarAppsContainer.innerHTML = '<p>No similar apps found.</p>';
    }
}

function handleDownload(app) {
    // Increment download count
    app.downloads++;
    document.getElementById('downloads').textContent = utils.formatNumber(app.downloads);
    
    // Show download notification
    utils.showToast(`Downloading ${app.name}...`, 'success');
    
    // Simulate download
    const downloadBtn = document.getElementById('downloadBtn');
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '⏳ Downloading...';
    downloadBtn.disabled = true;
    
    setTimeout(() => {
        downloadBtn.innerHTML = '✅ Download Complete';
        
        setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
        }, 2000);
    }, 2000);
}

function showNotFound() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('notFoundState').style.display = 'block';
}

export { loadAppDetails, handleDownload };