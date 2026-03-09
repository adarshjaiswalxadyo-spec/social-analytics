// Global variables
let charts = {};
let refreshInterval = null;
let settings = {
    autoRefresh: true,
    refreshInterval: 10,
    animations: true,
    particles: true,
    defaultTimeRange: 30,
    defaultChartType: 'line',
    includeTimestamps: true,
    includeCharts: true,
    theme: 'dark'
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadSettings();
    initializeTheme();
    initializeParticles();
    initializeNavigation();
    initializeCharts();
    initializeCounters();
    initializePlatformFilters();
    initializeTableSorting();
    initializeSettings();
    initializeExport();
    startAutoRefresh();
    
    // Initial animations
    setTimeout(() => {
        animateMetricCards();
        animateCounters();
    }, 500);
}

// Settings management
function loadSettings() {
    const savedSettings = localStorage.getItem('socialAnalyticsSettings');
    if (savedSettings) {
        settings = { ...settings, ...JSON.parse(savedSettings) };
        applySettings();
    }
}

function saveSettings() {
    localStorage.setItem('socialAnalyticsSettings', JSON.stringify(settings));
}

function applySettings() {
    // Apply refresh settings
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    
    if (settings.autoRefresh) {
        startAutoRefresh();
    }
    
    // Apply theme
    document.documentElement.setAttribute('data-theme', settings.theme);
    
    // Apply particles
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        particlesContainer.style.display = settings.particles ? 'block' : 'none';
    }
    
    // Update UI controls
    document.getElementById('autoRefresh').checked = settings.autoRefresh;
    document.getElementById('refreshInterval').value = settings.refreshInterval;
    document.getElementById('animations').checked = settings.animations;
    document.getElementById('particles').checked = settings.particles;
    document.getElementById('defaultTimeRange').value = settings.defaultTimeRange;
    document.getElementById('defaultChartType').value = settings.defaultChartType;
    document.getElementById('includeTimestamps').checked = settings.includeTimestamps;
    document.getElementById('includeCharts').checked = settings.includeCharts;
}

// Theme management
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', toggleTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    settings.theme = newTheme;
    saveSettings();
    
    // Animate theme transition
    if (settings.animations) {
        gsap.to('body', {
            duration: 0.3,
            opacity: 0.8,
            yoyo: true,
            repeat: 1,
            ease: "power2.inOut"
        });
    }
}

// Particle animation
function initializeParticles() {
    if (!settings.particles) return;
    
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        createParticle(particlesContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 20 + 's';
    particle.style.animationDuration = (15 + Math.random() * 10) + 's';
    container.appendChild(particle);
}

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.getAttribute('data-section');
            switchSection(targetSection);
            
            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function switchSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        if (settings.animations) {
            gsap.from(`#${sectionId}`, {
                duration: 0.5,
                y: 20,
                opacity: 0,
                ease: "power2.out"
            });
        }
    }
}

// Chart initialization
function initializeCharts() {
    // Followers growth chart
    const followersCtx = document.getElementById('followersChart').getContext('2d');
    charts.followers = new Chart(followersCtx, {
        type: 'line',
        data: {
            labels: generateDateLabels(30),
            datasets: [{
                label: 'Followers',
                data: generateRandomData(30, 40000, 50000),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8d0'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8d0'
                    }
                }
            }
        }
    });
    
    // Engagement chart
    const engagementCtx = document.getElementById('engagementChart').getContext('2d');
    charts.engagement = new Chart(engagementCtx, {
        type: 'bar',
        data: {
            labels: generateDateLabels(30),
            datasets: [{
                label: 'Engagement Rate',
                data: generateRandomData(30, 5000, 10000),
                backgroundColor: 'rgba(118, 75, 162, 0.6)',
                borderColor: '#764ba2',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8d0'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8d0'
                    }
                }
            }
        }
    });
    
    // Platform distribution chart
    const platformCtx = document.getElementById('platformChart').getContext('2d');
    charts.platform = new Chart(platformCtx, {
        type: 'doughnut',
        data: {
            labels: ['Instagram', 'Twitter', 'Facebook', 'TikTok'],
            datasets: [{
                data: [35, 25, 20, 20],
                backgroundColor: [
                    '#E1306C',
                    '#1DA1F2',
                    '#4267B2',
                    '#000000'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#b8b8d0',
                        padding: 20
                    }
                }
            }
        }
    });
    
    // Content performance chart
    const contentCtx = document.getElementById('contentChart').getContext('2d');
    charts.content = new Chart(contentCtx, {
        type: 'radar',
        data: {
            labels: ['Reach', 'Engagement', 'Likes', 'Comments', 'Shares', 'Saves'],
            datasets: [{
                label: 'Current Week',
                data: [85, 72, 90, 68, 78, 82],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#667eea'
            }, {
                label: 'Previous Week',
                data: [75, 68, 82, 62, 70, 75],
                borderColor: '#764ba2',
                backgroundColor: 'rgba(118, 75, 162, 0.2)',
                pointBackgroundColor: '#764ba2',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#764ba2'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#b8b8d0',
                        padding: 20
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8d0'
                    },
                    pointLabels: {
                        color: '#b8b8d0'
                    }
                }
            }
        }
    });
    
    // Time range listeners
    document.getElementById('followersTimeRange').addEventListener('change', function() {
        updateChart('followers', parseInt(this.value));
    });
    
    document.getElementById('engagementTimeRange').addEventListener('change', function() {
        updateChart('engagement', parseInt(this.value));
    });
}

