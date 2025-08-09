/**
 * Variable grouping utilities for dynamic organization
 */

/**
 * Dynamically groups variables based on their keys from theme structure
 * @param {Object} cssVariables - CSS variables object
 * @param {Object} theme - Theme object for structure reference
 * @returns {Object} Grouped variables using actual theme keys with subgroups
 */
export function groupVariablesDynamically(cssVariables, theme) {
    const groups = {};
    
    // Get theme keys that contain objects (these are our groups)
    const themeKeys = Object.keys(theme).filter(key => 
        typeof theme[key] === 'object' && 
        theme[key] !== null && 
        !Array.isArray(theme[key]) &&
        key !== 'variants' && 
        key !== 'cssVariables'
    );
    
    // Initialize groups based on theme keys
    themeKeys.forEach(key => {
        groups[key] = {};
    });
    
    // Group variables by their prefix and create subgroups
    Object.entries(cssVariables).forEach(([varName, varValue]) => {
        const cleanVarName = varName.replace('--', '');
        
        // Find which theme section this variable belongs to
        let grouped = false;
        for (const themeKey of themeKeys) {
            if (cleanVarName.startsWith(`${themeKey}-`)) {
                // Extract the element name (primary, secondary, etc.)
                const elementPart = cleanVarName.substring(themeKey.length + 1);
                const elementName = elementPart.split('-')[0];
                
                // Create subgroup if it doesn't exist
                if (!groups[themeKey][elementName]) {
                    groups[themeKey][elementName] = [];
                }
                
                groups[themeKey][elementName].push([varName, varValue]);
                grouped = true;
                break;
            }
        }
        
        // If not grouped, add to 'other'
        if (!grouped) {
            if (!groups.other) groups.other = { misc: [] };
            groups.other.misc.push([varName, varValue]);
        }
    });
    
    // Remove empty groups and subgroups
    Object.keys(groups).forEach(groupKey => {
        Object.keys(groups[groupKey]).forEach(subgroupKey => {
            if (groups[groupKey][subgroupKey].length === 0) {
                delete groups[groupKey][subgroupKey];
            }
        });
        
        if (Object.keys(groups[groupKey]).length === 0) {
            delete groups[groupKey];
        }
    });
    
    return groups;
}

/**
 * Check if a value represents a color
 * @param {string} value - CSS value to check
 * @returns {boolean} True if value is a color
 */
export function isColorValue(value) {
    const colorRegex = /^(#[0-9a-f]{3,8}|rgb\(|rgba\(|hsl\(|hsla\()/i;
    return colorRegex.test(value.trim());
}
