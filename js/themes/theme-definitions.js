/**
 * Theme definitions and configuration
 */

// Base theme structure with 5 base colors
export const themeDefinitions = {
    light: {
        name: 'Light',
        isDark: false,
        baseColors: {
            primary: '#ffffff',
            secondary: '#1036bfff',
            accent: '#151e47ff',
            neutral: '#474e4f',
            windows: '#9b9999'
        },
        text: {
            primary: '#000000',
            secondary: '#ffff',
            accent: '#ffffff',
            neutral: '#777676',
            windows: '#000000'
        }
 
    },
    dark: {
        name: 'Dark',
        isDark: true,
        baseColors: {
            primary: '#040404',
            secondary: '#ffa705ff',
            accent: '#a57233ff',
            neutral: '#7f8c8d',
            windows: '#ffffffff'
        },
        text: {
            primary: '#ecf0f1',
            secondary: '#000000',
            accent: '#ffffff',
            neutral: '#000000',
            windows: '#0b0b0b'
        }

    },
    ocean: {
        name: 'Ocean',
        isDark: true,
        baseColors: {
            primary: '#183512ff',
            secondary: '#96c855ff',
            accent: '#000000ff',
            neutral: '#7f8c8d',
            windows: '#ffffffff'
        },
        text: {
            primary: '#ecf0f1',
            secondary: '#000000',
            accent: '#e1dedeff',
            neutral: '#ffffffff',
            windows: '#3f5e53ff'
        }

    },
    forest: {
        name: 'Forest',
        isDark: false,
        baseColors: {
            primary: '#27ae60',
            secondary: '#2ecc71',
            accent: '#e67e22',
            neutral: '#95a5a6',
            windows: '#f1f8f1'
        },
        text: {
            primary: '#2c3e50',
            secondary: '#34495e',
            accent: '#ffffff',
            neutral: '#ffffff',
            windows: '#ffffff'
        }

    }
};
