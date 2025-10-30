import React, { useState, useCallback } from 'react';
import { WebsiteData, Theme } from './types';
import { THEMES, INITIAL_RESUME } from './constants';
import { parseResumeFromText, parseResumeFromFile } from './services/geminiService';
import ResumeInput from './components/ResumeInput';
import LoadingScreen from './components/LoadingScreen';
import WebsiteDisplay from './components/WebsiteDisplay';
import EditorToolbar from './components/EditorToolbar';
import ThemeCustomizer from './components/ThemeCustomizer';

function App() {
  const [resumeText, setResumeText] = useState<string>(INITIAL_RESUME);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [websiteData, setWebsiteData] = useState<WebsiteData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  const handleGenerateWebsite = useCallback(async () => {
    if (!resumeText.trim() && !resumeFile) {
      setError('Resume content or a file is required.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setWebsiteData(null);

    try {
      let generatedData;
      if (resumeFile) {
        generatedData = await parseResumeFromFile(resumeFile, setLoadingMessage);
      } else {
        generatedData = await parseResumeFromText(resumeText, setLoadingMessage);
      }
      setWebsiteData(generatedData);
      setIsEditing(true); // Automatically enter edit mode after generation
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred while generating the website.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [resumeText, resumeFile]);
  
  const handleStartOver = () => {
    setWebsiteData(null);
    setResumeText(INITIAL_RESUME);
    setResumeFile(null);
    setError(null);
    setIsEditing(false);
  };

  const handleSetResumeText = (text: string) => {
    setResumeText(text);
    if(text) setResumeFile(null);
  }

  const handleSetResumeFile = (file: File | null) => {
    setResumeFile(file);
    if(file) setResumeText('');
  }

  return (
    <div className={`min-h-screen font-sans antialiased ${currentTheme.background}`}>
      {!websiteData && !isLoading && (
        <ResumeInput
          resumeText={resumeText}
          setResumeText={handleSetResumeText}
          setResumeFile={handleSetResumeFile}
          fileName={resumeFile?.name || null}
          onGenerate={handleGenerateWebsite}
          error={error}
        />
      )}
      {isLoading && <LoadingScreen message={loadingMessage} />}
      {websiteData && (
        <>
          <EditorToolbar
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            onOpenThemeCustomizer={() => setIsThemeModalOpen(true)}
            onStartOver={handleStartOver}
          />
          <ThemeCustomizer
            isOpen={isThemeModalOpen}
            onClose={() => setIsThemeModalOpen(false)}
            currentTheme={currentTheme}
            setCurrentTheme={setCurrentTheme}
          />
          <WebsiteDisplay
            data={websiteData}
            setData={setWebsiteData}
            isEditing={isEditing}
            theme={currentTheme}
          />
        </>
      )}
    </div>
  );
}

export default App;