// ============================================
// APPS.JS - Browse apps page functionality
// ============================================

import { appManager } from './appManager.js';
import { utils } from './main.js';

let currentPage = 1;
const appsPerPage = 12;
let filteredApps = [];
let allApps = [];

document.addEventListener('DOMContentLoaded', () => {
    initAppsPage();
});

function initAppsPage() {
    allApps = appManager.getAllApps();
    filteredApps = [...allApps];
    
    setupEventListeners();
    displayApps();
    updateResultsCount();
    
    // Check for URL parameters (e.g., ?category=games)
    checkURLParameters();
}

function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Filters
    document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    document.getElementById('platformFilter').addEventListener('change', applyFilters);
    document.getElementById('sortFilter').addEventListener('change', applyFilters);
    document.getElementById('verifiedFilter').addEventListener('change', applyFilters);
    
    // Clear filters
    document.getElementById('clearFilters').addEventListener('click', clearAllFilters);
    
    // Load more
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreApps);
    }
}

function checkURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const platform = urlParams.get('platform');
    
    if (category) {
        document.getElementById('categoryFilter').value = category;
        applyFilters();
    }
    
    if (platform) {
        document.getElementById('platformFilter').value = platform;
        applyFilters();
    }
}

function handleSearch() {
    const query = document.getElementById('searchInput').value;
    
    if (query.trim() === '') {
        filteredApps = [...allApps];
    } else {
        filteredApps = appManager.searchApps(query);
    }
    
    currentPage = 1;
    applyFilters();
}

function applyFilters() {
    const category = document.getElementById('categoryFilter').value;
    const platform = document.getElementById('platformFilter').value;
    const sortBy = document.getElementById('sortFilter').value;
    const verifiedOnly = document.getElementById('verifiedFilter').checked;
    const searchQuery = document.getElementById('searchInput').value;
    
    // Start with search results or all apps
    let apps = searchQuery.trim() !== '' ? 
        appManager.searchApps(searchQuery) : 
        [...allApps];
    
    // Apply filters
    const filters = {
        category: category || null,
        platform: platform || null,
        sortBy: sortBy,
        verified: verifiedOnly
    };
    
    filteredApps = appManager.filterApps({
        ...filters,
        minRating: null
    });
    
    // If verified filter is on, apply it
    if (verifiedOnly) {
        filteredApps = filteredApps.filter(app => app.verified);
    }
    
    currentPage = 1;
    displayApps();
    updateResultsCount();
}

function clearAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('platformFilter').value = '';
    document.getElementById('sortFilter').value = 'downloads';
    document.getElementById('verifiedFilter').checked = false;
    
    filteredApps = [...allApps];
    currentPage = 1;
    displayApps();
    updateResultsCount();
}

function displayApps() {
    const appsGrid = document.getElementById('appsGrid');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noResults = document.getElementById('noResults');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    
    // Show loading
    loadingSpinner.style.display = 'block';
    appsGrid.style.display = 'none';
    noResults.style.display = 'none';
    
    // Simulate loading delay
    setTimeout(() => {
        loadingSpinner.style.display = 'none';
        
        if (filteredApps.length === 0) {
            noResults.style.display = 'block';
            loadMoreBtn.style.display = 'none';
            return;
        }
        
        // Calculate apps to display
        const startIndex = 0;
        const endIndex = currentPage * appsPerPage;
        const appsToDisplay = filteredApps.slice(startIndex, endIndex);
        
        // Display apps
        appsGrid.innerHTML = appsToDisplay
            .map(app => appManager.generateAppCard(app))
            .join('');
        
        appsGrid.style.display = 'grid';
        
        // Show/hide load more button
        if (endIndex < filteredApps.length) {
            loadMoreBtn.style.display = 'inline-block';
        } else {
            loadMoreBtn.style.display = 'none';
        }
    }, 300);
}

function loadMoreApps() {
    currentPage++;
    displayApps();
    
    // Smooth scroll to new content
    setTimeout(() => {
        const appsGrid = document.getElementById('appsGrid');
        const lastRow = appsGrid.children[appsGrid.children.length - appsPerPage];
        if (lastRow) {
            lastRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 350);
}

function updateResultsCount() {
    const resultsCount = document.getElementById('resultsCount');
    const count = filteredApps.length;
    const total = allApps.length;
    
    resultsCount.innerHTML = `Showing <strong>${count}</strong> of <strong>${total}</strong> apps`;
}

// Export for use in other modules
export { displayApps, applyFilters };