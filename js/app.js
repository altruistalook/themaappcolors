/**
 * Main Application Script
 * 
 * Handles UI interactions, tabs, and initializes the theme manager
 */

// Import the theme manager
import { themeManager } from './theme-manager.js';
import { groupVariablesDynamically, isColorValue } from './ui/variable-grouper.js';
import { tauriIntegration } from './tauri-integration.js';

// Make themeManager available globally for debugging
window.themeManager = themeManager;

// Tab Management
class TabManager {
    constructor() {
        this.activeTab = 'demo';
        this.tabButtons = document.querySelectorAll('.tab-button');
        this.tabPanels = document.querySelectorAll('.tab-panel');
        this.init();
    }

    init() {
        this.tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const tabId = e.target.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });
    }

    switchTab(tabId) {
        this.activeTab = tabId;

        // Update button states
        this.tabButtons.forEach(button => {
            button.classList.remove('active');
            if (button.getAttribute('data-tab') === tabId) {
                button.classList.add('active');
            }
        });

        // Update panel visibility
        this.tabPanels.forEach(panel => {
            panel.classList.remove('active');
            if (panel.id === `${tabId}-tab`) {
                panel.classList.add('active');
            }
        });

        // Update content based on active tab
        if (tabId === 'colors') {
            this.updateColorPalette();
        } else if (tabId === 'variables') {
            this.updateVariablesList();
        }
    }

    updateVariablesList() {
        const currentTheme = themeManager.getCurrentTheme();
        if (!currentTheme || !currentTheme.cssVariables) return;

        const container = document.getElementById('css-variables-list');
        const searchInput = document.getElementById('variable-search');
        
        if (!container) return;

        const renderVariables = (filter = '') => {
            container.innerHTML = '';
            
            const variables = Object.entries(currentTheme.cssVariables);
            const filteredVariables = filter 
                ? variables.filter(([name, value]) => 
                    name.toLowerCase().includes(filter.toLowerCase()) ||
                    value.toLowerCase().includes(filter.toLowerCase())
                  )
                : variables;

            // Group variables dynamically using theme structure
            const groupedVariables = groupVariablesDynamically(
                Object.fromEntries(filteredVariables), 
                currentTheme
            );

            // Render each group using the actual key as title
            Object.entries(groupedVariables).forEach(([groupKey, subgroups]) => {
                if (Object.keys(subgroups).length === 0) return;

                // Create collapsible group container
                const groupContainer = document.createElement('div');
                groupContainer.className = 'variable-group';
                
                // Count total variables in all subgroups
                const totalVars = Object.values(subgroups).reduce((sum, vars) => sum + vars.length, 0);
                
                // Create group header with toggle button
                const groupHeader = document.createElement('div');
                groupHeader.className = 'variable-group-header';
                groupHeader.innerHTML = `
                    <button class="toggle-group" aria-expanded="true">
                        <span class="material-icons toggle-icon">expand_more</span>
                        <h4>${groupKey}</h4>
                        <span class="group-count">${totalVars} variables</span>
                    </button>
                `;
                
                // Create container for subgroups
                const subgroupsContainer = document.createElement('div');
                subgroupsContainer.className = 'subgroups-container';
                
                // Toggle functionality for main group
                const toggleBtn = groupHeader.querySelector('.toggle-group');
                const toggleIcon = groupHeader.querySelector('.toggle-icon');

                toggleBtn.addEventListener('click', () => {
                    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
                    const newIsExpanded = !isExpanded;
                    
                    toggleBtn.setAttribute('aria-expanded', newIsExpanded);
                    
                    if (newIsExpanded) {
                        subgroupsContainer.classList.remove('show');
                    } else {
                        subgroupsContainer.classList.add('show');
                    }
                    
                    toggleIcon.textContent = newIsExpanded ? 'expand_more' : 'chevron_right';
                });

                // Render each subgroup
                Object.entries(subgroups).forEach(([subgroupKey, variables]) => {
                    if (variables.length === 0) return;

                    // Create subgroup container
                    const subgroupContainer = document.createElement('div');
                    subgroupContainer.className = 'variable-subgroup';
                    
                    // Create subgroup header
                    const subgroupHeader = document.createElement('div');
                    subgroupHeader.className = 'variable-subgroup-header';
                    subgroupHeader.innerHTML = `
                        <button class="toggle-subgroup" aria-expanded="true">
                            <span class="material-icons toggle-icon">expand_more</span>
                            <h5>${subgroupKey}</h5>
                            <span class="subgroup-count">${variables.length}</span>
                        </button>
                    `;
                    
                    // Create grid container for variables in this subgroup
                    const gridContainer = document.createElement('div');
                    gridContainer.className = 'variables-grid';
                    
                    // Toggle functionality for subgroup
                    const subToggleBtn = subgroupHeader.querySelector('.toggle-subgroup');
                    const subToggleIcon = subgroupHeader.querySelector('.toggle-icon');

                    subToggleBtn.addEventListener('click', () => {
                        const isExpanded = subToggleBtn.getAttribute('aria-expanded') === 'true';
                        const newIsExpanded = !isExpanded;
                        
                        subToggleBtn.setAttribute('aria-expanded', newIsExpanded);
                        
                        if (newIsExpanded) {
                            gridContainer.classList.remove('show');
                        } else {
                            gridContainer.classList.add('show');
                        }
                        
                        subToggleIcon.textContent = newIsExpanded ? 'expand_more' : 'chevron_right';
                    });

                    // Sort variables within subgroup by name
                    variables.sort(([a], [b]) => a.localeCompare(b));
                    
                    // Render variables in subgroup
                    variables.forEach(([name, value]) => {
                        const item = document.createElement('div');
                        item.className = 'variable-item';
                        
                        // Check if this is a color value
                        const isColor = isColorValue(value);
                        const colorSwatch = isColor ? 
                            `<div class="color-swatch-small" style="background-color: ${value}" title="${value}"></div>` : 
                            '<div class="color-swatch-small no-color"></div>';
                        
                        item.innerHTML = `
                            <div class="variable-info">
                                <div class="variable-name" title="${name}">${name}</div>
                                ${colorSwatch}
                                <div class="variable-value" title="${value}">${value}</div>
                                <button class="copy-btn" data-value="${value}" aria-label="Copiar valor">
                                    <span class="material-icons">content_copy</span>
                                </button>
                            </div>
                        `;

                        // Add copy functionality
                        const copyBtn = item.querySelector('.copy-btn');
                        
                        copyBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            const cssVariable = `${name}: ${value};`;
                            this.copyToClipboard(cssVariable);
                            
                            // Change button state
                            copyBtn.classList.add('copied');
                            copyBtn.innerHTML = '<span class="material-icons">check</span>';
                            
                            // Reset after animation
                            setTimeout(() => {
                                setTimeout(() => {
                                    copyBtn.classList.remove('copied');
                                    copyBtn.innerHTML = '<span class="material-icons">content_copy</span>';
                                }, 200);
                            }, 1500);
                        });

                        gridContainer.appendChild(item);
                    });
                    
                    // Assemble the subgroup
                    subgroupContainer.appendChild(subgroupHeader);
                    subgroupContainer.appendChild(gridContainer);
                    subgroupsContainer.appendChild(subgroupContainer);
                });
                
                // Assemble the main group
                groupContainer.appendChild(groupHeader);
                groupContainer.appendChild(subgroupsContainer);
                container.appendChild(groupContainer);
            });
        };

        // Initial render
        renderVariables();

        // Search functionality
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                renderVariables(e.target.value);
            });
        }
    }

    copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
    }

    showToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create new toast
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);

        // Hide toast after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    addCopyFunctionality(colorItem) {
        const copyBtn = colorItem.querySelector('.copy-btn');
        copyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const cssVariable = copyBtn.getAttribute('data-variable');
            
            navigator.clipboard.writeText(cssVariable).then(() => {
                const icon = copyBtn.querySelector('.material-icons');
                const originalIcon = icon.textContent;
                icon.textContent = 'check';
                copyBtn.classList.add('copied');
                
                this.showToast(`Variable copiada: ${cssVariable}`);
                
                setTimeout(() => {
                    icon.textContent = originalIcon;
                    copyBtn.classList.remove('copied');
                }, 1500);
            }).catch(err => {
                console.error('Error al copiar:', err);
                this.showToast('Error al copiar la variable');
            });
        });
    }

    updateColorPalette() {
        const currentTheme = themeManager.getCurrentTheme();
        if (!currentTheme) return;

        // Usar el nuevo contenedor dinámico
        const dynamicContainer = document.getElementById('dynamic-color-groups');
        if (!dynamicContainer) return;
        
        dynamicContainer.innerHTML = '';

        // Obtener todas las secciones de colores del tema dinámicamente
        const colorSections = Object.keys(currentTheme).filter(key => 
            typeof currentTheme[key] === 'object' && 
            currentTheme[key] !== null && 
            !Array.isArray(currentTheme[key]) &&
            !['variants', 'cssVariables', 'name', 'isDark'].includes(key)
        );

        // Crear grupos para cada sección
        colorSections.forEach(sectionKey => {
            const colorGroup = document.createElement('div');
            colorGroup.className = 'color-group';
            
            // Contar colores base de esta sección
            const baseColorsCount = Object.keys(currentTheme[sectionKey]).length;
            
            // Contar TODAS las variantes de esta sección
            const totalVariantsCount = currentTheme.variants ? 
                Object.keys(currentTheme.variants).filter(variantName => 
                    variantName.startsWith(`${sectionKey}-`)
                ).length : 0;
            
            // Total = colores base + variantes
            const totalCount = baseColorsCount + totalVariantsCount;
            
            // Título del grupo con toggle y conteo total
            const groupTitle = document.createElement('h4');
            groupTitle.className = 'color-group-title';
            groupTitle.innerHTML = `
                <span class="material-icons toggle-icon">chevron_right</span>
                ${sectionKey}
                <span class="group-count">${totalCount} variables</span>
            `;
            
            // Funcionalidad de toggle para el grupo principal
            groupTitle.addEventListener('click', () => {
                const isExpanded = groupTitle.classList.contains('expanded');
                groupTitle.classList.toggle('expanded');
                subgroupsContainer.classList.toggle('show');
            });

            colorGroup.appendChild(groupTitle);
            
            // Contenedor para todos los subgrupos
            const subgroupsContainer = document.createElement('div');
            subgroupsContainer.className = 'subgroups-container';
            
            // Crear subgrupo para cada color base
            Object.entries(currentTheme[sectionKey]).forEach(([colorName, colorValue]) => {
                // Subgrupo para el color base
                const subgroup = document.createElement('div');
                subgroup.className = 'color-subgroup';
                
                // Contar variantes para este color específico
                const colorVariants = currentTheme.variants ? 
                    Object.entries(currentTheme.variants).filter(([variantName]) => 
                        variantName.startsWith(`${sectionKey}-${colorName}-`)
                    ) : [];
                
                // Título del subgrupo
                const subgroupTitle = document.createElement('h5');
                subgroupTitle.className = 'color-subgroup-title';
                subgroupTitle.innerHTML = `
                    <span class="material-icons toggle-icon">chevron_right</span>
                    ${colorName}
                    <span class="subgroup-count">${colorVariants.length + 1} colores</span>
                `;
                
                // Toggle para subgrupo
                subgroupTitle.addEventListener('click', () => {
                    const isExpanded = subgroupTitle.classList.contains('expanded');
                    const toggleIcon = subgroupTitle.querySelector('.toggle-icon');
                    
                    subgroupTitle.classList.toggle('expanded');
                    subgroupGrid.classList.toggle('show');
                    
                    // Update icon based on new state
                    if (isExpanded) {
                        toggleIcon.textContent = 'chevron_right';
                    } else {
                        toggleIcon.textContent = 'expand_more';
                    }
                });
                
                subgroup.appendChild(subgroupTitle);
                
                // Grid para este subgrupo
                const subgroupGrid = document.createElement('div');
                subgroupGrid.className = 'color-grid';
                
                // Agregar color base
                const baseColorItem = document.createElement('div');
                baseColorItem.className = 'color-item';
                baseColorItem.innerHTML = `
                    <div class="color-swatch" style="background-color: ${colorValue}"></div>
                    <div class="color-info">
                        <div class="color-name">${colorName}</div>
                        <div class="color-value">${colorValue}</div>
                        <button class="copy-btn" data-variable="var(--${sectionKey}-${colorName})" title="Copiar variable CSS">
                            <span class="material-icons">content_copy</span>
                        </button>
                    </div>
                `;
                
                // Agregar funcionalidad de copia al color base
                this.addCopyFunctionality(baseColorItem);
                subgroupGrid.appendChild(baseColorItem);
                
                // Agregar variantes de este color
                colorVariants.forEach(([variantName, variantValue]) => {
                    // Formar el nombre correctamente: Primary-10, Primary-20, etc.
                    const variantSuffix = variantName.replace(`${sectionKey}-${colorName}-`, '');
                    const displayName = `${colorName}-${variantSuffix}`;
                    
                    const variantItem = document.createElement('div');
                    variantItem.className = 'color-item';
                    variantItem.innerHTML = `
                        <div class="color-swatch" style="background-color: ${variantValue}"></div>
                        <div class="color-info">
                            <div class="color-name">${displayName}</div>
                            <div class="color-value">${variantValue}</div>
                            <button class="copy-btn" data-variable="var(--${variantName})" title="Copiar variable CSS">
                                <span class="material-icons">content_copy</span>
                            </button>
                        </div>
                    `;
                    
                    this.addCopyFunctionality(variantItem);
                    subgroupGrid.appendChild(variantItem);
                });
                
                subgroup.appendChild(subgroupGrid);
                subgroupsContainer.appendChild(subgroup);
            });
            
            colorGroup.appendChild(subgroupsContainer);
            dynamicContainer.appendChild(colorGroup);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme manager
    themeManager.init('light');
    
    // Initialize tab manager
    const tabManager = new TabManager();
    
    // Get DOM elements
    const themeSelect = document.getElementById('theme-select');
    
    // Populate theme selector
    function populateThemeSelector() {
        const themes = themeManager.getAvailableThemes();
        
        // Clear existing options
        themeSelect.innerHTML = '';
        
        // Add theme options
        themes.forEach(theme => {
            const option = document.createElement('option');
            option.value = theme.id;
            option.textContent = theme.name;
            themeSelect.appendChild(option);
        });
        
        // Set the current theme as selected
        const currentTheme = themeManager.currentTheme;
        if (currentTheme) {
            themeSelect.value = currentTheme;
        }
    }
    
    // Handle theme change
    function handleThemeChange(event) {
        const themeId = event.target.value;
        themeManager.setTheme(themeId);
    }
    
    // Event listeners
    themeSelect.addEventListener('change', handleThemeChange);
    
    // Populate theme selector on initialization
    populateThemeSelector();
    
    // Listen for theme changes to update the UI
    document.addEventListener('themeChanged', (event) => {
        const { themeId, theme } = event.detail;
        themeSelect.value = themeId;
        
        // Update any other UI elements that need to reflect theme changes
        if (theme) {
            updateThemeDependentUI(theme);
        }
        
        // Update color palette and variables if those tabs are active
        if (tabManager.activeTab === 'colors') {
            tabManager.updateColorPalette();
        } else if (tabManager.activeTab === 'variables') {
            tabManager.updateVariablesList();
        }
    });
    
    // Function to update UI elements that depend on the current theme
    function updateThemeDependentUI(theme) {
        // Validate theme exists
        if (!theme) {
            console.warn('No theme provided to updateThemeDependentUI');
            return;
        }
        
        // Update body class safely
        try {
            document.body.className = theme.isDark ? 'dark-theme' : 'light-theme';
        } catch (error) {
            console.warn('Error updating theme-dependent UI:', error);
        }
    }
    
    // Initial UI update with validation
    setTimeout(() => {
        const initialTheme = themeManager.getCurrentTheme();
        if (initialTheme) {
            updateThemeDependentUI(initialTheme);
        }
    }, 100);
    
    // Example of how to add a theme dynamically - Fixed
    function addCustomTheme() {
        const customTheme = {
            name: 'Midnight',
            isDark: true,
            baseColors: {
                primary: '#9b59b6',
                secondary: '#3498db',
                accent: '#e74c3c',
                neutral: '#95a5a6',
                background: '#1a1a2e'
            },
            text: {
                primary: '#ecf0f1',
                secondary: '#bdc3c7',
                onPrimary: '#ffffff',
                onSecondary: '#ffffff',
                onAccent: '#ffffff'
            },
            bg: {
                primary: '#1a1a2e',
                secondary: '#16213e',
                card: '#0f3460'
            },
            borders: {
                default: '#2d4059',
                light: '#3d5069'
            },
            shadows: {
                default: 'rgba(0, 0, 0, 0.3)'
            }
        };
        
        try {
            // Add the theme definition first
            themeManager.setThemeDefinition('midnight', customTheme);
            
            // Update the theme selector
            populateThemeSelector();
            
            // Switch to the new theme
            themeManager.setTheme('midnight');
        } catch (error) {
            console.error('Error adding custom theme:', error);
        }
    }
    
    // Add a button to demonstrate adding a theme dynamically
    const addThemeBtn = document.createElement('button');
    addThemeBtn.textContent = 'Add Midnight Theme';
    addThemeBtn.className = 'btn secondary';
    addThemeBtn.style.marginLeft = '10px';
    addThemeBtn.addEventListener('click', addCustomTheme);

    // Find the theme selector container and append the button
    const themeContainer = themeSelect.parentElement;
    if (themeContainer) {
        themeContainer.appendChild(addThemeBtn);
    }

    // Make tabManager available globally for debugging
    window.tabManager = tabManager;

    // Export and Share Functionality
    class ExportManager {
        constructor(themeManager) {
            this.themeManager = themeManager;
            this.toast = document.getElementById('toast');
            this.toastMessage = document.getElementById('toast-message');
            this.modal = document.getElementById('export-modal');
            this.modalContent = document.getElementById('modal-content');
            this.setupEventListeners();
        }

        setupEventListeners() {
            // Export buttons
            document.getElementById('export-css')?.addEventListener('click', () => this.exportTheme('css'));
            document.getElementById('export-json')?.addEventListener('click', () => this.exportTheme('json'));
            document.getElementById('share-theme')?.addEventListener('click', () => this.shareTheme());

            // Load theme button (Tauri only)
            document.getElementById('load-theme')?.addEventListener('click', () => this.loadTheme());
            
            // Modal close button
            const closeButton = this.modal?.querySelector('.modal-close');
            if (closeButton) {
                closeButton.addEventListener('click', () => this.closeModal());
            }
            
            // Close modal when clicking outside
            window.addEventListener('click', (e) => {
                if (e.target === this.modal) {
                    this.closeModal();
                }
            });
        }

        showToast(message) {
            this.toastMessage.textContent = message;
            this.toast.classList.add('show');
            
            setTimeout(() => {
                this.toast.classList.remove('show');
            }, 3000);
        }

        showModal(title, content) {
            const titleElement = this.modal.querySelector('#modal-title');
            if (titleElement) titleElement.textContent = title;
            
            this.modalContent.innerHTML = content;
            this.modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }

        closeModal() {
            this.modal.style.display = 'none';
            document.body.style.overflow = '';
        }

        copyToClipboard(text) {
            if (!text || text.trim() === '') {
                console.error('No content to copy');
                this.showToast('Error: No hay contenido para copiar');
                return;
            }

            if (navigator.clipboard) {
                navigator.clipboard.writeText(text).then(() => {
                    this.showToast('¡Copiado al portapapeles!');
                }).catch(err => {
                    console.error('Error al copiar:', err);
                    this.showToast('Error al copiar al portapapeles');
                });
            } else {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = text;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                this.showToast('¡Copiado al portapapeles!');
            }
        }

        exportTheme(format) {
            const theme = this.themeManager.getCurrentTheme();
            const themeName = theme.name || 'custom-theme';

            if (format === 'css') {
                const title = `Exportar Tema: ${themeName}.css`;
                const cssContent = this.generateCSSExport(theme);
                
                const modalContent = `
                    <div class="export-actions">
                        <button class="copy-code export-btn">
                            <span class="material-icons">content_copy</span>
                            Copiar CSS
                        </button>
                        <button class="download-file export-btn">
                            <span class="material-icons">file_download</span>
                            Descargar CSS
                        </button>
                    </div>
                    <div class="code-formatter">${this.formatCSSWithSyntaxHighlight(cssContent)}</div>
                `;
                
                this.showModal(title, modalContent);
                this.setupModalButtonsWithData(cssContent, `${themeName}.css`, 'text/css');
                
            } else if (format === 'json') {
                const title = `Exportar Tema: ${themeName}.json`;
                const exportData = this.generateJSONExport(theme);
                const jsonString = JSON.stringify(exportData, null, 2);
                
                const modalContent = `
                    <div class="export-actions">
                        <button class="copy-code export-btn">
                            <span class="material-icons">content_copy</span>
                            Copiar JSON
                        </button>
                        <button class="download-file export-btn">
                            <span class="material-icons">file_download</span>
                            Descargar JSON
                        </button>
                    </div>
                    <div class="json-formatter"><pre>${this.formatJsonWithSyntaxHighlight(exportData)}</pre></div>
                `;
                
                this.showModal(title, modalContent);
                this.setupModalButtonsWithData(jsonString, `${themeName}.json`, 'application/json');
            }
        }

        setupModalButtonsWithData(content, filename, type) {
            setTimeout(() => {
                // Copy button
                const copyButton = this.modalContent.querySelector('.copy-code');
                if (copyButton) {
                    copyButton.addEventListener('click', (e) => {
                        e.preventDefault();
                        console.log('Content to copy length:', content.length);
                        // Use Tauri integration for clipboard
                        tauriIntegration.copyToClipboard(content);
                    });
                }

                // Download button
                const downloadButton = this.modalContent.querySelector('.download-file');
                if (downloadButton) {
                    downloadButton.addEventListener('click', (e) => {
                        e.preventDefault();
                        // Use Tauri integration for file saving
                        if (tauriIntegration.isAvailable) {
                            if (type === 'text/css') {
                                tauriIntegration.exportCSSToFile(content, filename);
                            } else {
                                // For JSON files, use the theme save functionality
                                const themeData = JSON.parse(content);
                                tauriIntegration.saveThemeToFile(themeData);
                            }
                        } else {
                            // Fallback to browser download
                            let userFilename = prompt('Introduce el nombre del archivo para descargar:', filename);
                            if (!userFilename || !userFilename.trim()) {
                                userFilename = filename;
                            }
                            this.downloadFile(content, userFilename, type);
                        }
                    });
                }
            }, 100);
        }

        downloadFile(content, filename, type) {
            if (!content || content.trim() === '') {
                console.error('No content to download');
                this.showToast('Error: No hay contenido para descargar');
                return;
            }

            try {
                const blob = new Blob([content], { type: type });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                this.showToast('¡ Fichero exportado !' );
            } catch (error) {
                console.error('Error downloading file:', error);
                this.showToast('Error al descargar el archivo');
            }
        }

        generateCSSExport(theme) {
            let css = `/* ${theme.name} Theme */\n:root {\n`;
            
            // Use the cssVariables directly from the theme
            if (theme.cssVariables) {
                Object.entries(theme.cssVariables).forEach(([key, value]) => {
                    css += `  ${key}: ${value};\n`;
                });
            }
            
            css += '}\n';
            return css;
        }

        generateJSONExport(theme) {
            console.log('Theme for export:', theme);
            
            const exportData = {
                name: theme.name || 'Custom Theme',
                isDark: theme.isDark || false,
                variables: theme.cssVariables || {},
                baseColors: theme.baseColors || {},
                metadata: {
                    exportedAt: new Date().toISOString(),
                    version: '1.0',
                    generatedBy: 'Dynamic Theme Studio'
                }
            };
            
            console.log('Export data:', exportData);
            return exportData;
        }

        shareTheme() {
            const theme = this.themeManager.getCurrentTheme();
            const themeData = {
                name: theme.name,
                variables: theme.variables
            };
            
            const shareableLink = `${window.location.origin}${window.location.pathname}?theme=${encodeURIComponent(JSON.stringify(themeData))}`;
            
            if (navigator.share) {
                navigator.share({
                    title: `Compartir tema: ${theme.name}`,
                    text: 'Mira este tema que he creado',
                    url: shareableLink
                }).catch(console.error);
            } else {
                this.showModal(
                    'Compartir Tema',
                    `
                    <p>Comparte este enlace para que otros puedan usar tu tema:</p>
                    <div class="code-block">${shareableLink}</div>
                    <button class="copy-code" data-content="${shareableLink}">
                        <span class="material-icons">content_copy</span>
                        Copiar enlace
                    </button>
                    `
                );
                
                // Set up copy button
                const copyButton = this.modalContent.querySelector('.copy-code');
                if (copyButton) {
                    copyButton.addEventListener('click', (e) => {
                        this.copyToClipboard(shareableLink);
                    });
                }
            }
        }

        async loadTheme() {
            if (!tauriIntegration.isAvailable) {
                this.showToast('Carga de temas solo disponible en la aplicación de escritorio');
                return;
            }

            try {
                const themeData = await tauriIntegration.loadThemeFromFile();
                if (themeData) {
                    // Apply the loaded theme
                    const themeId = themeData.name?.toLowerCase().replace(/\s+/g, '-') || 'loaded-theme';
                    this.themeManager.setThemeDefinition(themeId, themeData);
                    this.themeManager.setTheme(themeId);

                    // Update the theme selector
                    const themeSelect = document.getElementById('theme-select');
                    if (themeSelect) {
                        // Add option if it doesn't exist
                        let option = themeSelect.querySelector(`option[value="${themeId}"]`);
                        if (!option) {
                            option = document.createElement('option');
                            option.value = themeId;
                            option.textContent = themeData.name || 'Tema Cargado';
                            themeSelect.appendChild(option);
                        }
                        themeSelect.value = themeId;
                    }

                    this.showToast(`Tema "${themeData.name || 'Sin nombre'}" cargado exitosamente`);
                }
            } catch (error) {
                console.error('Error loading theme:', error);
                this.showToast('Error al cargar el tema');
            }
        }

        formatJsonWithSyntaxHighlight(obj, indent = 0) {
            const indentStr = '  '.repeat(indent);
            const nextIndentStr = '  '.repeat(indent + 1);
            
            if (typeof obj === 'string') {
                return `<span class="json-string">"${obj}"</span>`;
            }
            
            if (typeof obj === 'number') {
                return `<span class="json-number">${obj}</span>`;
            }
            
            if (typeof obj === 'boolean') {
                return `<span class="json-boolean">${obj}</span>`;
            }
            
            if (obj === null) {
                return `<span class="json-null">null</span>`;
            }
            
            if (Array.isArray(obj)) {
                if (obj.length === 0) return '<span class="json-bracket">[]</span>';
                
                const items = obj.map(item => 
                    `${nextIndentStr}${this.formatJsonWithSyntaxHighlight(item, indent + 1)}`
                ).join('<span class="json-comma">,</span>\n');
                
                return `<span class="json-bracket">[</span>\n${items}\n${indentStr}<span class="json-bracket">]</span>`;
            }
            
            if (typeof obj === 'object') {
                const keys = Object.keys(obj);
                if (keys.length === 0) return '<span class="json-bracket">{}</span>';
                
                const items = keys.map(key => {
                    const value = this.formatJsonWithSyntaxHighlight(obj[key], indent + 1);
                    return `${nextIndentStr}<span class="json-key">"${key}"</span><span class="json-bracket">:</span> ${value}`;
                }).join('<span class="json-comma">,</span>\n');
                
                return `<span class="json-bracket">{</span>\n${items}\n${indentStr}<span class="json-bracket">]</span>`;
            }
            
            return String(obj);
        }

        formatCSSWithSyntaxHighlight(css) {
            return css
                .replace(/\/\*([^*]|\*(?!\/))*\*\//g, '<span class="css-comment">$&</span>')
                .replace(/(--[a-zA-Z0-9-]+):/g, '<span class="css-variable">$1</span>:')
                .replace(/([a-zA-Z-]+):/g, '<span class="css-property">$1</span>:')
                .replace(/(#[0-9a-fA-F]{3,8})/g, '<span class="css-color">$1</span>')
                .replace(/([{}])/g, '<span class="css-bracket">$1</span>')
                .replace(/(:root)/g, '<span class="css-selector">$1</span>');
        }

        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        unescapeHtml(text) {
            const div = document.createElement('div');
            div.innerHTML = text;
            return div.textContent || div.innerText || '';
        }
    }

    // Initialize Export Manager
    const exportManager = new ExportManager(themeManager);
    
    // Make available globally for debugging
    window.exportManager = exportManager;
});

// Example of how to use the theme manager programmatically
window.demoThemes = {
    addCustomTheme: function(name, colors) {
        const themeId = name.toLowerCase().replace(/\s+/g, '-');
        const newTheme = {
            name: name,
            isDark: true,
            baseColors: colors.baseColors || colors,
            text: colors.text || {
                primary: '#ffffff',
                secondary: '#cccccc'
            },
            backgrounds: colors.backgrounds || {
                primary: '#000000',
                secondary: '#111111',
                card: '#222222'
            }
        };
        
        themeManager.setThemeDefinition(themeId, newTheme);
        themeManager.setTheme(themeId);
        
        return `Added and switched to theme: ${name}`;
    },
    
    getCurrentTheme: function() {
        return themeManager.getCurrentTheme();
    },
    
    listThemes: function() {
        return themeManager.getAvailableThemes();
    }
};

// Export for other modules if needed
export { themeManager };
