
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { GeminiIcon } from './Icons';

const LoginPage: React.FC = () => {
  const { login } = useAuth();

  return (
    <div className="flex items-center justify-center h-screen bg-gpt-darker text-white">
      <div className="text-center p-8 bg-gpt-dark rounded-lg shadow-xl">
        <div className="mx-auto mb-6 h-16 w-16 text-white">
          <GeminiIcon />
        </div>
        <h1 className="text-3xl font-bold mb-2">Welcome to Gemini Chat</h1>
        <p className="text-gray-400 mb-8">
          A ChatGPT clone powered by Google's Gemini API.
        </p>
        <button
          onClick={login}
          className="w-full bg-gpt-accent hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
        >
          Sign In as Demo User
        </button>
         <p className="text-xs text-gray-500 mt-6">
            This is a demo application. No real authentication is performed.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
