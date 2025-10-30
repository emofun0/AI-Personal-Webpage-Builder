import React from 'react';
import { EditIcon, EyeIcon, RefreshCwIcon, PaletteIcon } from './icons';

interface EditorToolbarProps {
  isEditing: boolean;
  setIsEditing: (isEditing: boolean) => void;
  onOpenThemeCustomizer: () => void;
  onStartOver: () => void;
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({ isEditing, setIsEditing, onOpenThemeCustomizer, onStartOver }) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-gray-800/80 backdrop-blur-md text-white p-3 rounded-full shadow-lg z-50 flex items-center gap-4 border border-gray-600">
      <button
        onClick={() => setIsEditing(!isEditing)}
        className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-700 transition-colors"
        title={isEditing ? 'Preview Mode' : 'Edit Mode'}
      >
        {isEditing ? <EyeIcon className="w-5 h-5" /> : <EditIcon className="w-5 h-5" />}
        <span className="hidden sm:inline">{isEditing ? 'Preview' : 'Edit'}</span>
      </button>
      
      <div className="h-6 w-px bg-gray-600"></div>

       <button
        onClick={onOpenThemeCustomizer}
        className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-700 transition-colors"
        title="Customize Theme"
      >
        <PaletteIcon className="w-5 h-5" />
        <span className="hidden sm:inline">Theme</span>
      </button>
      
       <div className="h-6 w-px bg-gray-600"></div>

      <button
        onClick={onStartOver}
        className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-700 transition-colors"
        title="Start Over"
      >
        <RefreshCwIcon className="w-5 h-5" />
        <span className="hidden sm:inline">Start Over</span>
      </button>
    </div>
  );
};

export default EditorToolbar;