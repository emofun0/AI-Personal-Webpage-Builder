import React, { useRef } from 'react';
import { SparklesIcon } from './icons';

interface ResumeInputProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  setResumeFile: (file: File | null) => void;
  fileName: string | null;
  onGenerate: () => void;
  error: string | null;
}

const ResumeInput: React.FC<ResumeInputProps> = ({ resumeText, setResumeText, setResumeFile, fileName, onGenerate, error }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
        setResumeFile(file);
    } else { // txt, md
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          setResumeText(text);
        };
        reader.readAsText(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 bg-grid-gray-700/[0.2] relative">
       <div className="absolute pointer-events-none inset-0 flex items-center justify-center bg-gray-900 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"></div>
      <div className="w-full max-w-3xl bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-2xl shadow-indigo-500/10 p-8 z-10">
        <h1 className="text-4xl font-bold text-white mb-2 text-center">AI Personal Website Builder</h1>
        <p className="text-gray-400 mb-6 text-center">Paste your resume below and watch AI craft a stunning personal website for you.</p>
        
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste your resume here..."
          className="w-full h-80 p-4 bg-gray-900 border border-gray-600 rounded-lg text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 resize-none font-mono text-sm"
          disabled={!!fileName}
        />
        
        {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
        
        <div className="mt-4 text-center text-gray-400 text-sm">
          Or{' '}
          <button onClick={handleUploadClick} className="text-indigo-400 hover:underline focus:outline-none">
            upload a file
          </button>
          .
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,.md,text/plain,.pdf"
            className="hidden"
          />
          {fileName && (
             <p className="text-xs text-emerald-400 mt-1">
                Uploaded: {fileName}
                <button onClick={() => { setResumeFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="ml-2 text-red-400 hover:underline">[clear]</button>
            </p>
          )}
        </div>

        <button
          onClick={onGenerate}
          className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg text-lg flex items-center justify-center gap-2 transition-transform duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
        >
          <SparklesIcon className="w-6 h-6" />
          Generate Website
        </button>
      </div>
    </div>
  );
};

export default ResumeInput;