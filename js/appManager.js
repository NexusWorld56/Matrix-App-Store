// ============================================
// APPMANAGER.JS - App data management
// ============================================

import { utils } from './main.js';

class AppManager {
    constructor() {
        this.apps = [];
        this.developers = [];
        this.init();
    }
    
    // Initialize with sample data
    init() {
        this.apps = this.generateSampleApps();
        this.developers = this.generateSampleDevelopers();
    }
    
    // Generate sample apps data
    generateSampleApps() {
        const categories = ['games', 'productivity', 'tools', 'social', 'media', 'education'];
        const platforms = ['android', 'windows', 'mac', 'linux'];
        const apps = [];
        
        for (let i = 1; i <= 50; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const platform = platforms[Math.floor(Math.random() * platforms.length)];
            
            apps.push({
                id: i,
                name: `${category.charAt(0).toUpperCase() + category.slice(1)} App ${i}`,
                developer: `Developer ${Math.floor(Math.random() * 20) + 1}`,
                developerId: Math.floor(Math.random() * 20) + 1,
                description: `An amazing ${category} application that helps you do incredible things. Built with passion and attention to detail.`,
                logo: `https://ui-avatars.com/api/?name=App${i}&background=random&size=128`,
                rating: (Math.random() * 2 + 3).toFixed(1),
                downloads: Math.floor(Math.random() * 100000),
                category: category,
                platform: platform,
                version: `${Math.floor(Math.random() * 3) + 1}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 10)}`,
                size: `${Math.floor(Math.random() * 50) + 5}MB`,
                releaseDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
                featured: Math.random() > 0.8,
                verified: Math.random() > 0.3
            });
        }
        
        return apps.sort((a, b) => b.downloads - a.downloads);
    }
    
    // Generate sample developers
    generateSampleDevelopers() {
        const developers = [];
        
        for (let i = 1; i <= 20; i++) {
            developers.push({
                id: i,
                name: `Developer ${i}`,
                avatar: `https://ui-avatars.com/api/?name=Dev${i}&background=random&size=128`,
                bio: `Passionate developer creating amazing apps since 2020.`,
                totalApps: Math.floor(Math.random() * 10) + 1,
                totalDownloads: Math.floor(Math.random() * 500000),
                verified: Math.random() > 0.5
            });
        }
        
        return developers;
    }
    
    // Get all apps
    getAllApps() {
        return this.apps;
    }
    
    // Get app by ID
    getAppById(id) {
        return this.apps.find(app => app.id === parseInt(id));
    }
    
    // Get featured apps
    getFeaturedApps(limit = 6) {
        return this.apps.filter(app => app.featured).slice(0, limit);
    }
    
    // Get apps by category
    getAppsByCategory(category, limit = null) {
        const filtered = this.apps.filter(app => app.category === category);
        return limit ? filtered.slice(0, limit) : filtered;
    }
    
    // Get apps by platform
    getAppsByPlatform(platform, limit = null) {
        const filtered = this.apps.filter(app => app.platform === platform);
        return limit ? filtered.slice(0, limit) : filtered;
    }
    
    // Get most popular apps
    getMostPopularApps(limit = 10) {
        return [...this.apps]
            .sort((a, b) => b.downloads - a.downloads)
            .slice(0, limit);
    }
    
    // Get trending apps (recent + popular)
    getTrendingApps(limit = 10) {
        const now = new Date();
        return [...this.apps]
            .map(app => ({
                ...app,
                trendScore: (app.downloads / 1000) + (30 - Math.floor((now - app.releaseDate) / (1000 * 60 * 60 * 24)))
            }))
            .sort((a, b) => b.trendScore - a.trendScore)
            .slice(0, limit);
    }
    
    // Get new releases
    getNewReleases(limit = 10) {
        return [...this.apps]
            .sort((a, b) => b.releaseDate - a.releaseDate)
            .slice(0, limit);
    }
    
    // Get least popular apps (Hidden Gems)
    getHiddenGems(limit = 10) {
        return [...this.apps]
            .filter(app => app.rating >= 4.0)
            .sort((a, b) => a.downloads - b.downloads)
            .slice(0, limit);
    }
    
    // Search apps
    searchApps(query) {
        const lowerQuery = query.toLowerCase();
        return this.apps.filter(app => 
            app.name.toLowerCase().includes(lowerQuery) ||
            app.developer.toLowerCase().includes(lowerQuery) ||
            app.description.toLowerCase().includes(lowerQuery) ||
            app.category.toLowerCase().includes(lowerQuery)
        );
    }
    
