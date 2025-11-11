import { firebaseConfig } from './firebase-config.js';

// Firebase imports - budou načteny z CDN
let database;
let ref;
let push;
let set;
let get;
let onValue;

// Přihlášení
window.login = function() {
    const password = document.getElementById('teacherPassword').value;
    if (password === 'ucitel') {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        sessionStorage.setItem('teacherLoggedIn', 'true');
    } else {
        alert('Nesprávné heslo');
        document.getElementById('teacherPassword').value = '';
    }
};

window.logout = function() {
    sessionStorage.removeItem('teacherLoggedIn');
    location.href = 'index.html';
};

// Kontrola přihlášení při načtení
window.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('teacherLoggedIn') === 'true') {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
    }
});

// Inicializace Firebase
async function initFirebase() {
    try {
        // Kontrola konfigurace
        if (!firebaseConfig) {
            console.log('Aplikace běží v LOKÁLNÍM REŽIMU (bez Firebase)');
            database = null;
            initLocalMode();
            return;
        }
        
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
        const { getDatabase, ref: dbRef, push: dbPush, set: dbSet, get: dbGet, onValue: dbOnValue } = 
            await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js');
        
        const app = initializeApp(firebaseConfig);
        database = getDatabase(app);
        ref = dbRef;
        push = dbPush;
        set = dbSet;
        get = dbGet;
        onValue = dbOnValue;
        
        console.log('Firebase úspěšně inicializován');
        loadTestList();
    } catch (error) {
        console.error('Chyba při inicializaci Firebase:', error);
        database = null;
        console.log('Přepínám na lokální režim');
        initLocalMode();
    }
}

// Lokální režim - ukládání do localStorage
let localTests = {};
let localResults = {};

function initLocalMode() {
    // Načtení dat z localStorage
    const savedTests = localStorage.getItem('tests');
    const savedResults = localStorage.getItem('results');
    
    if (savedTests) {
        localTests = JSON.parse(savedTests);
    }
    if (savedResults) {
        localResults = JSON.parse(savedResults);
    }
    
    loadTestListLocal();
}

let currentTest = null;
let parsedQuestions = [];

// Tab management
window.showTab = function(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`${tabName}-tab`).classList.add('active');
    event.target.classList.add('active');
    
    if (tabName === 'results') {
        loadTestList();
    }
};

// Nahrání Word souboru
document.getElementById('wordFile').addEventListener('change', async function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('cancelTestBtn').style.display = 'inline-block';
    
    try {
        const arrayBuffer = await file.arrayBuffer();
        
        // Extrakce s podporou obrázků
        const result = await mammoth.convertToHtml(
            { arrayBuffer },
            {
                convertImage: mammoth.images.imgElement(function(image) {
                    return image.read("base64").then(function(imageBuffer) {
                        return {
                            src: "data:" + image.contentType + ";base64," + imageBuffer
                        };
                    });
                })
            }
        );
        
        const html = result.value;
        parsedQuestions = parseWordTestWithImages(html);
        displayTestPreview(parsedQuestions);
        
        document.getElementById('testPreview').style.display = 'block';
        document.getElementById('gradingSection').style.display = 'block';
        document.getElementById('publishSection').style.display = 'block';
        
    } catch (error) {
        alert('Chyba při načítání souboru: ' + error.message);
    }
});

// Zrušení výběru testu
window.cancelTest = function() {
    // Vyčistit formulář
    document.getElementById('wordFile').value = '';
    document.getElementById('fileName').textContent = '';
    document.getElementById('testName').value = '';
    
    // Skrýt sekce
    document.getElementById('testPreview').style.display = 'none';
    document.getElementById('gradingSection').style.display = 'none';
    document.getElementById('publishSection').style.display = 'none';
    document.getElementById('testLink').style.display = 'none';
    document.getElementById('cancelTestBtn').style.display = 'none';
    
    // Vymazat data
    parsedQuestions = [];
    
    // Vyčistit náhled
    document.getElementById('questionsPreview').innerHTML = '';
};

