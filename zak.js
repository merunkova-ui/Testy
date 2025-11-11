import { firebaseConfig } from './firebase-config.js';

// Firebase imports
let database;
let ref;
let get;
let push;
let set;

// Inicializace Firebase
async function initFirebase() {
    try {
        // Kontrola konfigurace
        if (!firebaseConfig) {
            console.log('Aplikace běží v LOKÁLNÍM REŽIMU');
            database = null;
            loadTestLocal();
            return;
        }
        
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
        const { getDatabase, ref: dbRef, get: dbGet, push: dbPush, set: dbSet } = 
            await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js');
        
        const app = initializeApp(firebaseConfig);
        database = getDatabase(app);
        ref = dbRef;
        get = dbGet;
        push = dbPush;
        set = dbSet;
        
        console.log('Firebase úspěšně inicializován');
        loadTest();
    } catch (error) {
        console.error('Chyba při inicializaci Firebase:', error);
        database = null;
        loadTestLocal();
    }
}

let testData = null;
let studentAnswers = [];
let currentQuestionIndex = 0;
let studentInfo = {};

// Načtení testu z localStorage (lokální režim)
function loadTestLocal() {
    const urlParams = new URLSearchParams(window.location.search);
    const testId = urlParams.get('test');
    
    if (!testId) {
        document.getElementById('testTitle').textContent = 'Chyba: Neplatný odkaz';
        alert('Neplatný odkaz na test.');
        return;
    }
    
    const savedTests = localStorage.getItem('tests');
    if (!savedTests) {
        document.getElementById('testTitle').textContent = 'Chyba: Test nenalezen';
        alert('Test nebyl nalezen. Zkontrolujte, že otevíráte test na stejném počítači, kde byl vytvořen.');
        return;
    }
    
    const tests = JSON.parse(savedTests);
    testData = tests[testId];
    
    if (!testData) {
        document.getElementById('testTitle').textContent = 'Chyba: Test nenalezen';
        alert('Test nebyl nalezen.');
        return;
    }
    
    testData.id = testId;
    document.getElementById('testTitle').textContent = testData.name;
    studentAnswers = new Array(testData.questions.length).fill(null);
}

// Načtení testu z URL parametru
async function loadTest() {
    const urlParams = new URLSearchParams(window.location.search);
    const testId = urlParams.get('test');
    
    if (!testId) {
        document.getElementById('testTitle').textContent = 'Chyba: Neplatný odkaz na test';
        alert('Neplatný odkaz na test. Kontaktujte učitele.');
        return;
    }
    
    if (!database) {
        document.getElementById('testTitle').textContent = 'Chyba: Databáze není dostupná';
        alert('Nepodařilo se připojit k databázi. Zkontrolujte připojení k internetu.');
        return;
    }
    
    try {
        const testRef = ref(database, `tests/${testId}`);
        const snapshot = await get(testRef);
        
        if (!snapshot.exists()) {
            document.getElementById('testTitle').textContent = 'Chyba: Test nebyl nalezen';
            alert('Test nebyl nalezen. Kontaktujte učitele.');
            return;
        }
        
        testData = snapshot.val();
        testData.id = testId;
        document.getElementById('testTitle').textContent = testData.name;
        
        // Inicializace prázdných odpovědí
        studentAnswers = new Array(testData.questions.length).fill(null);
        
    } catch (error) {
        console.error('Chyba při načítání testu:', error);
        alert('Chyba při načítání testu: ' + error.message);
    }
}

// Začátek testu
window.startTest = function() {
    const name = document.getElementById('studentName').value.trim();
    const surname = document.getElementById('studentSurname').value.trim();
    const studentClass = document.getElementById('studentClass').value.trim();
    
    if (!name || !surname || !studentClass) {
        alert('Vyplňte prosím všechna pole');
        return;
    }
    
    studentInfo = {
        name: name,
        surname: surname,
        class: studentClass
    };
    
    document.getElementById('studentForm').style.display = 'none';
    document.getElementById('testSection').style.display = 'block';
    
    document.getElementById('totalQuestions').textContent = testData.questions.length;
    
    showQuestion(0);
};

// Zobrazení otázky
function showQuestion(index) {
    currentQuestionIndex = index;
    const question = testData.questions[index];
    
    document.getElementById('currentQuestion').textContent = index + 1;
    
    const progress = ((index + 1) / testData.questions.length) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    
    const container = document.getElementById('questionContainer');
    
    let html = `
        <div class="question-card">
            <div class="question-text">${index + 1}. ${question.question}</div>
            ${question.image ? `<img src="${question.image}" class="question-image" alt="Obrázek k otázce">` : ''}
            <div style="margin-top: 20px;">
    `;
    
    Object.entries(question.answers).forEach(([letter, text]) => {
        const isSelected = studentAnswers[index] === letter;
        html += `
            <label class="answer-option ${isSelected ? 'selected' : ''}" onclick="selectAnswer('${letter}')">
                <input type="radio" name="answer" value="${letter}" ${isSelected ? 'checked' : ''}>
                ${letter}) ${text}
            </label>
        `;
    });
    
    html += '</div></div>';
    container.innerHTML = html;
    
    // Navigační tlačítka
    document.getElementById('prevBtn').style.display = index > 0 ? 'block' : 'none';
    document.getElementById('nextBtn').style.display = index < testData.questions.length - 1 ? 'block' : 'none';
    document.getElementById('submitBtn').style.display = index === testData.questions.length - 1 ? 'block' : 'none';
}

