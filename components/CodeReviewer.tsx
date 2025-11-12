
import React, { useState, useCallback } from 'react';
import { reviewCode } from '../services/geminiService';
import type { CodeReview } from '../types';
import ReviewResults from './ReviewResults';
import { LANGUAGES, INITIAL_CODE } from '../constants';
import { SparklesIcon } from './icons';

const CodeReviewer: React.FC = () => {
    const [code, setCode] = useState<string>(INITIAL_CODE);
    const [language, setLanguage] = useState<string>(LANGUAGES[0].value);
    const [review, setReview] = useState<CodeReview | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleReview = useCallback(async () => {
        if (!code.trim()) {
            setError("Code cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setReview(null);
        try {
            const result = await reviewCode(code, language);
            setReview(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [code, language]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-100">Code Input</h2>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-auto p-2.5"
                    >
                        {LANGUAGES.map(lang => (
                            <option key={lang.value} value={lang.value}>{lang.label}</option>
                        ))}
                    </select>
                </div>
                <div className="flex-grow relative">
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder={`Paste your ${language} code here...`}
                        className="w-full h-96 min-h-[400px] p-4 bg-gray-900 text-gray-200 border border-gray-700 rounded-md font-fira-code text-sm resize-y focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                <button
                    onClick={handleReview}
                    disabled={isLoading}
                    className="mt-4 w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300"
                >
                    {isLoading ? (
                         <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analyzing...
                         </>
                    ) : (
                        <>
                           <SparklesIcon />
                           Review Code
                        </>
                    )}
                </button>
            </div>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 overflow-y-auto max-h-[80vh]">
                <h2 className="text-xl font-bold text-gray-100 mb-4 sticky top-0 bg-gray-800 py-2">Review Results</h2>
                {isLoading && (
                    <div className="flex flex-col items-center justify-center h-full">
                        <div className="text-center">
                             <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-blue-500 mx-auto"></div>
                             <p className="text-lg mt-4 text-gray-300">Our AI is analyzing your code...</p>
                             <p className="text-sm text-gray-500">This might take a moment.</p>
                        </div>
                    </div>
                )}
                {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-md">{error}</div>}
                {review ? <ReviewResults review={review} code={code} /> : !isLoading && (
                     <div className="flex items-center justify-center h-full text-center text-gray-500">
                        <p>Submit your code to see the AI-powered review.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CodeReviewer;
