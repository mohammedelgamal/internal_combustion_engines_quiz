let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let hearts = 5;
let streak = 0;
let selectedOptionIndex = null;
let isAnswerChecked = false;
let sessionQuestions = [];

// DOM Elements
const progressBar = document.getElementById('progress-bar');
const streakCount = document.getElementById('streak-count');
const heartsCount = document.getElementById('hearts-count');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const bottomBar = document.getElementById('bottom-bar');
const feedbackMessage = document.getElementById('feedback-message');
const feedbackIcon = document.getElementById('feedback-icon');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackExplanation = document.getElementById('feedback-explanation');
const actionBtn = document.getElementById('action-btn');
const completionScreen = document.getElementById('completion-screen');
const xpEarned = document.getElementById('xp-earned');
const accuracyRate = document.getElementById('accuracy-rate');
const restartBtn = document.getElementById('restart-btn');

// Load Questions
function loadQuestions() {
    try {
        if (typeof QUESTIONS_DATA !== 'undefined' && Array.isArray(QUESTIONS_DATA)) {
            questions = QUESTIONS_DATA;
            if (questions.length === 0) {
                questionText.textContent = "لا توجد أسئلة متوفرة حالياً. يرجى تشغيل برنامج توليد الأسئلة.";
            } else {
                startSession();
            }
        } else {
            throw new Error("QUESTIONS_DATA is not defined");
        }
    } catch (error) {
        questionText.textContent = "حدث خطأ أثناء تحميل الأسئلة. يرجى التأكد من وجود ملف questions.js";
        console.error("Error loading questions:", error);
    }
}

function startSession() {
    // Select 10 random questions for a session (or all if less than 10)
    const sessionSize = Math.min(10, questions.length);
    sessionQuestions = [...questions].sort(() => 0.5 - Math.random()).slice(0, sessionSize);
    
    currentQuestionIndex = 0;
    score = 0;
    hearts = 5;
    streak = 0;
    updateStats();
    loadQuestion();
    
    completionScreen.classList.add('hidden');
    document.querySelector('.app-container').style.display = 'flex';
}

function updateStats() {
    streakCount.textContent = streak;
    heartsCount.textContent = hearts;
    const progress = (currentQuestionIndex / sessionQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
}

function loadQuestion() {
    if (currentQuestionIndex >= sessionQuestions.length || hearts <= 0) {
        endSession();
        return;
    }

    const q = sessionQuestions[currentQuestionIndex];
    questionText.textContent = q.question;
    optionsContainer.innerHTML = '';
    selectedOptionIndex = null;
    isAnswerChecked = false;
    
    // Reset Bottom Bar
    bottomBar.className = 'bottom-bar';
    feedbackMessage.classList.add('hidden');
    actionBtn.textContent = 'تحقق';
    actionBtn.classList.add('disabled');
    actionBtn.disabled = true;

    q.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => selectOption(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function selectOption(index, btnElement) {
    if (isAnswerChecked) return;

    // Deselect all
    const allOptions = optionsContainer.querySelectorAll('.option-btn');
    allOptions.forEach(btn => btn.classList.remove('selected'));

    // Select clicked
    btnElement.classList.add('selected');
    selectedOptionIndex = index;

    // Enable action button
    actionBtn.classList.remove('disabled');
    actionBtn.disabled = false;
}

function checkAnswer() {
    if (selectedOptionIndex === null) return;

    if (isAnswerChecked) {
        // Next question
        currentQuestionIndex++;
        updateStats();
        loadQuestion();
        return;
    }

    const q = sessionQuestions[currentQuestionIndex];
    const isCorrect = selectedOptionIndex === q.correctIndex;
    const allOptions = optionsContainer.querySelectorAll('.option-btn');
    const selectedBtn = allOptions[selectedOptionIndex];

    isAnswerChecked = true;
    feedbackMessage.classList.remove('hidden');

    if (isCorrect) {
        selectedBtn.classList.add('correct');
        selectedBtn.classList.remove('selected');
        bottomBar.classList.add('correct-state');
        feedbackIcon.className = 'fas fa-check-circle';
        feedbackTitle.textContent = 'عمل رائع!';
        feedbackExplanation.textContent = q.explanation || '';
        score++;
        streak++;
        
        // Play correct sound (optional)
        // new Audio('correct.mp3').play();
    } else {
        selectedBtn.classList.add('incorrect');
        selectedBtn.classList.remove('selected');
        allOptions[q.correctIndex].classList.add('correct');
        bottomBar.classList.add('incorrect-state');
        feedbackIcon.className = 'fas fa-times-circle';
        feedbackTitle.textContent = 'إجابة غير صحيحة';
        feedbackExplanation.textContent = `الإجابة الصحيحة: ${q.options[q.correctIndex]}`;
        hearts--;
        streak = 0;
        
        // Play incorrect sound (optional)
        // new Audio('incorrect.mp3').play();
    }

    updateStats();
    actionBtn.textContent = 'المتابعة';
}

function endSession() {
    document.querySelector('.app-container').style.display = 'none';
    completionScreen.classList.remove('hidden');
    
    xpEarned.textContent = `+${score * 10}`;
    const accuracy = sessionQuestions.length > 0 ? Math.round((score / sessionQuestions.length) * 100) : 0;
    accuracyRate.textContent = `${accuracy}%`;
    
    if (hearts <= 0) {
        completionScreen.querySelector('h2').textContent = 'نفدت المحاولات!';
        completionScreen.querySelector('p').textContent = 'لا تستسلم، حاول مرة أخرى.';
        completionScreen.querySelector('.success-img').src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Cross_red_circle.svg/1024px-Cross_red_circle.svg.png';
    } else {
        completionScreen.querySelector('h2').textContent = 'لقد أكملت التدريب!';
        completionScreen.querySelector('p').textContent = 'أنت تتقدم بخطوات رائعة.';
        completionScreen.querySelector('.success-img').src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Check_green_icon.svg/1200px-Check_green_icon.svg.png';
    }
}

// Event Listeners
actionBtn.addEventListener('click', checkAnswer);
restartBtn.addEventListener('click', startSession);

// Initialize
window.onload = loadQuestions;