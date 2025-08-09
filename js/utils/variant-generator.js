import { adjustColor } from './color-utils.js';

/**
 * Color variant generation utilities
 */

/**
 * Generates color variants based on base colors
 * @param {Object} colors - Object containing base colors
 * @param {string} sectionKey - The section key (e.g., 'baseColors', 'text')
 * @returns {Object} Generated color variants
 */
export function generateColorVariants(colors, sectionKey = 'baseColors') {
    const variants = {};
    
    // Dynamic percentage arrays
    const lightFactors = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95];
    // const darkFactors = [-0.1, -0.2, -0.3, -0.4, -0.5, -0.6, -0.7, -0.8, -0.9];
    
    Object.entries(colors).forEach(([colorName, colorValue]) => {
        // Only process hex colors (3, 4, 6, or 8 digits)
        if (isValidHexColor(colorValue)) {
            
            // Check if color is white or very light
            const isWhiteish = isColorWhiteish(colorValue);
            // Check if color is black or very dark
            const isBlackish = isColorBlackish(colorValue);
            
            // Generate light variants (or dark variants for white colors)
            lightFactors.forEach(factor => {
                const percentage = Math.round(factor * 100);
                const variantName = `${sectionKey}-${colorName}-${percentage}`;
                
                if (isWhiteish) {
                    // For white colors, generate darker variants with light naming
                    variants[variantName] = adjustColor(colorValue, -factor);
                } else {
                    // Normal light variants
                    variants[variantName] = adjustColor(colorValue, factor);
                }
            });
            
            // Generate dark variants (or light variants for black colors)
            // darkFactors.forEach(factor => {
            //     const percentage = Math.abs(Math.round(factor * 100));
            //     const variantName = `${sectionKey}-${colorName}-dark-${percentage}`;
                
            //     if (isBlackish) {
            //         // For black colors, generate lighter variants with dark naming
            //         variants[variantName] = adjustColor(colorValue, -factor);
            //     } else {
            //         // Normal dark variants
            //         variants[variantName] = adjustColor(colorValue, factor);
            //     }
            // });
        }
    });
    
    return variants;
}

function isValidHexColor(color) {
    return typeof color === 'string' && /^#([A-Fa-f0-9]{3,4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(color);
}

function isColorWhiteish(color) {
    const hex = color.replace('#', '');
    let r, g, b;
    
    if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
    } else {
        r = parseInt(hex.substr(0, 2), 16);
        g = parseInt(hex.substr(2, 2), 16);
        b = parseInt(hex.substr(4, 2), 16);
    }
    
    // Consider white if all values are above 240
    return r > 240 && g > 240 && b > 240;
}

function isColorBlackish(color) {
    const hex = color.replace('#', '');
    let r, g, b;
    
    if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
    } else {
        r = parseInt(hex.substr(0, 2), 16);
        g = parseInt(hex.substr(2, 2), 16);
        b = parseInt(hex.substr(4, 2), 16);
    }
    
    // Consider black if all values are below 15
    return r < 15 && g < 15 && b < 15;
}

/**
 * Generate CSS variables structure from theme data
 * @param {Object} theme - Theme object
 * @returns {Object} CSS variables object
 */
export function generateCssVariables(theme) {
    const variables = {};
    
    // Process all theme sections dynamically
    Object.entries(theme).forEach(([sectionKey, sectionData]) => {
        // Skip special keys and non-objects
        if (typeof sectionData !== 'object' || 
            sectionData === null || 
            Array.isArray(sectionData) ||
            ['variants', 'cssVariables', 'name', 'isDark'].includes(sectionKey)) {
            return;
        }
        
        // Add variables using section key + property name
        Object.entries(sectionData).forEach(([name, value]) => {
            variables[`--${sectionKey}-${name}`] = value;
        });
    });
    
    // Add color variants
    if (theme.variants) {
        Object.entries(theme.variants).forEach(([name, value]) => {
            variables[`--${name}`] = value;
        });
    }
    
    return variables;
}
