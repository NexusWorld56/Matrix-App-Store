// ============================================
// LEADERBOARD.JS - Leaderboard page functionality
// ============================================

import { appManager } from './appManager.js';
import { utils } from './main.js';

document.addEventListener('DOMContentLoaded', () => {
    initLeaderboardPage();
});

function initLeaderboardPage() {
    setupTabs();
    loadLeaderboard('popular');
    loadStats();
    loadCategoryLeaders();
}

function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            tabButtons.forEach(b => b.classList.remove('active'));
            
            // Add active to clicked
            btn.classList.add('active');
            
            // Load corresponding leaderboard
            const tabType = btn.dataset.tab;
            loadLeaderboard(tabType);
        });
    });
}

function loadLeaderboard(type) {
    const leaderboardContent = document.getElementById('leaderboardContent');
    
    // Show loading
    leaderboardContent.innerHTML = '<div class="spinner"></div>';
    
    setTimeout(() => {
        let content = '';
        
        switch(type) {
            case 'popular':
                content = generateAppsLeaderboard(
                    appManager.getMostPopularApps(50),
                    'Most Popular Apps',
                    'Based on total downloads'
                );
                break;
            case 'trending':
                content = generateAppsLeaderboard(
                    appManager.getTrendingApps(50),
                    'Trending Apps',
                    'Rising stars based on recent activity'
                );
                break;
            case 'new':
                content = generateAppsLeaderboard(
                    appManager.getNewReleases(50),
                    'New Releases',
                    'Recently added to the marketplace'
                );
                break;
            case 'underdog':
                content = generateAppsLeaderboard(
                    appManager.getHiddenGems(50),
                    'Hidden Gems',
                    'Great apps waiting to be discovered'
                );
                break;
            case 'developers':
                content = generateDevelopersLeaderboard(
                    appManager.getTopDevelopers(50)
                );
                break;
        }
        
        leaderboardContent.innerHTML = content;
    }, 300);
}

function generateAppsLeaderboard(apps, title, subtitle) {
    return `
        <div class="leaderboard-header">
            <h2>${title}</h2>
            <p>${subtitle}</p>
        </div>
        <div class="leaderboard-list">
            ${apps.map((app, index) => 
                appManager.generateLeaderboardItem(app, index + 1)
            ).join('')}
        </div>
    `;
}

function generateDevelopersLeaderboard(developers) {
    return `
        <div class="leaderboard-header">
            <h2>👨‍💻 Top Developers</h2>
            <p>Leading creators in the marketplace</p>
        </div>
        <div class="leaderboard-list">
            ${developers.map((dev, index) => `
                <div class="leaderboard-item" onclick="window.location.href='developer.html?id=${dev.id}'">
                    <div class="rank ${index < 3 ? `top-${index + 1}` : ''}">${index + 1}</div>
                    <img src="${dev.avatar}" alt="${dev.name}" class="app-logo" style="border-radius: 50%;">
                    <div class="leaderboard-info">
                        <h3 class="app-name">${dev.name} ${dev.verified ? '✓' : ''}</h3>
                        <p class="app-developer">${dev.totalApps} apps published</p>
                    </div>
                    <div class="leaderboard-stats">
                        <span>⬇ ${utils.formatNumber(dev.totalDownloads)}</span>
                        <span>📱 ${dev.totalApps} apps</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function loadStats() {
    const allApps = appManager.getAllApps();
    const totalApps = allApps.length;
    const totalDownloads = allApps.reduce((sum, app) => sum + app.downloads, 0);
    const totalDevelopers = appManager.developers.length;
    const avgRating = (allApps.reduce((sum, app) => sum + parseFloat(app.rating), 0) / totalApps).toFixed(1);
    
    // Animate the numbers
    animateNumber('totalApps', totalApps);
    animateNumber('totalDownloads', totalDownloads, true);
    animateNumber('totalDevelopers', totalDevelopers);
    animateStaticValue('avgRating', avgRating + ' ⭐');
}

function animateNumber(elementId, target, formatLarge = false) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;
    
    const update = () => {
        current += increment;
        if (current < target) {
            element.textContent = formatLarge ? 
                utils.formatNumber(Math.floor(current)) : 
                Math.floor(current).toLocaleString();
            requestAnimationFrame(update);
        } else {
            element.textContent = formatLarge ? 
                utils.formatNumber(target) : 
                target.toLocaleString();
        }
    };
    
    update();
}

function animateStaticValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    setTimeout(() => {
        element.textContent = value;
    }, 1000);
}

function loadCategoryLeaders() {
    const categoryLeaders = document.getElementById('categoryLeaders');
    const categories = ['games', 'productivity', 'tools', 'social', 'media', 'education'];
    
    const content = categories.map(category => {
        const apps = appManager.getAppsByCategory(category, 1);
        if (apps.length === 0) return '';
        
        const topApp = apps[0];
        return `
            <div class="category-leader-card" onclick="window.location.href='app-details.html?id=${topApp.id}'">
                <h3>
                    ${utils.getCategoryIcon(category)}
                    ${category.charAt(0).toUpperCase() + category.slice(1)}
                </h3>
                <div style="display: flex; gap: var(--spacing-md); align-items: center;">
                    <img src="${topApp.logo}" alt="${topApp.name}" class="app-logo" style="width: 48px; height: 48px;">
                    <div style="flex: 1;">
                        <h4 style="margin: 0; font-size: 1rem;">${topApp.name}</h4>
                        <p style="margin: 0; font-size: 0.875rem; color: var(--text-secondary);">
                            ${topApp.developer}
                        </p>
                    </div>
                </div>
                <div style="display: flex; gap: var(--spacing-md); margin-top: var(--spacing-md); font-size: 0.875rem; color: var(--text-secondary);">
                    <span>⭐ ${topApp.rating}</span>
                    <span>⬇ ${utils.formatNumber(topApp.downloads)}</span>
                </div>
            </div>
        `;
    }).join('');
    
    categoryLeaders.innerHTML = content;
}

// Add custom styles for leaderboard
const style = document.createElement('style');
style.textContent = `
    .leaderboard-header {
        text-align: center;
        margin-bottom: var(--spacing-xl);
        padding-bottom: var(--spacing-lg);
        border-bottom: 2px solid var(--border-color);
    }

    .leaderboard-header h2 {
        margin-bottom: var(--spacing-sm);
    }

    .leaderboard-header p {
        color: var(--text-secondary);
        margin: 0;
    }
`;
document.head.appendChild(style);

export { loadLeaderboard, loadStats };