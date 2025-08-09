
// Legacy compatibility file - imports from new modular structure
import { getThemes } from './themes/theme-processor.js';

// Get processed themes
const themeDefinitions = getThemes();

// Make themeDefinitions available globally for backward compatibility
window.themeDefinitions = themeDefinitions;

// Export for ES modules
export { themeDefinitions };
