/**
 * Phishing Website Detection - Frontend Application
 * Handles URL scanning, API communication, and history management
 */

// ============= Configuration =============
const API_CONFIG = {
    // 🔧 CHANGE THIS if your API is on a different domain
    // Empty string '' means use the same domain the site is hosted on
    baseUrl: window.location.origin.includes('localhost') ? 'http://localhost:5000' : window.location.origin,
    endpoints: {
        predict: '/api/predict',
        health: '/api/health'
    }
};

const STORAGE_KEY = 'phishing_scan_history';
const MAX_HISTORY_ITEMS = 10;

// ============= DOM Elements =============
const urlInput = document.getElementById('urlInput');
const scanButton = document.getElementById('scanButton');
const loadingOverlay = document.getElementById('loadingOverlay');
const errorMessage = document.getElementById('errorMessage');
const resultSection = document.getElementById('resultSection');
const resultCard = document.getElementById('resultCard');
const resultIconSvg = document.getElementById('resultIconSvg');
const resultTitle = document.getElementById('resultTitle');
const resultDescription = document.getElementById('resultDescription');
const scannedUrl = document.getElementById('scannedUrl');
const historyContainer = document.getElementById('historyContainer');
const pagePreloader = document.getElementById('pagePreloader');
const mainContent = document.getElementById('mainContent');

// ============= Event Listeners =============
scanButton.addEventListener('click', handleScan);

// Allow Enter key to trigger scan
urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleScan();
    }
});

// Load history on page load
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    checkApiHealth();

    // Page Preloader Logic - 3 second delay
    setTimeout(() => {
        if (pagePreloader) {
            pagePreloader.classList.add('fade-out');
        }
        if (mainContent) {
            mainContent.classList.remove('blurred');
        }
    }, 3000);
});

// ============= Main Functions =============

/**
 * Handle URL scanning process
 */
async function handleScan() {
    const url = urlInput.value.trim();

    // Validate URL
    if (!url) {
        showError('Please enter a URL to scan');
        return;
    }

    if (!isValidUrl(url)) {
        showError('Please enter a valid URL (e.g., https://example.com)');
        return;
    }

    // Reset previous errors
    hideError();
    hideResult();

    // Show loading state
    setLoading(true);

    try {
        // Make API request
        const result = await scanUrl(url);

        // Display result
        displayResult(result);

        // Save to history
        saveToHistory(result);

        // Update history display
        loadHistory();

    } catch (error) {
        console.error('Scan error:', error);
        showError(error.message || 'Failed to scan URL. Please check if the API server is running.');
    } finally {
        setLoading(false);
    }
}

/**
 * Call the ML API to scan URL
 * @param {string} url - URL to scan
 * @returns {Promise<Object>} - Prediction result
 */
async function scanUrl(url) {
    const endpoint = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.predict}`;

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url })
    });

    // Check Content-Type header to ensure we're getting JSON
    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');

    // Handle non-OK responses
    if (!response.ok) {
        if (isJson) {
            try {
                const errorData = await response.json();
                throw new Error(errorData.message || `API Error: ${response.status}`);
            } catch (jsonError) {
                // If JSON parsing fails, get text response
                const errorText = await response.text();
                throw new Error(errorText || `API Error: ${response.status}`);
            }
        } else {
            // Non-JSON error response (likely HTML error page)
            const errorText = await response.text();
            console.error('Non-JSON error response:', errorText);
            throw new Error(`Server returned ${response.status}. The API may be initializing or experiencing issues.`);
        }
    }

    // Handle successful responses
    if (!isJson) {
        const responseText = await response.text();
        console.error('Expected JSON but got:', responseText);
        throw new Error('Server returned non-JSON response. Please check if the API is properly configured.');
    }

    try {
        const data = await response.json();
        return data;
    } catch (jsonError) {
        console.error('JSON parsing error:', jsonError);
        throw new Error('Failed to parse server response. The API may be returning invalid data.');
    }
}

/**
 * Display scan result on the page
 * @param {Object} result - API response
 */
function displayResult(result) {
    const isSafe = result.prediction === 'legitimate';

    // Update card styling
    resultCard.className = 'result-card ' + (isSafe ? 'safe' : 'danger');

    // Update icon
    resultIconSvg.innerHTML = isSafe ? getSafeIcon() : getDangerIcon();
    resultIconSvg.style.color = isSafe ? 'var(--success-green)' : 'var(--danger-red)';

    // Update title
    resultTitle.textContent = isSafe ? '✅ This website is SAFE' : '⚠️ This website is SUSPICIOUS';

    // Update description
    resultDescription.textContent = isSafe
        ? 'The URL appears to be legitimate.'
        : 'The URL shows phishing characteristics.';

    // Update scanned URL
    scannedUrl.textContent = result.url;

    // Show result section
    resultSection.style.display = 'block';

    // Scroll to result
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Save scan result to localStorage
 * @param {Object} result - Scan result
 */
function saveToHistory(result) {
    let history = getHistory();

    // Add new item to beginning
    const historyItem = {
        url: result.url,
        prediction: result.prediction,
        timestamp: result.timestamp || new Date().toISOString()
    };

    history.unshift(historyItem);

    // Keep only latest items
    if (history.length > MAX_HISTORY_ITEMS) {
        history = history.slice(0, MAX_HISTORY_ITEMS);
    }

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * Load and display scan history
 */
function loadHistory() {
    const history = getHistory();

    if (history.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24 44C35.046 44 44 35.046 44 24C44 12.954 35.046 4 24 4C12.954 4 4 12.954 4 24C4 35.046 12.954 44 24 44Z" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M24 16V24L28 28" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <p>No scans yet. Start by checking a URL above.</p>
            </div>
        `;
        return;
    }

    // Build history HTML
    const historyHtml = history.map(item => createHistoryItemHtml(item)).join('');
    historyContainer.innerHTML = historyHtml;
}

