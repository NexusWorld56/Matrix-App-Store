// ============================================
// HOME.JS - Home page specific functionality
// ============================================

import { appManager } from './appManager.js';
import { utils } from './main.js';

document.addEventListener('DOMContentLoaded', () => {
    initHomePage();
});

function initHomePage() {
    loadStats();
    loadFeaturedApps();
    loadLeaderboards();
    setupLeaderboardTabs();
}

// Load statistics
function loadStats() {
    const totalApps = appManager.getAllApps().length;
    const totalDevelopers = appManager.developers.length;
    const totalDownloads = appManager.getAllApps()
        .reduce((sum, app) => sum + app.downloads, 0);
    
    document.getElementById('totalApps')?.setAttribute('data-count', totalApps);
    document.getElementById('totalDevelopers')?.setAttribute('data-count', totalDevelopers);
    document.getElementById('totalDownloads')?.setAttribute('data-count', utils.formatNumber(totalDownloads));
    
    // Animate numbers
    animateNumbers();
}

// Animate statistics numbers
function animateNumbers() {
    const stats = document.querySelectorAll('.stat h3');
    
    stats.forEach(stat => {
        const target = parseInt(stat.dataset.count || stat.textContent.replace(/[^0-9]/g, ''));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const updateNumber = () => {
            current += increment;
            if (current < target) {
                stat.textContent = stat.dataset.count ? 
                    Math.floor(current).toString() : 
                    utils.formatNumber(Math.floor(current));
                requestAnimationFrame(updateNumber);
            } else {
                stat.textContent = stat.dataset.count || utils.formatNumber(target);
            }
        };
        
        updateNumber();
    });
}

// Load featured apps
function loadFeaturedApps() {
    const featuredAppsContainer = document.getElementById('featuredApps');
    if (!featuredAppsContainer) return;
    
    const featuredApps = appManager.getFeaturedApps(6);
    
    if (featuredApps.length === 0) {
        // If no featured apps, show most popular
        const popularApps = appManager.getMostPopularApps(6);
        featuredAppsContainer.innerHTML = popularApps
            .map(app => appManager.generateAppCard(app))
            .join('');
    } else {
        featuredAppsContainer.innerHTML = featuredApps
            .map(app => appManager.generateAppCard(app))
            .join('');
    }
}

// Load leaderboards
function loadLeaderboards(type = 'popular') {
    const leaderboardContent = document.getElementById('leaderboardContent');
    if (!leaderboardContent) return;
    
    let apps = [];
    
    switch(type) {
        case 'popular':
            apps = appManager.getMostPopularApps(10);
            break;
        case 'trending':
            apps = appManager.getTrendingApps(10);
            break;
        case 'new':
            apps = appManager.getNewReleases(10);
            break;
        case 'underdog':
            apps = appManager.getHiddenGems(10);
            break;
    }
    
    leaderboardContent.innerHTML = `
        <div class="leaderboard-list">
            ${apps.map((app, index) => 
                appManager.generateLeaderboardItem(app, index + 1)
            ).join('')}
        </div>
    `;
}

// Setup leaderboard tabs
function setupLeaderboardTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all tabs
            tabButtons.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked tab
            btn.classList.add('active');
            
            // Load corresponding leaderboard
            const tabType = btn.dataset.tab;
            loadLeaderboards(tabType);
        });
    });
}

// Export functions for use in other modules if needed
export { loadFeaturedApps, loadLeaderboards };