    // Filter apps
    filterApps(filters) {
        let filtered = [...this.apps];
        
        if (filters.category) {
            filtered = filtered.filter(app => app.category === filters.category);
        }
        
        if (filters.platform) {
            filtered = filtered.filter(app => app.platform === filters.platform);
        }
        
        if (filters.minRating) {
            filtered = filtered.filter(app => parseFloat(app.rating) >= filters.minRating);
        }
        
        if (filters.verified) {
            filtered = filtered.filter(app => app.verified);
        }
        
        if (filters.sortBy) {
            switch(filters.sortBy) {
                case 'downloads':
                    filtered.sort((a, b) => b.downloads - a.downloads);
                    break;
                case 'rating':
                    filtered.sort((a, b) => b.rating - a.rating);
                    break;
                case 'recent':
                    filtered.sort((a, b) => b.releaseDate - a.releaseDate);
                    break;
                case 'name':
                    filtered.sort((a, b) => a.name.localeCompare(b.name));
                    break;
            }
        }
        
        return filtered;
    }
    
    // Get developer by ID
    getDeveloperById(id) {
        return this.developers.find(dev => dev.id === parseInt(id));
    }
    
    // Get apps by developer
    getAppsByDeveloper(developerId) {
        return this.apps.filter(app => app.developerId === developerId);
    }
    
    // Get top developers
    getTopDevelopers(limit = 10) {
        return [...this.developers]
            .sort((a, b) => b.totalDownloads - a.totalDownloads)
            .slice(0, limit);
    }
    
    // Add new app
    addApp(appData) {
        const newApp = {
            id: this.apps.length + 1,
            ...appData,
            downloads: 0,
            rating: 0,
            releaseDate: new Date(),
            verified: false,
            featured: false
        };
        
        this.apps.unshift(newApp);
        return newApp;
    }
    
    // Update app
    updateApp(id, updates) {
        const index = this.apps.findIndex(app => app.id === parseInt(id));
        if (index !== -1) {
            this.apps[index] = { ...this.apps[index], ...updates };
            return this.apps[index];
        }
        return null;
    }
    
    // Delete app
    deleteApp(id) {
        const index = this.apps.findIndex(app => app.id === parseInt(id));
        if (index !== -1) {
            this.apps.splice(index, 1);
            return true;
        }
        return false;
    }
    
    // Generate app card HTML
    generateAppCard(app) {
        return `
            <div class="app-card" data-app-id="${app.id}" onclick="window.location.href='app-details.html?id=${app.id}'">
                <div class="app-card-header">
                    <img src="${app.logo}" alt="${app.name}" class="app-logo">
                    <div class="app-info">
                        <h3 class="app-name">${app.name}</h3>
                        <p class="app-developer">${app.developer} ${app.verified ? '✓' : ''}</p>
                    </div>
                </div>
                <p class="app-description">${app.description}</p>
                <div class="app-stats">
                    <span class="app-stat">⭐ ${app.rating}</span>
                    <span class="app-stat">⬇ ${utils.formatNumber(app.downloads)}</span>
                    <span class="app-stat">📦 ${app.size}</span>
                </div>
                <div class="app-tags">
                    <span class="tag platform">${utils.getPlatformIcon(app.platform)} ${app.platform}</span>
                    <span class="tag">${app.category}</span>
                </div>
                <div class="app-footer">
                    <div class="rating">
                        <span class="stars">${utils.generateStars(parseFloat(app.rating))}</span>
                    </div>
                    <button class="btn-primary btn-small" onclick="event.stopPropagation(); downloadApp(${app.id})">
                        Download
                    </button>
                </div>
            </div>
        `;
    }
    
    // Generate leaderboard item HTML
    generateLeaderboardItem(app, rank) {
        return `
            <div class="leaderboard-item" onclick="window.location.href='app-details.html?id=${app.id}'">
                <div class="rank ${rank <= 3 ? `top-${rank}` : ''}">${rank}</div>
                <img src="${app.logo}" alt="${app.name}" class="app-logo">
                <div class="leaderboard-info">
                    <h3 class="app-name">${app.name}</h3>
                    <p class="app-developer">${app.developer}</p>
                </div>
                <div class="leaderboard-stats">
                    <span>⭐ ${app.rating}</span>
                    <span>⬇ ${utils.formatNumber(app.downloads)}</span>
                    <span>${utils.getPlatformIcon(app.platform)}</span>
                </div>
            </div>
        `;
    }
}

// Export singleton instance
export const appManager = new AppManager();

// Make downloadApp globally available
window.downloadApp = function(appId) {
    const app = appManager.getAppById(appId);
    if (app) {
        utils.showToast(`Downloading ${app.name}...`, 'success');
        // Simulate download
        app.downloads++;
    }
};