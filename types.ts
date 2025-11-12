
export interface CodeError {
    line_number: number;
    error_message: string;
    explanation: string;
}

export interface OptimizationSuggestion {
    line_number: number;
    suggestion: string;
    reason: string;
}

export interface BestPractice {
    suggestion: string;
}

export interface QualityScore {
    correctness: number;
    efficiency: number;
    readability: number;
    documentation: number;
    overall_score: number;
}

export interface CodeReview {
    syntax_errors: CodeError[];
    logical_errors: CodeError[];
    optimizations: OptimizationSuggestion[];
    best_practices: BestPractice[];
    quality_score: QualityScore;
    overall_summary: string;
}

export interface PlagiarismResult {
    similarity_score: number;
    explanation: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}
