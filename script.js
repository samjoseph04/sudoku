/**
 * Sudoku Game Implementation with Constraint Satisfaction Problem (CSP) Principles
 * 
 * CSP Model:
 * - Variables: Each cell in the 9x9 grid
 * - Domain: {1, 2, 3, 4, 5, 6, 7, 8, 9}
 * - Constraints:
 *   1. AllDifferent(row) - No two cells in the same row have the same value
 *   2. AllDifferent(column) - No two cells in the same column have the same value
 *   3. AllDifferent(3x3_box) - No two cells in the same 3x3 sub-grid have the same value
 */

class SudokuGame {
    constructor() {
        this.board = [];
        this.originalBoard = [];
        this.selectedCell = null;
        this.timerInterval = null;
        this.timeElapsed = 0;
        this.isGameActive = false;
        this.difficulty = 'medium';
        
        this.initializeEventListeners();
        this.loadNewGame();
    }

    /**
     * Generate a random valid Sudoku puzzle
     */
    generatePuzzle(difficulty = 'medium') {
        // Start with empty board
        const board = Array(81).fill(0);
        
        // Fill the board with valid values using backtracking
        this.fillBoard(board, 0);
        
        // Remove numbers based on difficulty
        const cellsToRemove = {
            easy: 30,
            medium: 40,
            hard: 50
        }[difficulty];
        
        let removed = 0;
        while (removed < cellsToRemove) {
            const index = Math.floor(Math.random() * 81);
            if (board[index] !== 0) {
                board[index] = 0;
                removed++;
            }
        }
        
        return board;
    }

    /**
     * Fill the board with valid numbers using backtracking
     */
    fillBoard(board, index) {
        if (index === 81) {
            return true;
        }
        
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        this.shuffleArray(numbers);
        
        for (const num of numbers) {
            if (this.isValidMove(board, index, num)) {
                board[index] = num;
                if (this.fillBoard(board, index + 1)) {
                    return true;
                }
                board[index] = 0;
            }
        }
        
        return false;
    }

