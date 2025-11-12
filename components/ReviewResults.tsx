
import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { CodeReview, ChatMessage } from '../types';
import { getChatResponse } from '../services/geminiService';
import { LightBulbIcon, ExclamationIcon, ChatIcon, PaperAirplaneIcon, BookOpenIcon, CheckCircleIcon } from './icons';

interface ReviewResultsProps {
    review: CodeReview;
    code: string;
}

const ScoreCircle: React.FC<{ score: number; label: string }> = ({ score, label }) => {
    const color = score > 80 ? 'text-green-400' : score > 60 ? 'text-yellow-400' : 'text-red-400';
    const bgColor = score > 80 ? 'bg-green-400/10' : score > 60 ? 'bg-yellow-400/10' : 'bg-red-400/10';
    return (
        <div className="flex flex-col items-center text-center">
            <div className={`relative w-24 h-24 rounded-full flex items-center justify-center ${bgColor}`}>
                <span className={`text-3xl font-bold ${color}`}>{score}</span>
            </div>
            <span className="mt-2 text-sm font-medium text-gray-300">{label}</span>
        </div>
    );
};


const ReviewResults: React.FC<ReviewResultsProps> = ({ review, code }) => {
    const [activeTab, setActiveTab] = useState('summary');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory]);
    
    const handleChatSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || isChatLoading) return;

        const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: userInput }];
        setChatHistory(newHistory);
        setUserInput('');
        setIsChatLoading(true);

        try {
            const modelResponse = await getChatResponse(chatHistory, code, review, userInput);
            setChatHistory([...newHistory, { role: 'model', text: modelResponse }]);
        } catch (error) {
            setChatHistory([...newHistory, { role: 'model', text: "Sorry, I couldn't get a response. Please try again." }]);
        } finally {
            setIsChatLoading(false);
        }
    }, [userInput, isChatLoading, chatHistory, code, review]);


    const renderContent = () => {
        switch (activeTab) {
            case 'summary':
                return (
                    <div className="space-y-6">
                        <div className="bg-gray-700/50 p-6 rounded-lg">
                            <h3 className="text-lg font-semibold text-blue-400 mb-2">Overall Summary</h3>
                            <p className="text-gray-300">{review.overall_summary}</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 justify-items-center">
                            <ScoreCircle score={review.quality_score.correctness} label="Correctness" />
                            <ScoreCircle score={review.quality_score.efficiency} label="Efficiency" />
                            <ScoreCircle score={review.quality_score.readability} label="Readability" />
                            <ScoreCircle score={review.quality_score.documentation} label="Docs" />
                        </div>
                    </div>
                );
            case 'errors':
                return (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-red-400">Syntax Errors ({review.syntax_errors.length})</h3>
                        {review.syntax_errors.length > 0 ? review.syntax_errors.map((e, i) => (
                             <div key={i} className="bg-red-900/20 p-4 rounded-md border-l-4 border-red-500">
                                <p className="font-mono text-sm text-red-300">L{e.line_number}: {e.error_message}</p>
                                <p className="text-gray-300 mt-1">{e.explanation}</p>
                            </div>
                        )) : <p className="text-gray-400">No syntax errors found.</p>}

                        <h3 className="text-lg font-semibold text-yellow-400 mt-6">Logical Errors ({review.logical_errors.length})</h3>
                        {review.logical_errors.length > 0 ? review.logical_errors.map((e, i) => (
                             <div key={i} className="bg-yellow-900/20 p-4 rounded-md border-l-4 border-yellow-500">
                                <p className="font-mono text-sm text-yellow-300">Around L{e.line_number}: {e.error_message}</p>
                                <p className="text-gray-300 mt-1">{e.explanation}</p>
                            </div>
                        )) : <p className="text-gray-400">No logical errors detected.</p>}
                    </div>
                );
            case 'suggestions':
                return (
                     <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-400">Optimizations ({review.optimizations.length})</h3>
                        {review.optimizations.length > 0 ? review.optimizations.map((o, i) => (
                            <div key={i} className="bg-green-900/20 p-4 rounded-md border-l-4 border-green-500">
                                <p className="font-mono text-sm text-green-300">Around L{o.line_number}: {o.suggestion}</p>
                                <p className="text-gray-300 mt-1">{o.reason}</p>
                            </div>
                        )) : <p className="text-gray-400">No specific optimizations suggested.</p>}

                        <h3 className="text-lg font-semibold text-blue-400 mt-6">Best Practices ({review.best_practices.length})</h3>
                        {review.best_practices.length > 0 ? review.best_practices.map((b, i) => (
                             <div key={i} className="bg-blue-900/20 p-4 rounded-md border-l-4 border-blue-500">
                                <p className="text-gray-300 mt-1">{b.suggestion}</p>
                            </div>
                        )) : <p className="text-gray-400">Code follows best practices well.</p>}
                    </div>
                );
            case 'chat':
                return (
                     <div className="flex flex-col h-[500px] bg-gray-900 rounded-lg">
                        <div ref={chatContainerRef} className="flex-grow p-4 overflow-y-auto space-y-4">
                            {chatHistory.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                                        <p className="whitespace-pre-wrap">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                            {isChatLoading && (
                                 <div className="flex justify-start">
                                    <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-gray-700 text-gray-200">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <form onSubmit={handleChatSubmit} className="p-4 border-t border-gray-700 flex items-center">
                            <input
                                type="text"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                placeholder="Ask about your code..."
                                className="flex-grow bg-gray-800 border border-gray-600 rounded-l-lg p-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                            />
                            <button type="submit" disabled={isChatLoading} className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 p-2 rounded-r-lg">
                                <PaperAirplaneIcon />
                            </button>
                        </form>
                    </div>
                );
        }
    };
    
    const TabButton = ({ id, label, icon }: { id: string, label: string, icon: React.ReactNode }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 border-b-2 ${
                activeTab === id ? 'border-blue-500 text-white' : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
            }`}
        >
            {icon}
            <span>{label}</span>
        </button>
    );

    return (
        <div className="space-y-4">
            <div className="flex items-center border-b border-gray-700">
                <TabButton id="summary" label="Summary" icon={<BookOpenIcon />}/>
                <TabButton id="errors" label="Errors" icon={<ExclamationIcon />}/>
                <TabButton id="suggestions" label="Suggestions" icon={<LightBulbIcon />}/>
                <TabButton id="chat" label="Chat" icon={<ChatIcon />}/>
            </div>
            <div>{renderContent()}</div>
        </div>
    );
};

export default ReviewResults;
