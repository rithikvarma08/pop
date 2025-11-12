
export const LANGUAGES = [
    { value: 'python', label: 'Python' },
    { value: 'c', label: 'C' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
];

export const MOCK_DASHBOARD_DATA = {
    progress: [
        { name: 'Week 1', score: 65 },
        { name: 'Week 2', score: 72 },
        { name: 'Week 3', score: 70 },
        { name: 'Week 4', score: 78 },
        { name: 'Week 5', score: 85 },
        { name: 'Week 6', score: 91 },
    ],
    commonMistakes: [
        { name: 'Logic Error', value: 400 },
        { name: 'Syntax Error', value: 300 },
        { name: 'Inefficient Code', value: 250 },
        { name: 'Poor Readability', value: 200 },
        { name: 'No Docs', value: 150 },
    ],
};

export const INITIAL_CODE = `def factorial(n):
    # This function calculates factorial
    if n == 0:
        return 1
    else:
        # A non-optimized recursive call
        return n * factorial(n-1)

num = 5
print("Factorial of", num, "is", factorial(num))

# Example with a potential logical error
# What if num is negative?
`;
