import { generateColorVariants, generateCssVariables } from '../utils/variant-generator.js';
import { themeDefinitions } from './theme-definitions.js';

/**
 * Theme processing and initialization
 */

/**
 * Process a single theme by adding variants and CSS variables
 * @param {Object} theme - Theme object to process
 * @returns {Object} Processed theme with variants and CSS variables
 */
export function processTheme(theme) {
    const processedTheme = { ...theme };
    
    // Generate color variants for all color sections
    processedTheme.variants = {};
    
    // Process each section that contains colors
    Object.entries(theme).forEach(([sectionKey, sectionData]) => {
        // Skip non-object sections and special keys
        if (typeof sectionData !== 'object' || 
            sectionData === null || 
            Array.isArray(sectionData) ||
            ['name', 'isDark', 'variants', 'cssVariables'].includes(sectionKey)) {
            return;
        }
        
        // Generate variants for this section
        const sectionVariants = generateColorVariants(sectionData, sectionKey);
        Object.assign(processedTheme.variants, sectionVariants);
    });
    
    // Generate CSS variables structure
    processedTheme.cssVariables = generateCssVariables(processedTheme);
    
    return processedTheme;
}

/**
 * Initialize all themes with variants and CSS variables
 * @returns {Object} Processed theme definitions
 */
export function initializeThemes() {
    const processedThemes = {};
    
    Object.entries(themeDefinitions).forEach(([key, theme]) => {
        processedThemes[key] = processTheme(theme);
    });
    
    return processedThemes;
}

/**
 * Get processed themes (singleton pattern)
 */
let processedThemes = null;

export function getThemes() {
    if (!processedThemes) {
        processedThemes = initializeThemes();
    }
    return processedThemes;
}
