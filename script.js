
document.addEventListener('DOMContentLoaded', () => {

    // DOM Elements
    const wordDisplay = document.getElementById('word-display');
    const keyboard = document.getElementById('keyboard');
    const remainingGuessesEl = document.getElementById('remaining-guesses');
    const categoryEl = document.getElementById('category');
    const gameMessage = document.getElementById('game-message');
    const resetBtn = document.getElementById('reset-btn');

    // Hangman SVG parts
    const hangmanParts = {
        head: document.getElementById('head'),
        body: document.getElementById('body'),
        leftArm: document.getElementById('left-arm'),
        rightArm: document.getElementById('right-arm'),
        leftLeg: document.getElementById('left-leg'),
        rightLeg: document.getElementById('right-leg'),
        face: document.querySelector('path') // Selects the path element for the mouth
    };

    // Game variables
    let selectedWord = '';
    let correctLetters = [];
    let wrongLetters = [];
    let remainingGuesses = 6;
    let gameOver = false;

    // Categories and words
    const wordCategories = {
        animals: ['ELEPHANT', 'GIRAFFE', 'KANGAROO', 'DOLPHIN', 'CHEETAH'],
        countries: ['CANADA', 'BRAZIL', 'JAPAN', 'GERMANY', 'AUSTRALIA'],
        fruits: ['BANANA', 'WATERMELON', 'PINEAPPLE', 'STRAWBERRY', 'BLUEBERRY']
    };

    // Reset game state
    function initGame() {
        correctLetters = [];
        wrongLetters = [];
        remainingGuesses = 6;
        gameOver = false;
        gameMessage.textContent = '';
        keyboard.innerHTML = '';
        wordDisplay.innerHTML = '';

        // Select random category and word
        const categories = Object.keys(wordCategories);
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        const words = wordCategories[randomCategory];
        selectedWord = words[Math.floor(Math.random() * words.length)];

        // Update UI
        categoryEl.textContent = 'Category: ' + randomCategory.charAt(0).toUpperCase() + randomCategory.slice(1);
        remainingGuessesEl.textContent = `Remaining guesses: ${remainingGuesses}`;

        // Hide all hangman parts
        Object.values(hangmanParts).forEach(part => {
            if (part) part.style.display = 'none';
        });

        // Create word display
        for (let i = 0; i < selectedWord.length; i++) {
            const letterEl = document.createElement('div');
            letterEl.classList.add('word-letter');
            letterEl.dataset.letter = selectedWord[i];
            wordDisplay.appendChild(letterEl);
        }

        // Create keyboard
        for (let i = 65; i <= 90; i++) {
            const letter = String.fromCharCode(i);
            const keyEl = document.createElement('button');
            keyEl.classList.add('keyboard-letter');
            keyEl.textContent = letter;
            keyEl.dataset.letter = letter;
            keyEl.addEventListener('click', () => handleGuess(letter));
            keyboard.appendChild(keyEl);
        }
    }

    // Handle letter guess
    function handleGuess(letter) {
        if (gameOver || correctLetters.includes(letter) || wrongLetters.includes(letter)) {
            return;
        }

        const keyEl = document.querySelector(`.keyboard-letter[data-letter="${letter}"]`);
        
        if (selectedWord.includes(letter)) {
            // Correct guess
            correctLetters.push(letter);
            keyEl.classList.add('correct', 'used');
            updateWordDisplay();

            // Check if player won
            if (checkWin()) {
                gameOver = true;
                gameMessage.textContent = 'Congratulations! You won!';
                gameMessage.style.color = 'green';
            }
        } else {
            // Wrong guess
            wrongLetters.push(letter);
            remainingGuesses--;
            remainingGuessesEl.textContent = `Remaining guesses: ${remainingGuesses}`;
            keyEl.classList.add('wrong', 'used');
            updateHangmanDrawing();

            // Check if player lost
            if (remainingGuesses === 0) {
                gameOver = true;
                gameMessage.textContent = `Game Over! The word was: ${selectedWord}`;
                gameMessage.style.color = 'red';
                
                // Show face
                if (hangmanParts.face) hangmanParts.face.style.display = 'block';

                // Reveal all letters
                document.querySelectorAll('.word-letter').forEach(el => {
                    if (!el.textContent) {
                        el.textContent = el.dataset.letter;
                    }
                });
            }
        }
    }

    // Update Hangman drawing
    function updateHangmanDrawing() {
        switch (wrongLetters.length) {
            case 1:
                if (hangmanParts.head) hangmanParts.head.style.display = 'block';
                break;
            case 2:
                if (hangmanParts.body) hangmanParts.body.style.display = 'block';
                break;
            case 3:
                if (hangmanParts.leftArm) hangmanParts.leftArm.style.display = 'block';
                break;
            case 4:
                if (hangmanParts.rightArm) hangmanParts.rightArm.style.display = 'block';
                break;
            case 5:
                if (hangmanParts.leftLeg) hangmanParts.leftLeg.style.display = 'block';
                break;
            case 6:
                if (hangmanParts.rightLeg) hangmanParts.rightLeg.style.display = 'block';
                break;
        }
    }

    // Update word display with correctly guessed letters
    function updateWordDisplay() {
        document.querySelectorAll('.word-letter').forEach(el => {
            const letter = el.dataset.letter;
            if (correctLetters.includes(letter)) {
                el.textContent = letter;
            }
        });
    }

    // Check if player won
    function checkWin() {
        return selectedWord.split('').every(letter => correctLetters.includes(letter));
    }

    // Keyboard event listener
    document.addEventListener('keydown', (e) => {
        const key = e.key.toUpperCase();
        // Check if the key is a letter (A-Z)
        if (/[A-Z]/.test(key) && key.length === 1) {
            handleGuess(key);
        }
    });

    // Reset button
    resetBtn.addEventListener('click', initGame);

    // Start the game
    initGame();
});