// Chart data generation
function generateDateLabels(days) {
    const labels = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    
    return labels;
}

function generateRandomData(count, min, max) {
    const data = [];
    for (let i = 0; i < count; i++) {
        data.push(Math.floor(Math.random() * (max - min + 1)) + min);
    }
    return data;
}

function updateChart(chartName, days) {
    const chart = charts[chartName];
    if (!chart) return;
    
    chart.data.labels = generateDateLabels(days);
    
    if (chartName === 'followers') {
        chart.data.datasets[0].data = generateRandomData(days, 40000, 50000);
    } else if (chartName === 'engagement') {
        chart.data.datasets[0].data = generateRandomData(days, 5000, 10000);
    }
    
    chart.update('active');
}

// Animated counters
function initializeCounters() {
    const metricValues = document.querySelectorAll('.metric-value');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = parseInt(target.getAttribute('data-value'));
                animateCounter(target, finalValue);
                observer.unobserve(target);
            }
        });
    });
    
    metricValues.forEach(counter => {
        observer.observe(counter);
    });
}

function animateCounter(element, targetValue) {
    const duration = 2000;
    const startValue = 0;
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOutQuart);
        
        element.textContent = currentValue.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// Metric cards animation
function animateMetricCards() {
    const cards = document.querySelectorAll('.metric-card');
    
    gsap.fromTo(cards, 
        {
            y: 50,
            opacity: 0
        },
        {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out"
        }
    );
}

// Platform filters
function initializePlatformFilters() {
    const filters = document.querySelectorAll('.platform-filter input');
    
    filters.forEach(filter => {
        filter.addEventListener('change', function() {
            updateMetrics();
        });
    });
}

function updateMetrics() {
    const activePlatforms = Array.from(document.querySelectorAll('.platform-filter input:checked'))
        .map(input => input.value);
    
    // Simulate metric updates based on active platforms
    const metricCards = document.querySelectorAll('.metric-card');
    
    metricCards.forEach(card => {
        const valueElement = card.querySelector('.metric-value');
        const currentValue = parseInt(valueElement.getAttribute('data-value'));
        
        // Adjust values based on active platforms
        const multiplier = activePlatforms.length / 4;
        const newValue = Math.floor(currentValue * multiplier);
        
        if (settings.animations) {
            animateCounter(valueElement, newValue);
        } else {
            valueElement.textContent = newValue.toLocaleString();
        }
        
        valueElement.setAttribute('data-value', newValue);
    });
    
    // Update charts
    updateChartsData();
}

function updateChartsData() {
    // Simulate chart data updates
    Object.keys(charts).forEach(chartName => {
        const chart = charts[chartName];
        
        if (chartName === 'followers' || chartName === 'engagement') {
            const currentData = chart.data.datasets[0].data;
            const newData = currentData.map(value => {
                const change = (Math.random() - 0.5) * 0.1;
                return Math.floor(value * (1 + change));
            });
            
            chart.data.datasets[0].data = newData;
            chart.update('active');
        }
    });
}

