let players = [];
let impostorsList = [];
let currentWord = '';
let gameActive = false;

const screenSetup = document.getElementById('screen-setup');
const screenShare = document.getElementById('screen-share');
const screenReveal = document.getElementById('screen-reveal');

const playerNameInput = document.getElementById('player-name-input');
const playersList = document.getElementById('players-list');
const btnStart = document.getElementById('btn-start');
const impostorsCountInput = document.getElementById('impostors-count');

function switchScreen(screenElement) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screenElement.classList.add('active');
}

function handleKeyPress(e) {
    if (e.key === 'Enter') {
        addPlayer();
    }
}

function addPlayer() {
    const name = playerNameInput.value.trim();
    if (name && !players.includes(name)) {
        players.push(name);
        playerNameInput.value = '';
        renderPlayers();
    }
}

function removePlayer(name) {
    players = players.filter(p => p !== name);
    renderPlayers();
}

function renderPlayers() {
    playersList.innerHTML = '';
    players.forEach(name => {
        const li = document.createElement('li');
        
        const span = document.createElement('span');
        span.textContent = name;
        
        const btn = document.createElement('button');
        btn.innerHTML = '×';
        btn.className = 'delete-btn';
        btn.onclick = () => removePlayer(name);
        
        li.appendChild(span);
        li.appendChild(btn);
        playersList.appendChild(li);
    });
    
    // Update start button state
    const impostorsCount = parseInt(impostorsCountInput.value) || 1;
    btnStart.disabled = players.length <= impostorsCount;
}

function startGame() {
    const impostorsCount = parseInt(impostorsCountInput.value) || 1;
    
    if (players.length <= impostorsCount) {
        alert('Debe haber más jugadores que impostores.');
        return;
    }
    
    // 1. Choose word
    // commonWords and popWords come from words.js
    const allWords = [...commonWords, ...popWords];
    currentWord = allWords[Math.floor(Math.random() * allWords.length)];
    
    // 2. Select impostors
    let shuffledPlayers = [...players].sort(() => 0.5 - Math.random());
    impostorsList = shuffledPlayers.slice(0, impostorsCount);
    
    // 3. Prepare share list
    renderShareList();
    
    switchScreen(screenShare);
    gameActive = true;
}

function renderShareList() {
    const shareList = document.getElementById('share-list');
    shareList.innerHTML = '';
    
    players.forEach(name => {
        const li = document.createElement('li');
        
        const span = document.createElement('span');
        span.textContent = name;
        
        const isImpostor = impostorsList.includes(name);
        const secretMessage = isImpostor 
            ? `¡Shhh! Eres el IMPOSTOR 🤫. Intenta que no te descubran.` 
            : `Tu palabra secreta es: *${currentWord}* 🕵️‍♂️. ¡Encuentra al impostor!`;
            
        // Use standard Web Share API if available, else fallback to WhatsApp intent
        const btn = document.createElement('button');
        btn.textContent = 'Enviar Rol';
        btn.className = 'btn-share';
        btn.onclick = () => shareRole(name, secretMessage, btn);
        
        li.appendChild(span);
        li.appendChild(btn);
        shareList.appendChild(li);
    });
}

function shareRole(name, message, btnElement) {
    const fullText = `Hola ${name}, este es tu rol para la partida de El Impostor:\n\n${message}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Tu Rol - El Impostor',
            text: fullText
        }).then(() => {
            btnElement.textContent = 'Enviado ✓';
            btnElement.style.backgroundColor = '#15803d'; // green-700
        }).catch(err => {
            console.log('Error sharing', err);
            // Fallback
            fallbackShare(fullText);
        });
    } else {
        fallbackShare(fullText);
        btnElement.textContent = 'Enviado ✓';
        btnElement.style.backgroundColor = '#15803d';
    }
}

function fallbackShare(text) {
    const encodedText = encodeURIComponent(text);
    // Open whatsapp intent
    window.open(`whatsapp://send?text=${encodedText}`, '_blank');
}

function showImpostor() {
    if (!gameActive) return;
    
    if (confirm('¿Estás seguro de que quieres revelar al impostor? ¡Asegúrate de que la partida ha terminado!')) {
        document.getElementById('impostor-names').textContent = impostorsList.join(' y ');
        document.getElementById('secret-word').textContent = currentWord;
        switchScreen(screenReveal);
    }
}

function resetGame() {
    gameActive = false;
    impostorsList = [];
    currentWord = '';
    switchScreen(screenSetup);
}

// Ensure elements reflect state if input changes
impostorsCountInput.addEventListener('change', renderPlayers);
