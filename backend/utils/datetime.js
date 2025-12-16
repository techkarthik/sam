// Utility functions for Indian Standard Time (IST - UTC+5:30)

/**
 * Get current date and time in IST
 * Since the server is running in IST timezone, we can use the local time directly
 * @returns {Date} Current IST date/time
 */
function getISTDateTime() {
    // Simply return current date - server is already in IST timezone
    return new Date();
}

/**
 * Get current date in IST (YYYY-MM-DD format)
 * @returns {string} Current IST date
 */
function getISTDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Get current datetime in IST (YYYY-MM-DD HH:MM:SS format)
 * @returns {string} Current IST datetime
 */
function getISTDateTimeString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Format a date object to IST datetime string
 * @param {Date} date - Date object to format
 * @returns {string} Formatted IST datetime
 */
function formatToIST(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

module.exports = {
    getISTDateTime,
    getISTDate,
    getISTDateTimeString,
    formatToIST
};