    /**
     * Shuffle array for randomization
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    /**
     * CSP Constraint Validation: Check if a number is valid at a position
     * Validates row, column, and 3x3 sub-grid constraints
     */
    isValidMove(board, index, num) {
        const row = Math.floor(index / 9);
        const col = index % 9;
        
        // Check row constraint
        for (let c = 0; c < 9; c++) {
            if (board[row * 9 + c] === num) {
                return false;
            }
        }
        
        // Check column constraint
        for (let r = 0; r < 9; r++) {
            if (board[r * 9 + col] === num) {
                return false;
            }
        }
        
        // Check 3x3 sub-grid constraint
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (board[r * 9 + c] === num) {
                    return false;
                }
            }
        }
        
        return true;
    }

    /**
     * Check if the entire board is valid (all constraints satisfied)
     */
    isBoardValid(board) {
        // Check all cells have values
        for (let i = 0; i < 81; i++) {
            if (board[i] === 0 || board[i] === '') {
                return false;
            }
        }
        
        // Check all constraints
        for (let i = 0; i < 81; i++) {
            const row = Math.floor(i / 9);
            const col = i % 9;
            const value = board[i];
            
            // Temporarily remove this cell's value
            const originalValue = board[i];
            board[i] = 0;
            
            // Check if this value is valid (no constraint violation)
            const isValid = this.isValidMove(board, i, value);
            
            // Restore the value
            board[i] = originalValue;
            
            if (!isValid) {
                return false;
            }
        }
        
        return true;
    }

    /**
     * Load the game UI from the current board state
     */
    loadNewGame() {
        this.stopTimer();
        this.timeElapsed = 0;
        this.updateTimerDisplay();
        
        // Generate a new puzzle
        const puzzle = this.generatePuzzle(this.difficulty);
        this.board = [...puzzle];
        this.originalBoard = [...puzzle];
        this.isGameActive = true;
        this.startTimer();
        
        this.renderGrid();
        this.clearMessage();
    }

    /**
     * Render the Sudoku grid on the page
     */
    renderGrid() {
        const grid = document.getElementById('sudoku-grid');
        grid.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'sudoku-cell';
            cell.dataset.index = i;
            
            const value = this.board[i];
            if (value !== 0) {
                cell.textContent = value;
            }
            
            // Mark prefilled cells
            if (this.originalBoard[i] !== 0) {
                cell.classList.add('prefilled');
            } else {
                cell.classList.add('editable');
            }
            
            cell.addEventListener('click', (e) => this.selectCell(e, i));
            cell.addEventListener('input', (e) => this.handleInput(e, i));
            
            grid.appendChild(cell);
        }
    }

    /**
     * Handle cell selection and keyboard input
     */
    selectCell(e, index) {
        // Don't select prefilled cells
        if (this.originalBoard[index] !== 0) {
            return;
        }
        
        // Remove previous selection
        if (this.selectedCell !== null) {
            const prevCell = document.querySelector(`[data-index="${this.selectedCell}"]`);
            if (prevCell) {
                prevCell.classList.remove('selected');
            }
        }
        
        this.selectedCell = index;
        const cell = e.target;
        cell.classList.add('selected');
        
        // Focus cell for keyboard input
        cell.focus();
    }

    /**
     * Handle numerical input (1-9) or delete
     */
    handleInput(e, index) {
        let input = e.data || e.key;
        
        if (input === 'Backspace' || input === 'Delete' || input === '0') {
            this.board[index] = 0;
            e.target.textContent = '';
        } else if (input >= '1' && input <= '9') {
            const num = parseInt(input);
            this.board[index] = num;
            e.target.textContent = num;
        } else {
            // Invalid input, prevent it
            e.target.textContent = this.board[index] || '';
            return;
        }
        
        e.target.classList.remove('invalid', 'correct');
        this.clearMessage();
    }

    /**
     * Check solution and validate all CSP constraints
     */
    checkSolution() {
        if (!this.isGameActive) {
            return;
        }
        
        const invalidCells = [];
        let isCorrect = true;
        
        // Validate each cell
        for (let i = 0; i < 81; i++) {
            if (this.board[i] === 0 || this.board[i] === '') {
                isCorrect = false;
                continue;
            }
            
            const row = Math.floor(i / 9);
            const col = i % 9;
            const value = this.board[i];
            
            // Check row constraint
            for (let c = 0; c < 9; c++) {
                if (c !== col && this.board[row * 9 + c] === value) {
                    invalidCells.push(i);
                    isCorrect = false;
                    break;
                }
            }
            
            // Check column constraint
            if (isCorrect || !invalidCells.includes(i)) {
                for (let r = 0; r < 9; r++) {
                    if (r !== row && this.board[r * 9 + col] === value) {
                        if (!invalidCells.includes(i)) {
                            invalidCells.push(i);
                        }
                        isCorrect = false;
                        break;
                    }
                }
            }
            
            // Check 3x3 sub-grid constraint
            if (isCorrect || !invalidCells.includes(i)) {
                const boxRow = Math.floor(row / 3) * 3;
                const boxCol = Math.floor(col / 3) * 3;
                for (let r = boxRow; r < boxRow + 3; r++) {
                    for (let c = boxCol; c < boxCol + 3; c++) {
                        if ((r !== row || c !== col) && this.board[r * 9 + c] === value) {
                            if (!invalidCells.includes(i)) {
                                invalidCells.push(i);
                            }
                            isCorrect = false;
                            break;
                        }
                    }
                }
            }
        }
        
        // Highlight invalid cells
        document.querySelectorAll('.sudoku-cell').forEach((cell) => {
            cell.classList.remove('invalid', 'correct');
        });
        
        if (isCorrect && this.isBoardValid(this.board)) {
            this.displaySuccess();
        } else {
            invalidCells.forEach((index) => {
                const cell = document.querySelector(`[data-index="${index}"]`);
                if (cell) {
                    cell.classList.add('invalid');
                }
            });
            
            this.showMessage(
                invalidCells.length > 0 
                    ? `Invalid entries found! ${invalidCells.length} cell(s) with constraint violations.`
                    : 'Puzzle is incomplete. Fill all cells correctly.',
                'error'
            );
        }
    }

    /**
     * Reset current game (clear user inputs)
     */
    resetGame() {
        this.board = [...this.originalBoard];
        this.renderGrid();
        this.clearMessage();
        this.timeElapsed = 0;
        this.updateTimerDisplay();
        this.startTimer();
    }

    /**
     * Display success message and stop timer
     */
    displaySuccess() {
        this.isGameActive = false;
        this.stopTimer();
        
        const minutes = Math.floor(this.timeElapsed / 60);
        const seconds = this.timeElapsed % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        this.showMessage(
            `Congratulations! You solved the puzzle in ${timeString}!`,
            'success'
        );
        
        // Highlight correct cells
        document.querySelectorAll('.sudoku-cell').forEach((cell) => {
            cell.classList.remove('invalid');
            if (!cell.classList.contains('prefilled')) {
                cell.classList.add('correct');
            }
        });
    }

    /**
     * Timer functions
     */
    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timerInterval = setInterval(() => {
            this.timeElapsed++;
            this.updateTimerDisplay();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeElapsed / 60);
        const seconds = this.timeElapsed % 60;
        const timerValue = document.querySelector('.timer-value');
        timerValue.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Message display functions
     */
    showMessage(text, type) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = `message ${type}`;
    }

    clearMessage() {
        const messageEl = document.getElementById('message');
        messageEl.textContent = '';
        messageEl.className = 'message';
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        document.getElementById('check-btn').addEventListener('click', () => {
            this.checkSolution();
        });
        
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.loadNewGame();
        });
        
        document.getElementById('difficulty-select').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.loadNewGame();
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.selectedCell !== null && !this.isGameActive) {
                return;
            }
            
            if (e.key >= '0' && e.key <= '9') {
                if (this.selectedCell !== null && this.originalBoard[this.selectedCell] === 0) {
                    const cell = document.querySelector(`[data-index="${this.selectedCell}"]`);
                    if (cell) {
                        const inputEvent = new Event('input', { bubbles: true });
                        inputEvent.key = e.key;
                        inputEvent.data = e.key;
                        cell.dispatchEvent(inputEvent);
                    }
                }
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                if (this.selectedCell !== null && this.originalBoard[this.selectedCell] === 0) {
                    const cell = document.querySelector(`[data-index="${this.selectedCell}"]`);
                    if (cell) {
                        const inputEvent = new Event('input', { bubbles: true });
                        inputEvent.key = e.key;
                        cell.dispatchEvent(inputEvent);
                    }
                }
            }
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
