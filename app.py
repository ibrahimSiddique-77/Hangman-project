
import json
import random
from flask import Flask, render_template, request, redirect, url_for, session

app = Flask(__name__)
app.secret_key = 'your_super_secret_key_here' 

# 1. LOAD WORD BANK
with open("wordbank.json", "r") as f:
    WORD_CATEGORIES = json.load(f)

MAX_ATTEMPTS = 6
HANGMAN_PARTS = ['head', 'body', 'left-arm', 'right-arm', 'left-leg', 'right-leg']

def initialize_game():
    category = random.choice(list(WORD_CATEGORIES.keys()))
    word = random.choice(WORD_CATEGORIES[category]).upper()
    session['word'] = word
    session['category'] = category
    session['guessed_letters'] = [] 
    session['attempts_left'] = MAX_ATTEMPTS
    session['game_over'] = False
    session['message'] = ''

def get_display_word():
    display = ''
    for letter in session['word']: 
        if letter in session['guessed_letters']:
            display += letter + ' '
        else:
            display += '_ '
    return display.strip()

def check_win():
    return all(letter in session['guessed_letters'] for letter in session['word'])

# --- HOME ROUTE (This is your landing page) ---
@app.route('/')
def home():
    return render_template('home.html')

# --- GAME ROUTE ---
@app.route('/game', methods=['GET', 'POST'])
def game():
    if 'word' not in session or (request.method == 'GET' and 'reset' in request.args):
        initialize_game()
        return redirect(url_for('game'))

    if request.method == 'POST' and not session['game_over']:
        guess = request.form.get('guess', '').upper()
        
        if len(guess) == 1 and guess.isalpha() and guess not in session['guessed_letters']:
            session['guessed_letters'].append(guess)
            session['message'] = ''
            if guess not in session['word']:
                session['attempts_left'] -= 1
                session['message'] = f"'{guess}' is incorrect."
            else:
                session['message'] = f"'{guess}' is correct!"
        elif guess in session['guessed_letters']:
            session['message'] = f"You already guessed '{guess}'."
        
        if check_win():
            session['game_over'] = True
            session['message'] = "🎉 Congratulations! You won!"
        elif session['attempts_left'] <= 0:
            session['game_over'] = True
            session['message'] = f"💀 Game Over! The word was: {session['word']}"

    display_word = get_display_word()
    wrong_guesses = MAX_ATTEMPTS - session['attempts_left']
    parts_to_show = HANGMAN_PARTS[:wrong_guesses]

    return render_template(
        'index.html',
        category=session['category'],
        display_word=display_word,
        attempts_left=session['attempts_left'],
        guessed_letters=session['guessed_letters'],
        game_over=session['game_over'],
        message=session['message'],
        parts_to_show=parts_to_show,
        alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    )

if __name__ == '__main__':
    app.run(debug=True)
