// ============================================
// DEVELOPERS.JS - Developers page functionality
// ============================================

import { appManager } from './appManager.js';
import { utils } from './main.js';

let filteredDevelopers = [];
let allDevelopers = [];

document.addEventListener('DOMContentLoaded', () => {
    initDevelopersPage();
});

function initDevelopersPage() {
    allDevelopers = appManager.developers;
    filteredDevelopers = [...allDevelopers];
    
    setupEventListeners();
    displayDevelopers();
    updateResultsCount();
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
    document.getElementById('sortFilter').addEventListener('change', applyFilters);
    document.getElementById('verifiedFilter').addEventListener('change', applyFilters);
}

function handleSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (query === '') {
        filteredDevelopers = [...allDevelopers];
    } else {
        filteredDevelopers = allDevelopers.filter(dev => 
            dev.name.toLowerCase().includes(query) ||
            dev.bio.toLowerCase().includes(query)
        );
    }
    
    applyFilters();
}

function applyFilters() {
    const sortBy = document.getElementById('sortFilter').value;
    const verifiedOnly = document.getElementById('verifiedFilter').checked;
    
    let developers = [...filteredDevelopers];
    
    // Apply verified filter
    if (verifiedOnly) {
        developers = developers.filter(dev => dev.verified);
    }
    
    // Sort
    switch(sortBy) {
        case 'downloads':
            developers.sort((a, b) => b.totalDownloads - a.totalDownloads);
            break;
        case 'apps':
            developers.sort((a, b) => b.totalApps - a.totalApps);
            break;
        case 'name':
            developers.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    filteredDevelopers = developers;
    displayDevelopers();
    updateResultsCount();
}

function displayDevelopers() {
    const developersGrid = document.getElementById('developersGrid');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noResults = document.getElementById('noResults');
    
    // Show loading
    loadingSpinner.style.display = 'block';
    developersGrid.style.display = 'none';
    noResults.style.display = 'none';
    
    // Simulate loading
    setTimeout(() => {
        loadingSpinner.style.display = 'none';
        
        if (filteredDevelopers.length === 0) {
            noResults.style.display = 'block';
            return;
        }
        
        developersGrid.innerHTML = filteredDevelopers
            .map(dev => generateDeveloperCard(dev))
            .join('');
        
        developersGrid.style.display = 'grid';
    }, 300);
}

function generateDeveloperCard(developer) {
    return `
        <div class="developer-card-large" onclick="window.location.href='developer.html?id=${developer.id}'">
            <img src="${developer.avatar}" alt="${developer.name}" class="developer-avatar-large">
            <h3>${developer.name} ${developer.verified ? '✓' : ''}</h3>
            <p class="developer-bio">${developer.bio}</p>
            
            <div class="developer-stats-grid">
                <div class="developer-stat">
                    <span class="developer-stat-value">${developer.totalApps}</span>
                    <span class="developer-stat-label">Apps</span>
                </div>
                <div class="developer-stat">
                    <span class="developer-stat-value">${utils.formatNumber(developer.totalDownloads)}</span>
                    <span class="developer-stat-label">Downloads</span>
                </div>
            </div>
            
            <button class="btn-primary" style="margin-top: var(--spacing-lg); width: 100%;" 
                    onclick="event.stopPropagation(); window.location.href='developer.html?id=${developer.id}'">
                View Profile
            </button>
        </div>
    `;
}

function updateResultsCount() {
    const resultsCount = document.getElementById('resultsCount');
    const count = filteredDevelopers.length;
    const total = allDevelopers.length;
    
    resultsCount.innerHTML = `Showing <strong>${count}</strong> of <strong>${total}</strong> developers`;
}

export { displayDevelopers, applyFilters };