// Parsování Word dokumentu s podporou obrázků
function parseWordTestWithImages(html) {
    const questions = [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Rozdělení podle odstavců a obrázků
    const elements = Array.from(doc.body.children);
    
    let currentQuestion = null;
    let questionText = '';
    
    for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        const text = element.textContent.trim();
        
        // Detekce nové otázky (začíná číslem a tečkou)
        const questionMatch = text.match(/^(\d+)\.\s*(.+)/);
        if (questionMatch) {
            if (currentQuestion) {
                questions.push(currentQuestion);
            }
            currentQuestion = {
                number: parseInt(questionMatch[1]),
                question: questionMatch[2],
                answers: {},
                correct: '',
                image: null
            };
            questionText = questionMatch[2];
            continue;
        }
        
        if (!currentQuestion) continue;
        
        // Detekce obrázku
        const img = element.querySelector('img');
        if (img && img.src) {
            currentQuestion.image = img.src;
            continue;
        }
        
        // Detekce odpovědí A-D
        const answerMatch = text.match(/^([A-D])\)\s*(.+)/i);
        if (answerMatch) {
            const letter = answerMatch[1].toUpperCase();
            currentQuestion.answers[letter] = answerMatch[2];
            continue;
        }
        
        // Detekce správné odpovědi
        const correctMatch = text.match(/Správná:\s*([A-D])/i);
        if (correctMatch) {
            currentQuestion.correct = correctMatch[1].toUpperCase();
            continue;
        }
        
        // Pokud text obsahuje URL obrázku
        if (text.match(/^https?:\/\/.+\.(jpg|jpeg|png|gif|bmp|webp)/i)) {
            currentQuestion.image = text;
        }
    }
    
    if (currentQuestion) {
        questions.push(currentQuestion);
    }
    
    return questions;
}

// Původní funkce pro kompatibilitu (backup)
function parseWordTest(text) {
    const questions = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    let currentQuestion = null;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Detekce nové otázky (začíná číslem a tečkou)
        const questionMatch = line.match(/^(\d+)\.\s*(.+)/);
        if (questionMatch) {
            if (currentQuestion) {
                questions.push(currentQuestion);
            }
            currentQuestion = {
                number: parseInt(questionMatch[1]),
                question: questionMatch[2],
                answers: {},
                correct: ''
            };
            continue;
        }
        
        if (!currentQuestion) continue;
        
        // Detekce odpovědí A-D
        const answerMatch = line.match(/^([A-D])\)\s*(.+)/i);
        if (answerMatch) {
            const letter = answerMatch[1].toUpperCase();
            currentQuestion.answers[letter] = answerMatch[2];
            continue;
        }
        
        // Detekce správné odpovědi
        const correctMatch = line.match(/Správná:\s*([A-D])/i);
        if (correctMatch) {
            currentQuestion.correct = correctMatch[1].toUpperCase();
            continue;
        }
        
        // Detekce obrázku (URL nebo cesta)
        if (line.match(/\.(jpg|jpeg|png|gif|bmp)/i)) {
            currentQuestion.image = line;
        }
    }
    
    if (currentQuestion) {
        questions.push(currentQuestion);
    }
    
    return questions;
}

// Zobrazení náhledu testu
function displayTestPreview(questions) {
    const container = document.getElementById('questionsPreview');
    container.innerHTML = '';
    
    questions.forEach((q, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-card';
        questionDiv.innerHTML = `
            <div class="question-text">${index + 1}. ${q.question}</div>
            ${q.image ? `<img src="${q.image}" class="question-image" alt="Obrázek k otázce">` : ''}
            <div style="margin-left: 20px;">
                ${Object.entries(q.answers).map(([letter, text]) => 
                    `<div style="margin: 5px 0;">
                        ${letter}) ${text} ${letter === q.correct ? '[Správná odpověď]' : ''}
                    </div>`
                ).join('')}
            </div>
        `;
        container.appendChild(questionDiv);
    });
}

// Aktualizace hodnot posuvníků
window.updateGradeValue = function(grade) {
    const value = document.getElementById(`grade${grade}`).value;
    document.getElementById(`grade${grade}Value`).textContent = value + '%';
    
    if (grade === 4) {
        document.getElementById('grade5Threshold').textContent = value;
    }
};

