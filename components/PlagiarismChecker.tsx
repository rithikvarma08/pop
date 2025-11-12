
import React, { useState, useCallback } from 'react';
import { checkPlagiarism } from '../services/geminiService';
import type { PlagiarismResult } from '../types';
import { LANGUAGES } from '../constants';
import { DocumentSearchIcon } from './icons';

const PlagiarismChecker: React.FC = () => {
    const [code1, setCode1] = useState<string>('// Paste the first code snippet here');
    const [code2, setCode2] = useState<string>('// Paste the second code snippet here');
    const [language, setLanguage] = useState<string>(LANGUAGES[0].value);
    const [result, setResult] = useState<PlagiarismResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleCheck = useCallback(async () => {
        if (!code1.trim() || !code2.trim()) {
            setError("Both code snippets must be provided.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const plagiarismResult = await checkPlagiarism(code1, code2, language);
            setResult(plagiarismResult);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [code1, code2, language]);

    const scoreColor = result && result.similarity_score > 75 ? 'text-red-400' : result && result.similarity_score > 40 ? 'text-yellow-400' : 'text-green-400';

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="text-center">
                <h1 className="text-3xl font-bold">Plagiarism Checker</h1>
                <p className="text-gray-400 mt-2">Compare two code snippets to check for similarities.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-800 rounded-lg shadow-lg p-4">
                     <h3 className="font-semibold mb-2">Code Snippet 1</h3>
                     <textarea
                        value={code1}
                        onChange={(e) => setCode1(e.target.value)}
                        className="w-full h-64 p-3 bg-gray-900 text-gray-200 border border-gray-700 rounded-md font-fira-code text-sm resize-y focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                 <div className="bg-gray-800 rounded-lg shadow-lg p-4">
                     <h3 className="font-semibold mb-2">Code Snippet 2</h3>
                     <textarea
                        value={code2}
                        onChange={(e) => setCode2(e.target.value)}
                        className="w-full h-64 p-3 bg-gray-900 text-gray-200 border border-gray-700 rounded-md font-fira-code text-sm resize-y focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 bg-gray-800 p-4 rounded-lg shadow-lg">
                <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full sm:w-auto p-2.5"
                >
                    {LANGUAGES.map(lang => (
                        <option key={lang.value} value={lang.value}>{lang.label}</option>
                    ))}
                </select>
                <button
                    onClick={handleCheck}
                    disabled={isLoading}
                    className="w-full sm:w-auto flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-2.5 px-6 rounded-lg transition duration-300"
                >
                    {isLoading ? 'Checking...' : (
                        <>
                            <DocumentSearchIcon />
                            <span className="ml-2">Check for Plagiarism</span>
                        </>
                    )}
                </button>
            </div>
            
            {isLoading && (
                 <div className="text-center p-6 bg-gray-800 rounded-lg shadow-lg">
                    <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-300">Comparing snippets...</p>
                 </div>
            )}
            {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-md">{error}</div>}
            {result && (
                <div className="bg-gray-800 rounded-lg shadow-lg p-6">
                     <h2 className="text-xl font-bold mb-4">Plagiarism Report</h2>
                     <div className="text-center mb-6">
                        <p className="text-gray-400 text-lg">Similarity Score</p>
                        <p className={`text-6xl font-bold ${scoreColor}`}>{result.similarity_score.toFixed(2)}%</p>
                     </div>
                     <div>
                        <h3 className="font-semibold text-blue-400 mb-2">Explanation</h3>
                        <p className="text-gray-300 whitespace-pre-wrap">{result.explanation}</p>
                     </div>
                </div>
            )}
        </div>
    );
};

export default PlagiarismChecker;
