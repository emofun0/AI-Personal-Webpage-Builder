import React from 'react';
import { Theme } from '../types';
import { THEMES, CUSTOM_COLORS, THEME_MODES } from '../constants';
import { XIcon } from './icons';

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: Theme;
  setCurrentTheme: (theme: Theme) => void;
}

const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ isOpen, onClose, currentTheme, setCurrentTheme }) => {
    if (!isOpen) return null;

    const handleCustomThemeSelect = (colorName: string, modeName: 'light' | 'dark') => {
        const color = CUSTOM_COLORS.find(c => c.name === colorName);
        const mode = THEME_MODES[modeName];
        if (!color || !mode) return;

        const newTheme: Theme = {
            name: `${color.name} ${mode.nameSuffix}`,
            primary: color.primary,
            accent: modeName === 'dark' ? color.accentDark : color.accentLight,
            ...mode
        };
        setCurrentTheme(newTheme);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl text-white relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white">
                    <XIcon className="w-6 h-6" />
                </button>
                <h3 className="text-2xl font-bold mb-6">Customize Theme</h3>
                
                <div className="mb-8">
                    <h4 className="text-lg font-semibold text-gray-300 mb-3">Presets</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {THEMES.map(theme => (
                            <button key={theme.name} onClick={() => setCurrentTheme(theme)} className={`p-4 rounded-lg text-left border-2 ${currentTheme.name === theme.name ? 'border-indigo-500' : 'border-gray-700'} ${theme.background} transition-all`}>
                                <span className={`font-bold ${theme.textPrimary}`}>{theme.name}</span>
                                <div className="flex gap-1 mt-2">
                                    <div className={`w-4 h-4 rounded-full ${theme.primary}`}></div>
                                    <div className={`w-4 h-4 rounded-full ${theme.secondary}`}></div>
                                    <div className={`w-4 h-4 rounded-full ${theme.accent.startsWith('text-') ? 'bg-current' : theme.accent}`}></div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <h4 className="text-lg font-semibold text-gray-300 mb-3">Create Your Own</h4>
                    <div className="bg-gray-900/50 p-4 rounded-lg">
                        <div className="mb-4">
                             <p className="text-sm text-gray-400 mb-2">1. Choose a primary color:</p>
                             <div className="flex flex-wrap gap-3">
                                {CUSTOM_COLORS.map(color => (
                                    <button key={color.name} onClick={() => handleCustomThemeSelect(color.name, currentTheme.background.includes('900') ? 'dark' : 'light')} className={`w-8 h-8 rounded-full ${color.primary} border-2 ${currentTheme.primary === color.primary ? 'border-white' : 'border-transparent'}`} title={color.name}></button>
                                ))}
                             </div>
                        </div>
                        <div>
                             <p className="text-sm text-gray-400 mb-2">2. Choose a mode:</p>
                             <div className="flex gap-4">
                                <button onClick={() => handleCustomThemeSelect(CUSTOM_COLORS.find(c => c.primary === currentTheme.primary)?.name || 'Indigo', 'light')} className={`px-4 py-2 rounded-md font-semibold ${!currentTheme.background.includes('900') ? 'bg-white text-black' : 'bg-gray-700'}`}>Light</button>
                                <button onClick={() => handleCustomThemeSelect(CUSTOM_COLORS.find(c => c.primary === currentTheme.primary)?.name || 'Indigo', 'dark')} className={`px-4 py-2 rounded-md font-semibold ${currentTheme.background.includes('900') ? 'bg-indigo-600 text-white' : 'bg-gray-700'}`}>Dark</button>
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ThemeCustomizer;