/**
 * Create HTML for a history item
 * @param {Object} item - History item
 * @returns {string} - HTML string
 */
function createHistoryItemHtml(item) {
    const isSafe = item.prediction === 'legitimate';
    const statusClass = isSafe ? 'safe' : 'suspicious';
    const statusText = isSafe ? 'Safe' : 'Suspicious';
    const timestamp = formatTimestamp(item.timestamp);

    return `
        <div class="history-item">
            <div class="history-item-left">
                <div class="history-url">${escapeHtml(item.url)}</div>
                <div class="history-timestamp">${timestamp}</div>
            </div>
            <div class="history-status ${statusClass}">${statusText}</div>
        </div>
    `;
}

/**
 * Get scan history from localStorage
 * @returns {Array} - History array
 */
function getHistory() {
    try {
        const historyJson = localStorage.getItem(STORAGE_KEY);
        return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
        console.error('Error loading history:', error);
        return [];
    }
}

/**
 * Check if API server is healthy
 */
async function checkApiHealth() {
    try {
        const endpoint = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.health}`;
        const response = await fetch(endpoint);

        if (response.ok) {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const data = await response.json();
                console.log('✅ API Health Check:', data);
            } else {
                console.warn('⚠️ API health endpoint returned non-JSON response');
            }
        } else {
            console.warn('⚠️ API server returned non-OK status:', response.status);
        }
    } catch (error) {
        console.warn('⚠️ API server not reachable. Make sure to start the backend server.');
    }
}

// ============= UI Helper Functions =============

/**
 * Set loading state
 * @param {boolean} loading - Loading state
 */
function setLoading(loading) {
    loadingOverlay.style.display = loading ? 'flex' : 'none';
    scanButton.disabled = loading;
    urlInput.disabled = loading;
}

/**
 * Show error message
 * @param {string} message - Error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'flex';
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.style.display = 'none';
}

/**
 * Hide result section
 */
function hideResult() {
    resultSection.style.display = 'none';
}

// ============= Utility Functions =============

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} - Valid or not
 */
function isValidUrl(url) {
    try {
        // Basic URL validation
        const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
        return urlPattern.test(url);
    } catch (error) {
        return false;
    }
}

/**
 * Format ISO timestamp to readable format
 * @param {string} isoString - ISO timestamp
 * @returns {string} - Formatted timestamp
 */
function formatTimestamp(isoString) {
    try {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;

        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return 'Unknown';
    }
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============= SVG Icons =============

/**
 * Get safe/legitimate icon SVG
 * @returns {string} - SVG markup
 */
function getSafeIcon() {
    return `
        <circle cx="32" cy="32" r="30" stroke="currentColor" stroke-width="3" fill="none"/>
        <path d="M20 32 L28 40 L44 24" stroke="currentColor" stroke-width="3" 
              stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `;
}

/**
 * Get danger/phishing icon SVG
 * @returns {string} - SVG markup
 */
function getDangerIcon() {
    return `
        <path d="M32 8 L56 54 L8 54 Z" stroke="currentColor" stroke-width="3" 
              fill="none" stroke-linejoin="round"/>
        <path d="M32 24 L32 36" stroke="currentColor" stroke-width="3" 
              stroke-linecap="round"/>
        <circle cx="32" cy="44" r="2" fill="currentColor"/>
    `;
}
