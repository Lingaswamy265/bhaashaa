// DOM Elements
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const sourceText = document.getElementById('sourceText');
const outputText = document.getElementById('outputText');
const swapBtn = document.getElementById('swapLanguages');
const themeToggle = document.getElementById('themeToggle');

// --- Theme Management Section ---
// Check for saved local preference, otherwise default to light bright mode
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    let newTheme = 'light';
    
    if (currentTheme === 'light') {
        newTheme = 'dark';
    }
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});


// --- Translation Logic Section ---
let typingTimer;
const doneTypingInterval = 500; // Wait 500ms after typing stops

async function fetchTranslation(text, from, to) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURI(text)}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response failure');
        const data = await response.json();
        
        let translatedText = '';
        data[0].forEach(sentence => {
            if (sentence[0]) translatedText += sentence[0];
        });
        
        return translatedText;
    } catch (error) {
        console.error("Translation Error:", error);
        return "⚠️ Error: Could not connect to translation server. Please check your network.";
    }
}

async function handleTranslate() {
    const text = sourceText.value.trim();
    const from = sourceLang.value;
    const to = targetLang.value;

    if (!text) {
        outputText.innerText = "Translation will appear here instantly...";
        outputText.classList.add('placeholder-text');
        outputText.classList.remove('loading');
        return;
    }

    outputText.classList.remove('placeholder-text');
    outputText.classList.add('loading');
    outputText.innerText = "Translating...";

    const result = await fetchTranslation(text, from, to);
    
    outputText.classList.remove('loading');
    outputText.innerText = result;
}

// Input Event Listeners
sourceText.addEventListener('keyup', () => {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(handleTranslate, doneTypingInterval);
});

sourceText.addEventListener('keydown', () => {
    clearTimeout(typingTimer);
});

sourceLang.addEventListener('change', handleTranslate);
targetLang.addEventListener('change', handleTranslate);

// Swap Languages Logic
swapBtn.addEventListener('click', () => {
    const tempLang = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = tempLang;

    if (outputText.innerText && !outputText.classList.contains('placeholder-text') && !outputText.innerText.includes('⚠️')) {
        sourceText.value = outputText.innerText;
    }

    handleTranslate();
});