// Table sorting
function initializeTableSorting() {
    const headers = document.querySelectorAll('.data-table th[data-sort]');
    
    headers.forEach(header => {
        header.addEventListener('click', function() {
            const sortBy = this.getAttribute('data-sort');
            sortTable(sortBy);
            
            // Update sort indicator
            headers.forEach(h => h.textContent = h.textContent.replace(' ↕', '').replace(' ↑', '').replace(' ↓', '') + ' ↕');
            this.textContent = this.textContent.replace(' ↕', '');
            
            const currentSort = this.getAttribute('data-sort-order') || 'asc';
            const newSort = currentSort === 'asc' ? 'desc' : 'asc';
            this.setAttribute('data-sort-order', newSort);
            this.textContent += newSort === 'asc' ? ' ↑' : ' ↓';
        });
    });
    
    // Populate table with initial data
    populateTable();
}

function populateTable() {
    const tableBody = document.getElementById('reportsTableBody');
    const platforms = ['Instagram', 'Twitter', 'Facebook', 'TikTok'];
    const rows = [];
    
    for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const platform = platforms[Math.floor(Math.random() * platforms.length)];
        
        rows.push({
            date: date.toLocaleDateString(),
            platform: platform,
            followers: Math.floor(Math.random() * 10000) + 40000,
            engagement: Math.floor(Math.random() * 5000) + 7000,
            reach: Math.floor(Math.random() * 50000) + 100000,
            likes: Math.floor(Math.random() * 8000) + 60000,
            comments: Math.floor(Math.random() * 2000) + 10000,
            shares: Math.floor(Math.random() * 1000) + 8000
        });
    }
    
    tableBody.innerHTML = rows.map(row => `
        <tr>
            <td>${row.date}</td>
            <td>${row.platform}</td>
            <td>${row.followers.toLocaleString()}</td>
            <td>${row.engagement.toLocaleString()}</td>
            <td>${row.reach.toLocaleString()}</td>
            <td>${row.likes.toLocaleString()}</td>
            <td>${row.comments.toLocaleString()}</td>
            <td>${row.shares.toLocaleString()}</td>
        </tr>
    `).join('');
}

function sortTable(sortBy) {
    const table = document.getElementById('reportsTable');
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    const columnIndex = {
        date: 0,
        platform: 1,
        followers: 2,
        engagement: 3,
        reach: 4,
        likes: 5,
        comments: 6,
        shares: 7
    };
    
    const currentSort = table.querySelector(`th[data-sort="${sortBy}"]`).getAttribute('data-sort-order') || 'asc';
    const newSort = currentSort === 'asc' ? 'desc' : 'asc';
    
    rows.sort((a, b) => {
        const aValue = a.cells[columnIndex[sortBy]].textContent;
        const bValue = b.cells[columnIndex[sortBy]].textContent;
        
        // Try to parse as numbers
        const aNum = parseInt(aValue.replace(/,/g, ''));
        const bNum = parseInt(bValue.replace(/,/g, ''));
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return newSort === 'asc' ? aNum - bNum : bNum - aNum;
        }
        
        // Sort as strings
        return newSort === 'asc' ? 
            aValue.localeCompare(bValue) : 
            bValue.localeCompare(aValue);
    });
    
    tbody.innerHTML = '';
    rows.forEach(row => tbody.appendChild(row));
}