// Výběr odpovědi
window.selectAnswer = function(letter) {
    studentAnswers[currentQuestionIndex] = letter;
    
    // Aktualizace vizuálního výběru
    document.querySelectorAll('.answer-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
};

// Další otázka
window.nextQuestion = function() {
    if (currentQuestionIndex < testData.questions.length - 1) {
        showQuestion(currentQuestionIndex + 1);
    }
};

// Předchozí otázka
window.previousQuestion = function() {
    if (currentQuestionIndex > 0) {
        showQuestion(currentQuestionIndex - 1);
    }
};

// Odevzdání testu
window.submitTest = async function() {
    // Kontrola, zda jsou zodpovězeny všechny otázky
    const unanswered = studentAnswers.findIndex(answer => answer === null);
    if (unanswered !== -1) {
        if (!confirm(`Nezodpověděl/a jste otázku ${unanswered + 1}. Chcete test přesto odevzdat?`)) {
            return;
        }
    }
    
    // Výpočet bodů
    let score = 0;
    testData.questions.forEach((question, index) => {
        if (studentAnswers[index] === question.correct) {
            score++;
        }
    });
    
    const percentage = Math.round((score / testData.questions.length) * 100);
    const grade = calculateGrade(percentage, testData.grading);
    
    // Uložení výsledku
    const result = {
        studentName: studentInfo.name,
        studentSurname: studentInfo.surname,
        studentClass: studentInfo.class,
        score: score,
        totalQuestions: testData.questions.length,
        percentage: percentage,
        grade: grade,
        answers: studentAnswers,
        timestamp: new Date().toISOString()
    };
    
    // Lokální režim
    if (!database) {
        let localResults = JSON.parse(localStorage.getItem('results') || '{}');
        if (!localResults[testData.id]) {
            localResults[testData.id] = {};
        }
        const resultId = 'result_' + Date.now();
        localResults[testData.id][resultId] = result;
        localStorage.setItem('results', JSON.stringify(localResults));
        
        showResults(score, percentage, grade);
        return;
    }
    
    // Firebase režim
    try {
        const resultsRef = ref(database, `results/${testData.id}`);
        const newResultRef = push(resultsRef);
        await set(newResultRef, result);
        
        showResults(score, percentage, grade);
        
    } catch (error) {
        console.error('Chyba při odesílání:', error);
        // I když se nepodaří odeslat, ukážeme výsledky
        showResults(score, percentage, grade);
        alert('Poznámka: Výsledky se nepodařilo odeslat online, ale máte je zobrazeny níže.');
    }
};

// Výpočet známky
function calculateGrade(percentage, grading) {
    if (percentage >= grading.grade1) return 1;
    if (percentage >= grading.grade2) return 2;
    if (percentage >= grading.grade3) return 3;
    if (percentage >= grading.grade4) return 4;
    return 5;
}

// Zobrazení výsledků
function showResults(score, percentage, grade) {
    document.getElementById('testSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';
    
    document.getElementById('resultName').textContent = `${studentInfo.name} ${studentInfo.surname} (${studentInfo.class})`;
    document.getElementById('resultScore').textContent = `${score} / ${testData.questions.length}`;
    document.getElementById('resultPercentage').textContent = `${percentage}%`;
    document.getElementById('resultGrade').textContent = grade;
    
    // Zobrazení správných odpovědí
    const container = document.getElementById('correctAnswers');
    let html = '';
    
    testData.questions.forEach((question, index) => {
        const studentAnswer = studentAnswers[index];
        const isCorrect = studentAnswer === question.correct;
        
        html += `
            <div class="answer-review ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="answer-review-question">
                    ${index + 1}. ${question.question}
                </div>
                ${question.image ? `<img src="${question.image}" class="question-image" alt="Obrázek">` : ''}
                <div class="answer-review-detail">
                    Vaše odpověď: <strong>${studentAnswer ? studentAnswer + ') ' + question.answers[studentAnswer] : 'Nezodpovězeno'}</strong>
                    ${isCorrect ? '[Správně]' : '[Špatně]'}
                </div>
                ${!isCorrect ? `
                    <div class="answer-review-detail" style="color: #4caf50;">
                        Správná odpověď: <strong>${question.correct}) ${question.answers[question.correct]}</strong>
                    </div>
                ` : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Inicializace při načtení stránky
initFirebase();
