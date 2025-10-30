import React from 'react';

interface LoadingScreenProps {
  message: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col items-center justify-center z-50 text-white">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
      <h2 className="mt-6 text-2xl font-semibold">Building Your Website...</h2>
      <p className="mt-2 text-gray-400">{message}</p>
    </div>
  );
};

export default LoadingScreen;
