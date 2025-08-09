import { getThemes, processTheme } from './themes/theme-processor.js';
import { generateCssVariables } from './utils/variant-generator.js';

/**
 * Theme Manager - Handles theme switching and CSS variable management
 */
class ThemeManager {
    constructor() {
        this.themes = getThemes();
        this.currentTheme = null;
        this.styleElement = null;
        this.initialized = false;
        this.prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
        
        this._validateThemes();
    }

    /**
     * Validate that themes are loaded
     * @private
     */
    _validateThemes() {
        if (!this.themes || Object.keys(this.themes).length === 0) {
            throw new Error('No se encontraron definiciones de temas. Asegúrate de cargar theme-definitions.js antes de theme-manager.js');
        }
    }

    /**
     * Initialize the theme manager
     * @param {string} defaultTheme - Default theme to use if no saved preference
     */
    init(defaultTheme = 'light') {
        if (this.initialized) return;

        this._createStyleElement();
        this._setupSystemThemeListener();
        
        // Ensure default theme exists before applying
        if (!this.themes[defaultTheme]) {
            console.warn(`Default theme '${defaultTheme}' not found, using first available theme`);
            const availableThemes = Object.keys(this.themes);
            defaultTheme = availableThemes.length > 0 ? availableThemes[0] : 'light';
        }
        
        this._applyInitialTheme(defaultTheme);
        this.initialized = true;
    }

    /**
     * Create and inject the dynamic style element
     * @private
     */
    _createStyleElement() {
        this.styleElement = document.createElement('style');
        this.styleElement.id = 'dynamic-theme-styles';
        document.head.appendChild(this.styleElement);
    }

    /**
     * Setup system theme preference listener
     * @private
     */
    _setupSystemThemeListener() {
        this.prefersDarkScheme.addEventListener('change', (e) => {
            if (this.getStoredTheme() === 'system') {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    /**
     * Apply initial theme based on saved preference or default
     * @private
     */
    _applyInitialTheme(defaultTheme) {
        const savedTheme = this.getStoredTheme();
        let themeToApply = savedTheme || defaultTheme;
        
        // Validate saved theme exists
        if (savedTheme && !this.themes[savedTheme]) {
            console.warn(`Saved theme '${savedTheme}' not found, using default`);
            themeToApply = defaultTheme;
        }
        
        this.setTheme(themeToApply);
    }

    /**
     * Apply a theme by its ID
     * @param {string} themeId - ID of the theme to apply
     */
    setTheme(themeId) {
        const theme = this.themes[themeId];
        if (!theme) {
            console.error(`Theme '${themeId}' not found. Available themes:`, Object.keys(this.themes));
            // Fallback to light theme if available
            if (this.themes.light && themeId !== 'light') {
                console.log('Falling back to light theme');
                this.setTheme('light');
            }
            return;
        }

        this.currentTheme = themeId;
        this._updateDocumentClasses(theme);
        this._updateCssVariables(theme);
        this._saveThemePreference(themeId);
        this._dispatchThemeChangeEvent(themeId, theme);
    }

    /**
     * Update document classes based on theme
     * @private
     */
    _updateDocumentClasses(theme) {
        const root = document.documentElement;
        
        // Clear existing theme classes
        root.className = '';
        
        // Add new theme classes
        root.classList.add(`theme-${this.currentTheme}`);
        root.classList.add(theme.isDark ? 'theme-dark' : 'theme-light');
    }

    /**
     * Update CSS variables based on theme
     * @private
     */
    _updateCssVariables(theme) {
        if (!this.styleElement) return;

        let css = ':root {';
        
        // Use generated CSS variables if available, otherwise fallback
        if (theme.cssVariables) {
            css += this._generateCssFromVariables(theme.cssVariables);
        } else {
            console.warn('Theme does not have generated CSS variables. Using fallback.');
            css += this._generateFallbackCss(theme);
        }
        
        css += '}';
        
        // Add color scheme for dark themes
        if (theme.isDark) {
            css += ':root { color-scheme: dark; }';
        }

        this.styleElement.textContent = css;
    }

    /**
     * Generate CSS from theme CSS variables
     * @private
     */
    _generateCssFromVariables(cssVariables) {
        return Object.entries(cssVariables)
            .map(([key, value]) => `${key}: ${value};`)
            .join('');
    }

    /**
     * Generate fallback CSS from theme properties
     * @private
     */
    _generateFallbackCss(theme) {
        const cssVariables = [];
        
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
                cssVariables.push(`--${sectionKey}-${name}: ${value};`);
            });
        });
        
        return cssVariables.join('');
    }

    /**
     * Dispatch theme change event
     * @private
     */
    _dispatchThemeChangeEvent(themeId, theme) {
        const event = new CustomEvent('themeChanged', {
            detail: {
                themeId,
                theme: this.getThemeData(themeId)
            }
        });
        document.dispatchEvent(event);
    }

    /**
     * Get theme data including generated variants
     * @param {string} themeId - ID of the theme
     * @returns {Object} Theme data with variants
     */
    getThemeData(themeId) {
        const theme = this.themes[themeId];
        return theme ? { ...theme, variants: theme.variants || {} } : null;
    }

    /**
     * Get current theme with validation
     * @returns {Object|null} Current theme object or null if not found
     */
    getCurrentTheme() {
        if (!this.currentTheme || !this.themes[this.currentTheme]) {
            console.warn('Current theme not found, returning null');
            return null;
        }
        return this.themes[this.currentTheme];
    }

    /**
     * Get all available themes
     * @returns {Array} List of available themes with id and name
     */
    getAvailableThemes() {
        return Object.entries(this.themes).map(([id, theme]) => ({
            id,
            name: theme.name,
            isDark: theme.isDark
        }));
    }

    /**
     * Add or update a theme
     * @param {string} id - Theme ID
     * @param {Object} themeData - Theme data
     */
    setThemeDefinition(id, themeData) {
        // Process the theme to generate variants and CSS variables
        this.themes[id] = processTheme(themeData);

        // Update current theme if it's the one being modified
        if (id === this.currentTheme) {
            this._updateCssVariables(this.themes[id]);
        }
    }

    /**
     * Remove a theme
     * @param {string} id - Theme ID to remove
     */
    removeTheme(id) {
        if (id === 'light') {
            console.warn('Cannot remove the default light theme.');
            return;
        }

        delete this.themes[id];

        // Switch to light theme if removing current theme
        if (this.currentTheme === id) {
            this.setTheme('light');
        }
    }

    /**
     * Save theme preference to localStorage
     * @private
     */
    _saveThemePreference(themeId) {
        try {
            localStorage.setItem('theme', themeId);
        } catch (e) {
            console.warn('Could not save theme preference:', e);
        }
    }

    /**
     * Get stored theme preference from localStorage
     * @private
     */
    getStoredTheme() {
        try {
            return localStorage.getItem('theme');
        } catch (e) {
            console.warn('Could not load theme preference:', e);
            return null;
        }
    }
}

// Create singleton instance
const themeManager = new ThemeManager();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        themeManager.init();
    });
} else {
    themeManager.init();
}

export { ThemeManager, themeManager };
