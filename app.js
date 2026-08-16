/**
 * app.js
 * Handles UI rendering and user interaction.
 */

let engine;
let voiceEnabled = false;

// Initialize the survey
async function init() {
    try {
        const response = await fetch('survey_data.json');
        const data = await response.json();
        engine = new SurveyEngine(data);
        renderQuestion();
    } catch (err) {
        console.error("Initialization failed:", err);
    }
}

function renderQuestion() {
    const question = engine.getCurrentQuestion();
    const pipedText = engine.pipeText(question.text);
    
    addMessage(pipedText, 'bot');
    updateInputArea(question);

    if (voiceEnabled) {
        speak(pipedText);
    }
}

function updateInputArea(question) {
    const container = document.getElementById('dynamic-input');
    container.innerHTML = '';

    if (question.type === 'info') {
        container.innerHTML = '<p class="info-text">Press Send to continue</p>';
        return;
    }

    if (question.type === 'select') {
        const select = document.createElement('select');
        select.id = 'user-input';
        question.options.forEach(opt => {
            const o = document.createElement('option');
            o.value = opt;
            o.text = opt;
            select.add(o);
        });
        container.appendChild(select);
    } else if (question.type === 'range') {
        const input = document.createElement('input');
        input.type = 'number';
        input.id = 'user-input';
        input.placeholder = `Enter a number (${question.validation.min}-${question.validation.max})`;
        container.appendChild(input);
    } else {
        const input = document.createElement('input');
        input.type = question.type || 'text';
        input.id = 'user-input';
        input.placeholder = 'Type your answer...';
        container.appendChild(input);
    }
}

function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerText = text;
    document.getElementById('messages').appendChild(msgDiv);
    
    const chat = document.getElementById('chat-container');
    chat.scrollTop = chat.scrollHeight;
}

function handleSend() {
    const input = document.getElementById('user-input');
    const value = input ? input.value : "";

    if (engine.getCurrentQuestion().type !== 'info') {
        addMessage(value, 'user');
    }

    const result = engine.submitResponse(value);

    if (!result.isValid) {
        addMessage(`Error: ${result.error}`, 'bot');
        return;
    }

    if (result.isComplete) {
        addMessage("Survey complete. Thank you!", 'bot');
        document.getElementById('input-area').style.display = 'none';
    } else {
        setTimeout(renderQuestion, 500);
    }
}

// Voice Capabilities
function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
}

document.getElementById('send-btn').addEventListener('click', handleSend);
document.getElementById('voice-toggle').addEventListener('click', () => {
    voiceEnabled = !voiceEnabled;
    document.getElementById('voice-toggle').innerText = voiceEnabled ? "🔊 Voice On" : "🔈 Voice Off";
});

// Start the app
init();
