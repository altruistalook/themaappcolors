/**
 * Tauri Integration Module
 * 
 * Provides integration between the web frontend and Tauri backend
 * Handles file operations, native dialogs, and system integration
 */

// Check if we're running in Tauri
const isTauri = window.__TAURI__ !== undefined;

// Tauri API imports (only available in Tauri environment)
let tauriInvoke, tauriDialog, tauriFs, tauriClipboard;

if (isTauri) {
    tauriInvoke = window.__TAURI__.invoke;
    tauriDialog = window.__TAURI__.dialog;
    tauriFs = window.__TAURI__.fs;
    tauriClipboard = window.__TAURI__.clipboard;
}

/**
 * Tauri Integration Class
 */
export class TauriIntegration {
    constructor() {
        this.isAvailable = isTauri;
    }

    /**
     * Save theme data to a file using native file dialog
     */
    async saveThemeToFile(themeData) {
        if (!this.isAvailable) {
            console.warn('Tauri not available, falling back to browser download');
            this.downloadAsFile(JSON.stringify(themeData, null, 2), 'theme.json', 'application/json');
            return;
        }

        try {
            const filePath = await tauriDialog.save({
                filters: [{
                    name: 'JSON Theme Files',
                    extensions: ['json']
                }],
                defaultPath: `${themeData.name || 'theme'}.json`
            });

            if (filePath) {
                await tauriInvoke('save_theme_to_file', {
                    themeData: JSON.stringify(themeData, null, 2),
                    filePath: filePath
                });
                
                this.showNotification('Tema guardado exitosamente', 'success');
            }
        } catch (error) {
            console.error('Error saving theme:', error);
            this.showNotification('Error al guardar el tema', 'error');
        }
    }

    /**
     * Load theme data from a file using native file dialog
     */
    async loadThemeFromFile() {
        if (!this.isAvailable) {
            console.warn('Tauri not available, file loading not supported in browser');
            this.showNotification('Carga de archivos no disponible en el navegador', 'warning');
            return null;
        }

        try {
            const selected = await tauriDialog.open({
                filters: [{
                    name: 'JSON Theme Files',
                    extensions: ['json']
                }],
                multiple: false
            });

            if (selected) {
                const themeData = await tauriInvoke('load_theme_from_file', {
                    filePath: selected
                });
                
                this.showNotification('Tema cargado exitosamente', 'success');
                return JSON.parse(themeData);
            }
        } catch (error) {
            console.error('Error loading theme:', error);
            this.showNotification('Error al cargar el tema', 'error');
        }
        
        return null;
    }

    /**
     * Export CSS to a file using native file dialog
     */
    async exportCSSToFile(cssContent, filename = 'theme.css') {
        if (!this.isAvailable) {
            console.warn('Tauri not available, falling back to browser download');
            this.downloadAsFile(cssContent, filename, 'text/css');
            return;
        }

        try {
            const filePath = await tauriDialog.save({
                filters: [{
                    name: 'CSS Files',
                    extensions: ['css']
                }],
                defaultPath: filename
            });

            if (filePath) {
                await tauriInvoke('export_css_file', {
                    cssContent: cssContent,
                    filePath: filePath
                });
                
                this.showNotification('CSS exportado exitosamente', 'success');
            }
        } catch (error) {
            console.error('Error exporting CSS:', error);
            this.showNotification('Error al exportar CSS', 'error');
        }
    }

    /**
     * Copy text to clipboard using Tauri API
     */
    async copyToClipboard(text) {
        if (!this.isAvailable) {
            // Fallback to browser clipboard API
            try {
                await navigator.clipboard.writeText(text);
                this.showNotification('Copiado al portapapeles', 'success');
            } catch (error) {
                console.error('Error copying to clipboard:', error);
                this.showNotification('Error al copiar al portapapeles', 'error');
            }
            return;
        }

        try {
            await tauriClipboard.writeText(text);
            this.showNotification('Copiado al portapapeles', 'success');
        } catch (error) {
            console.error('Error copying to clipboard:', error);
            this.showNotification('Error al copiar al portapapeles', 'error');
        }
    }

    /**
     * Fallback method for browser file download
     */
    downloadAsFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Archivo descargado', 'success');
    }

    /**
     * Show notification to user
     */
    showNotification(message, type = 'info') {
        // Use the existing toast notification system
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        
        if (toast && toastMessage) {
            toastMessage.textContent = message;
            toast.className = `toast ${type}`;
            toast.style.display = 'flex';
            
            setTimeout(() => {
                toast.style.display = 'none';
            }, 3000);
        } else {
            // Fallback to console
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }

    /**
     * Get platform information
     */
    getPlatform() {
        if (!this.isAvailable) {
            return 'web';
        }
        
        // This would need to be implemented in the Rust backend
        return 'desktop';
    }
}

// Create and export singleton instance
export const tauriIntegration = new TauriIntegration();

// Initialize Tauri-specific UI on load
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        if (tauriIntegration.isAvailable) {
            document.body.classList.add('tauri-app');
        }
    });
}
