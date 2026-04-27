/**
 * Convert paise (integer) to formatted INR string.
 * @param {number} paise — amount in paise (e.g., 8500000)
 * @returns {string} — formatted string (e.g., "₹85,000")
 */
export function formatINR(paise) {
  if (paise === null || paise === undefined) return '₹0';
  const rupees = Math.round(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/**
 * Format a numeric rupee amount to Indian currency format (no paise conversion).
 * @param {number} amount — amount in rupees
 * @returns {string} — formatted string (e.g., "₹85,000")
 */
export function formatRupees(amount) {
  if (amount === null || amount === undefined) return '₹0';
  return '₹' + Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}
