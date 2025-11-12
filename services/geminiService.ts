
import { GoogleGenAI, Type } from "@google/genai";
import type { CodeReview, PlagiarismResult, ChatMessage } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const reviewSchema = {
    type: Type.OBJECT,
    properties: {
        syntax_errors: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    line_number: { type: Type.NUMBER },
                    error_message: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                },
                required: ["line_number", "error_message", "explanation"]
            }
        },
        logical_errors: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    line_number: { type: Type.NUMBER },
                    error_message: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                },
                required: ["line_number", "error_message", "explanation"]
            }
        },
        optimizations: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    line_number: { type: Type.NUMBER },
                    suggestion: { type: Type.STRING },
                    reason: { type: Type.STRING }
                },
                required: ["line_number", "suggestion", "reason"]
            }
        },
        best_practices: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    suggestion: { type: Type.STRING }
                },
                 required: ["suggestion"]
            }
        },
        quality_score: {
            type: Type.OBJECT,
            properties: {
                correctness: { type: Type.NUMBER, description: "Score out of 100" },
                efficiency: { type: Type.NUMBER, description: "Score out of 100" },
                readability: { type: Type.NUMBER, description: "Score out of 100" },
                documentation: { type: Type.NUMBER, description: "Score out of 100" },
                overall_score: { type: Type.NUMBER, description: "Score out of 100" }
            },
            required: ["correctness", "efficiency", "readability", "documentation", "overall_score"]
        },
        overall_summary: { type: Type.STRING }
    },
    required: ["syntax_errors", "logical_errors", "optimizations", "best_practices", "quality_score", "overall_summary"]
};


export const reviewCode = async (code: string, language: string): Promise<CodeReview> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: `
                As an expert code reviewer for students, analyze the following ${language} code.
                Provide a detailed review focusing on syntax errors, logical errors, potential optimizations, and adherence to best practices.
                Your goal is to educate the student, so explain everything in simple terms.
                
                Code:
                \`\`\`${language}
                ${code}
                \`\`\`
            `,
            config: {
                responseMimeType: "application/json",
                responseSchema: reviewSchema
            }
        });

        const jsonText = response.text.trim();
        const reviewResult = JSON.parse(jsonText) as CodeReview;
        return reviewResult;

    } catch (error) {
        console.error("Error reviewing code:", error);
        throw new Error("Failed to get code review from AI.");
    }
};

const plagiarismSchema = {
    type: Type.OBJECT,
    properties: {
        similarity_score: { type: Type.NUMBER, description: "A percentage from 0 to 100 representing similarity." },
        explanation: { type: Type.STRING, description: "A detailed explanation of the similarities found, highlighting specific parts of the code."}
    },
    required: ["similarity_score", "explanation"]
};

export const checkPlagiarism = async (code1: string, code2: string, language: string): Promise<PlagiarismResult> => {
    try {
         const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: `
                Analyze the following two pieces of ${language} code for plagiarism.
                Calculate a similarity score and provide a detailed explanation of the similarities, pointing out specific functions, variables, or logic that appear to be copied.
                
                Code 1:
                \`\`\`${language}
                ${code1}
                \`\`\`
                
                Code 2:
                \`\`\`${language}
                ${code2}
                \`\`\`
            `,
             config: {
                responseMimeType: "application/json",
                responseSchema: plagiarismSchema
            }
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as PlagiarismResult;

    } catch (error) {
        console.error("Error checking plagiarism:", error);
        throw new Error("Failed to check plagiarism.");
    }
};


export const getChatResponse = async (history: ChatMessage[], code: string, review: CodeReview, newMessage: string): Promise<string> => {
    const aiChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are a friendly and helpful teaching assistant. Your goal is to help a student understand their code and the review they received.
            Original Code:
            \`\`\`
            ${code}
            \`\`\`
            AI Review Summary: ${review.overall_summary}
            
            Keep your explanations clear, concise, and encouraging.`
        }
    });

    const chatHistory = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));
    
    // Convert to the format expected by the API
    const geminiHistory = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    // The Gemini API expects a specific format. Since we're not using the full chat history feature of the library in this call, we construct the prompt manually.
    let fullPrompt = `Based on the code and review provided, the student asks: "${newMessage}"\n\n`;
    if(history.length > 0) {
        fullPrompt = `Continuing the conversation:\n` + history.map(m => `${m.role}: ${m.text}`).join('\n') + `\nuser: ${newMessage}`;
    }

    try {
        const response = await aiChat.sendMessage({ message: fullPrompt });
        return response.text;
    } catch (error) {
        console.error("Error in chat:", error);
        throw new Error("Failed to get chat response.");
    }
};
