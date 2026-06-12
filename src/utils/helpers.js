/**
 * Formats a numeric value as currency
 * @param {number} value - The numeric value to format
 * @returns {string} - Formatted currency string
 */
export const formatCurrency = (value) => {
  if (value === undefined || value === null) return '$0.00';
  return `$${parseFloat(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Formats a date string into a clean readable format (e.g., Today, Yesterday, or "Jun 12, 2026")
 * @param {string} dateString - ISO date string (YYYY-MM-DD)
 * @returns {string} - Formatted date string
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  
  const today = new Date();
  const dateObj = new Date(dateString + 'T12:00:00'); // set to noon to avoid timezone shift issues
  
  const diffTime = today.setHours(0,0,0,0) - new Date(dateObj).setHours(0,0,0,0);
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  return dateObj.toLocaleDateString('en-US', options);
};

/**
 * Checks if a date falls within a given date range
 * @param {string} dateStr - Target date string (YYYY-MM-DD)
 * @param {string} rangeType - 'today', 'week', 'month', or 'custom'
 * @param {Date} startDate - Custom range start date
 * @param {Date} endDate - Custom range end date
 * @returns {boolean}
 */
export const isDateInRange = (dateStr, rangeType, startDate = null, endDate = null) => {
  if (!dateStr) return false;
  
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  switch (rangeType) {
    case 'today': {
      const targetDate = new Date(dateStr + 'T00:00:00');
      return targetDate.toDateString() === today.toDateString();
    }
    case 'week': {
      // Find start of current week (Sunday)
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);
      
      return date >= startOfWeek && date <= endOfWeek;
    }
    case 'month': {
      // Current month
      return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    }
    case 'custom': {
      if (!startDate) return true;
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      
      const end = endDate ? new Date(endDate) : new Date(start);
      end.setHours(23, 59, 59, 999);
      
      return date >= start && date <= end;
    }
    case 'all':
    default:
      return true;
  }
};

/**
 * Aggregates expenses by category
 * @param {Array} expenses - List of expenses
 * @returns {Array} - List of category aggregations { category, amount, count, color, percentage }
 */
export const getCategoryStats = (expenses, categories) => {
  if (!expenses || expenses.length === 0) return [];
  
  const total = expenses.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
  
  const map = {};
  expenses.forEach(expense => {
    if (!map[expense.category]) {
      const catInfo = categories.find(c => c.name === expense.category) || { color: '#6C757D' };
      map[expense.category] = {
        category: expense.category,
        amount: 0,
        count: 0,
        color: catInfo.color,
      };
    }
    map[expense.category].amount += parseFloat(expense.amount || 0);
    map[expense.category].count += 1;
  });
  
  return Object.values(map)
    .map(item => ({
      ...item,
      percentage: total > 0 ? Math.round((item.amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
};

/**
 * Group expenses by Date for standard list headings
 * @param {Array} expenses 
 * @returns {Array} - [{ title: '2026-06-09', data: [...] }]
 */
export const groupExpensesByDate = (expenses) => {
  if (!expenses || expenses.length === 0) return [];
  
  const groups = {};
  
  // Sort them by date descending first
  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  sorted.forEach(expense => {
    const dateStr = expense.date;
    if (!groups[dateStr]) {
      groups[dateStr] = [];
    }
    groups[dateStr].push(expense);
  });
  
  return Object.keys(groups).map(date => ({
    title: date,
    data: groups[date],
  }));
};