// Publikování testu
window.publishTest = async function() {
    const testName = document.getElementById('testName').value.trim();
    
    if (!testName) {
        alert('Zadejte název testu');
        return;
    }
    
    if (parsedQuestions.length === 0) {
        alert('Nejprve nahrajte test');
        return;
    }
    
    const grading = {
        grade1: parseInt(document.getElementById('grade1').value),
        grade2: parseInt(document.getElementById('grade2').value),
        grade3: parseInt(document.getElementById('grade3').value),
        grade4: parseInt(document.getElementById('grade4').value)
    };
    
    const testData = {
        name: testName,
        questions: parsedQuestions,
        grading: grading,
        created: new Date().toISOString(),
        totalQuestions: parsedQuestions.length
    };
    
    // Lokální režim
    if (!database) {
        const testId = 'test_' + Date.now();
        localTests[testId] = testData;
        localStorage.setItem('tests', JSON.stringify(localTests));
        
        const studentLink = `${window.location.origin}${window.location.pathname.replace('ucitel.html', '')}zak.html?test=${testId}`;
        
        document.getElementById('studentLink').value = studentLink;
        document.getElementById('testLink').style.display = 'block';
        
        alert('✅ Test byl úspěšně publikován!');
        
        loadTestListLocal();
        return;
    }
    
    // Firebase režim
    try {
        const testsRef = ref(database, 'tests');
        const newTestRef = push(testsRef);
        await set(newTestRef, testData);
        
        const testId = newTestRef.key;
        const studentLink = `${window.location.origin}${window.location.pathname.replace('ucitel.html', '')}zak.html?test=${testId}`;
        
        document.getElementById('studentLink').value = studentLink;
        document.getElementById('testLink').style.display = 'block';
        
        alert('Test byl úspěšně publikován!');
        
    } catch (error) {
        console.error('Firebase chyba:', error);
        alert('Chyba při publikování testu: ' + error.message + '\n\nZkontrolujte Firebase konfiguraci a připojení k internetu.');
    }
};