// Settings management
function initializeSettings() {
    // Auto-refresh toggle
    document.getElementById('autoRefresh').addEventListener('change', function() {
        settings.autoRefresh = this.checked;
        if (this.checked) {
            startAutoRefresh();
        } else {
            stopAutoRefresh();
        }
        saveSettings();
    });
    
    // Refresh interval
    document.getElementById('refreshInterval').addEventListener('change', function() {
        settings.refreshInterval = parseInt(this.value);
        if (settings.autoRefresh) {
            stopAutoRefresh();
            startAutoRefresh();
        }
        saveSettings();
    });
    
    // Animations toggle
    document.getElementById('animations').addEventListener('change', function() {
        settings.animations = this.checked;
        saveSettings();
    });
    
    // Particles toggle
    document.getElementById('particles').addEventListener('change', function() {
        settings.particles = this.checked;
        const particlesContainer = document.getElementById('particles');
        particlesContainer.style.display = this.checked ? 'block' : 'none';
        saveSettings();
    });
    
    // Default time range
    document.getElementById('defaultTimeRange').addEventListener('change', function() {
        settings.defaultTimeRange = parseInt(this.value);
        saveSettings();
    });
    
    // Default chart type
    document.getElementById('defaultChartType').addEventListener('change', function() {
        settings.defaultChartType = this.value;
        saveSettings();
    });
    
    // Include timestamps
    document.getElementById('includeTimestamps').addEventListener('change', function() {
        settings.includeTimestamps = this.checked;
        saveSettings();
    });
    
    // Include charts
    document.getElementById('includeCharts').addEventListener('change', function() {
        settings.includeCharts = this.checked;
        saveSettings();
    });
    
    // Save settings button
    document.getElementById('saveSettings').addEventListener('click', function() {
        saveSettings();
        showNotification('Settings saved successfully!', 'success');
    });
    
    // Reset settings button
    document.getElementById('resetSettings').addEventListener('click', function() {
        if (confirm('Are you sure you want to reset all settings to default?')) {
            localStorage.removeItem('socialAnalyticsSettings');
            location.reload();
        }
    });
}

// Export functionality
function initializeExport() {
    document.getElementById('exportCSV').addEventListener('click', exportCSV);
    document.getElementById('exportPDF').addEventListener('click', exportPDF);
}

function exportCSV() {
    const table = document.getElementById('reportsTable');
    const rows = table.querySelectorAll('tr');
    
    let csv = [];
    
    // Add headers
    const headers = Array.from(table.querySelectorAll('th')).map(th => th.textContent.replace(' ↕', '').replace(' ↑', '').replace(' ↓', ''));
    csv.push(headers.join(','));
    
    // Add data rows
    rows.forEach(row => {
        const rowData = Array.from(row.querySelectorAll('td')).map(td => td.textContent);
        if (rowData.length > 0) {
            csv.push(rowData.join(','));
        }
    });
    
    const csvContent = csv.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `social-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    window.URL.revokeObjectURL(url);
    showNotification('CSV exported successfully!', 'success');
}

function exportPDF() {
    // Placeholder for PDF export functionality
    showNotification('PDF export feature coming soon!', 'info');
}

// Auto-refresh functionality
function startAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    
    refreshInterval = setInterval(() => {
        refreshData();
    }, settings.refreshInterval * 1000);
}

function stopAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
    }
}

function refreshData() {
    // Update metrics
    updateMetrics();
    
    // Show refresh animation
    const refreshBtn = document.getElementById('refreshBtn');
    refreshBtn.classList.add('loading');
    
    setTimeout(() => {
        refreshBtn.classList.remove('loading');
        showNotification('Data refreshed successfully!', 'success');
    }, 1000);
}

// Manual refresh
document.getElementById('refreshBtn').addEventListener('click', function() {
    refreshData();
});

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        ${type === 'success' ? 'background: #10b981;' : ''}
        ${type === 'error' ? 'background: #ef4444;' : ''}
        ${type === 'info' ? 'background: #667eea;' : ''}
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Responsive sidebar toggle
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('open');
}

// Add mobile menu button if needed
if (window.innerWidth <= 1024) {
    const headerContent = document.querySelector('.header-content');
    const mobileMenuBtn = document.createElement('button');
    mobileMenuBtn.className = 'mobile-menu-btn';
    mobileMenuBtn.innerHTML = '☰';
    mobileMenuBtn.style.cssText = `
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        color: var(--text-primary);
        padding: 0.5rem;
        border-radius: 0.5rem;
        cursor: pointer;
        display: none;
    `;
    
    mobileMenuBtn.addEventListener('click', toggleSidebar);
    headerContent.insertBefore(mobileMenuBtn, headerContent.firstChild);
    
    // Show mobile menu button on small screens
    if (window.innerWidth <= 768) {
        mobileMenuBtn.style.display = 'block';
    }
}

// Handle window resize
window.addEventListener('resize', () => {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.style.display = window.innerWidth <= 768 ? 'block' : 'none';
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + R for manual refresh
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        refreshData();
    }
    
    // Ctrl/Cmd + D for dark/light theme toggle
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        toggleTheme();
    }
    
    // Escape to close sidebar on mobile
    if (e.key === 'Escape' && window.innerWidth <= 1024) {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar.classList.contains('open')) {
            toggleSidebar();
        }
    }
});
