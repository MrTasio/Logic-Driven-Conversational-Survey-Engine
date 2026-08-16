/**
 * SurveyEngine.js
 * A logic-first interpreter for complex market research surveys.
 * Demonstrates: State management, Dynamic Piping, Conditional Routing, and Validation.
 */

class SurveyEngine {
    constructor(data) {
        this.data = data;
        this.responses = {};
        this.currentQuestionIndex = 0;
        this.history = [];
        this.isComplete = false;
    }

    getCurrentQuestion() {
        return this.data.questions[this.currentQuestionIndex];
    }

    /**
     * Replaces placeholders like {{name}} with values from previous responses.
     * This is known as "Piping" in Market Research.
     */
    pipeText(text) {
        return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
            return this.responses[key] || match;
        });
    }

    /**
     * Validates the user input based on question rules.
     */
    validate(value, validationRules) {
        if (!validationRules) return { isValid: true };

        if (validationRules.required && (value === "" || value === null || value === undefined)) {
            return { isValid: false, error: "This field is required." };
        }

        if (validationRules.min !== undefined && Number(value) < validationRules.min) {
            return { isValid: false, error: `Value must be at least ${validationRules.min}.` };
        }

        if (validationRules.max !== undefined && Number(value) > validationRules.max) {
            return { isValid: false, error: `Value must be no more than ${validationRules.max}.` };
        }

        return { isValid: true };
    }

    /**
     * Determines the next question ID based on logic rules.
     */
    getNextQuestionId(currentQuestion, value) {
        const nextLogic = currentQuestion.next;

        if (!nextLogic) return null;

        // Simple string ID
        if (typeof nextLogic === 'string') return nextLogic;

        // Conditional Logic (Expression-based)
        if (nextLogic.condition) {
            // Using a safe evaluation for the demo
            const condition = nextLogic.condition.replace('value', Number(value));
            try {
                const result = eval(condition); // In production, use a safer logic parser
                return result ? nextLogic.true : nextLogic.false;
            } catch (e) {
                console.error("Logic Error:", e);
                return nextLogic.false;
            }
        }

        // Branching Logic (Mapping-based)
        if (typeof nextLogic === 'object') {
            return nextLogic[value] || nextLogic.default || null;
        }

        return null;
    }

    /**
     * Main entry point for processing a user response.
     */
    submitResponse(value) {
        const currentQ = this.getCurrentQuestion();
        
        // 1. Validate
        const validation = this.validate(value, currentQ.validation);
        if (!validation.isValid) return validation;

        // 2. Store Response
        this.responses[currentQ.id] = value;
        this.history.push(currentQ.id);

        // 3. Determine Next Question
        const nextId = this.getNextQuestionId(currentQ, value);
        
        if (nextId) {
            const nextIndex = this.data.questions.findIndex(q => q.id === nextId);
            if (nextIndex !== -1) {
                this.currentQuestionIndex = nextIndex;
            } else {
                this.isComplete = true;
            }
        } else {
            this.isComplete = true;
        }

        return { isValid: true, isComplete: this.isComplete };
    }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SurveyEngine;
}