// Stažení testu jako JSON (záložní řešení bez Firebase)
function downloadTestAsJSON() {
    const grading = {
        grade1: parseInt(document.getElementById('grade1').value),
        grade2: parseInt(document.getElementById('grade2').value),
        grade3: parseInt(document.getElementById('grade3').value),
        grade4: parseInt(document.getElementById('grade4').value)
    };
    
    const testName = document.getElementById('testName').value.trim() || 'test';
    
    const testData = {
        name: testName,
        questions: parsedQuestions,
        grading: grading,
        created: new Date().toISOString(),
        totalQuestions: parsedQuestions.length
    };
    
    const blob = new Blob([JSON.stringify(testData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${testName.replace(/\s+/g, '_')}_${Date.now()}.json`;
    link.click();
    
    alert('Test byl stažen jako JSON soubor.\n\nPro použití bez Firebase budete muset test nahrát ručně.');
}

// Kopírování odkazu
window.copyLink = function() {
    const linkInput = document.getElementById('studentLink');
    linkInput.select();
    document.execCommand('copy');
    alert('Odkaz zkopírován do schránky!');
};

// Načtení seznamu testů - lokální režim
function loadTestListLocal() {
    const selector = document.getElementById('testSelector');
    selector.innerHTML = '<option value="">-- Vyberte test --</option>';
    
    Object.entries(localTests).forEach(([id, test]) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = `${test.name} (${new Date(test.created).toLocaleDateString('cs-CZ')})`;
        selector.appendChild(option);
    });
}

// Načtení seznamu testů
async function loadTestList() {
    if (!database) {
        console.log('Firebase není dostupný, seznam testů nelze načíst');
        return;
    }
    
    try {
        const testsRef = ref(database, 'tests');
        const snapshot = await get(testsRef);
        
        const selector = document.getElementById('testSelector');
        selector.innerHTML = '<option value="">-- Vyberte test --</option>';
        
        if (snapshot.exists()) {
            const tests = snapshot.val();
            Object.entries(tests).forEach(([id, test]) => {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = `${test.name} (${new Date(test.created).toLocaleDateString('cs-CZ')})`;
                selector.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Chyba při načítání testů:', error);
    }
}

// Načtení výsledků
window.loadResults = async function() {
    const testId = document.getElementById('testSelector').value;
    
    if (!testId) {
        document.getElementById('resultsContainer').innerHTML = '<p class="info">Vyberte test pro zobrazení výsledků</p>';
        document.getElementById('exportBtn').style.display = 'none';
        document.getElementById('deleteTestBtn').style.display = 'none';
        return;
    }
    
    // Zobrazit tlačítko smazání
    document.getElementById('deleteTestBtn').style.display = 'inline-block';
    
    // Lokální režim
    if (!database) {
        const results = localResults[testId];
        const container = document.getElementById('resultsContainer');
        
        if (!results || Object.keys(results).length === 0) {
            container.innerHTML = '<p class="info">Pro tento test zatím nebyly odevzdány žádné výsledky</p>';
            document.getElementById('exportBtn').style.display = 'none';
            return;
        }
        
        displayResultsTable(Object.values(results));
        document.getElementById('exportBtn').style.display = 'block';
        return;
    }
    
    // Firebase režim
    try {
        const resultsRef = ref(database, `results/${testId}`);
        const snapshot = await get(resultsRef);
        
        const container = document.getElementById('resultsContainer');
        
        if (!snapshot.exists()) {
            container.innerHTML = '<p class="info">Pro tento test zatím nebyly odevzdány žádné výsledky</p>';
            document.getElementById('exportBtn').style.display = 'none';
            return;
        }
        
        const results = snapshot.val();
        displayResultsTable(Object.values(results));
        document.getElementById('exportBtn').style.display = 'block';
        
    } catch (error) {
        alert('Chyba při načítání výsledků: ' + error.message);
    }
};

// Zobrazení tabulky výsledků
function displayResultsTable(resultsArray) {
    const container = document.getElementById('resultsContainer');
    
    let html = `
        <table class="results-table">
            <thead>
                <tr>
                    <th>Jméno</th>
                    <th>Příjmení</th>
                    <th>Třída</th>
                    <th>Body</th>
                    <th>Úspěšnost</th>
                    <th>Známka</th>
                    <th>Datum</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    resultsArray.forEach(result => {
        html += `
            <tr>
                <td>${result.studentName}</td>
                <td>${result.studentSurname}</td>
                <td>${result.studentClass}</td>
                <td>${result.score}/${result.totalQuestions}</td>
                <td>${result.percentage}%</td>
                <td><strong>${result.grade}</strong></td>
                <td>${new Date(result.timestamp).toLocaleString('cs-CZ')}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Export do CSV
window.exportResults = async function() {
    const testId = document.getElementById('testSelector').value;
    if (!testId) return;
    
    try {
        const resultsRef = ref(database, `results/${testId}`);
        const snapshot = await get(resultsRef);
        
        if (!snapshot.exists()) return;
        
        const results = Object.values(snapshot.val());
        
        let csv = 'Jméno,Příjmení,Třída,Body,Celkem,Úspěšnost,Známka,Datum\n';
        
        results.forEach(result => {
            csv += `${result.studentName},${result.studentSurname},${result.studentClass},${result.score},${result.totalQuestions},${result.percentage}%,${result.grade},${new Date(result.timestamp).toLocaleString('cs-CZ')}\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `vysledky_${testId}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
    } catch (error) {
        alert('Chyba při exportu: ' + error.message);
    }
};

// Smazání testu
window.deleteTest = async function() {
    const testId = document.getElementById('testSelector').value;
    
    if (!testId) {
        alert('Nejprve vyberte test');
        return;
    }
    
    const testName = document.getElementById('testSelector').selectedOptions[0].text;
    
    if (!confirm(`Opravdu chcete smazat test:\n"${testName}"?\n\nTato akce je nevratná!`)) {
        return;
    }
    
    // Lokální režim
    if (!database) {
        // Smazat test
        delete localTests[testId];
        localStorage.setItem('tests', JSON.stringify(localTests));
        
        // Smazat výsledky
        if (localResults[testId]) {
            delete localResults[testId];
            localStorage.setItem('results', JSON.stringify(localResults));
        }
        
        alert('Test byl úspěšně smazán');
        
        // Obnovit seznam
        loadTestListLocal();
        document.getElementById('resultsContainer').innerHTML = '<p class="info">Vyberte test pro zobrazení výsledků</p>';
        document.getElementById('exportBtn').style.display = 'none';
        document.getElementById('deleteTestBtn').style.display = 'none';
        return;
    }
    
    // Firebase režim
    try {
        // Smazat test
        const testRef = ref(database, `tests/${testId}`);
        await set(testRef, null);
        
        // Smazat výsledky
        const resultsRef = ref(database, `results/${testId}`);
        await set(resultsRef, null);
        
        alert('Test byl úspěšně smazán');
        
        // Obnovit seznam
        await loadTestList();
        document.getElementById('resultsContainer').innerHTML = '<p class="info">Vyberte test pro zobrazení výsledků</p>';
        document.getElementById('exportBtn').style.display = 'none';
        document.getElementById('deleteTestBtn').style.display = 'none';
        
    } catch (error) {
        alert('Chyba při mazání testu: ' + error.message);
    }
};

// Inicializace při načtení stránky
initFirebase();
