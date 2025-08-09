/**
 * Color utility functions for hex/RGB conversion and color manipulation
 */

/**
 * Converts a hex color to an RGB object
 * @param {string} hex - Hex color string (e.g., "#FF0000" or "#F00")
 * @returns {{r: number, g: number, b: number}} RGB color object
 */
export function hexToRgb(hex) {
    hex = hex.replace('#', '');
    
    let r, g, b, a = 1;
    if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 4) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
        a = parseInt(hex[3] + hex[3], 16) / 255;
    } else if (hex.length === 6) {
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
    } else if (hex.length === 8) {
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
        a = parseInt(hex.substring(6, 8), 16) / 255;
    } else {
        throw new Error('Invalid hex color');
    }
    
    return { r, g, b, a };
}

/**
 * Converts an RGB object to a hex color string
 * @param {{r: number, g: number, b: number}} rgb - RGB color object
 * @returns {string} Hex color string (e.g., "#FF0000")
 */
export function rgbToHex({ r, g, b, a }) {
    const toHex = (value) => {
        const hex = Math.round(value).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    
    let hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    
    if (a !== undefined && a < 1) {
        hex += toHex(a * 255);
    }
    
    return hex;
}

/**
 * Lightens or darkens a color by a given amount
 * @param {string} hex - Hex color string
 * @param {number} amount - Amount to lighten (0-1) or darken (-1 to 0)
 * @returns {string} New hex color string
 */
export function adjustColor(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    
    const adjust = (value) => {
        if (amount > 0) {
            return Math.min(255, Math.round(value + (255 - value) * amount));
        } else {
            return Math.max(0, Math.round(value * (1 + amount)));
        }
    };
    
    return rgbToHex({
        r: adjust(r),
        g: adjust(g),
        b: adjust(b)
    });
}
