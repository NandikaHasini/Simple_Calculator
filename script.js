class Calculator {
    constructor(previousOperandElement, currentOperandElement, historyListElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.historyListElement = historyListElement;
        this.clear();
        this.history = [];
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
            return;
        }
        if (['Error', 'NaN', 'Infinity'].includes(this.currentOperand)) {
            this.currentOperand = '0';
            return;
        }
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.shouldResetScreen) {
            this.currentOperand = number;
            this.shouldResetScreen = false;
        } else {
            this.currentOperand = this.currentOperand === '0' && number !== '.'
                ? number.toString()
                : this.currentOperand + number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '0' && this.previousOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetScreen = true;
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '÷':
                computation = prev / current;
                break;
            case '^':
                computation = Math.pow(prev, current);
                break;
            default:
                return;
        }

        const result = computation.toString();
        this.addHistory(`${this.previousOperand} ${this.operation} ${this.currentOperand}`, result);
        this.currentOperand = result;
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    scientific(type) {
        const val = parseFloat(this.currentOperand);
        if (isNaN(val)) return;
        let res;
        switch (type) {
            case 'negate':
                if (this.currentOperand === '0') return;
                this.currentOperand = (parseFloat(this.currentOperand) * -1).toString();
                break;
            case 'sqrt': res = Math.sqrt(val); break;
            case 'sin': res = Math.sin(val * Math.PI / 180); break; // degrees
            case 'cos': res = Math.cos(val * Math.PI / 180); break;
            case 'tan': res = Math.tan(val * Math.PI / 180); break;
            case 'log': res = Math.log10(val); break;
            case '1/x': res = 1 / val; break;
            case '%': res = val / 100; break;
            default: return;
        }
        const result = res.toString();
        this.addHistory(`${type}(${this.currentOperand})`, result);
        this.currentOperand = result;
        this.shouldResetScreen = true;
    }

    addHistory(expr, res) {
        const item = { expr, res };
        this.history = [item, ...this.history].slice(0, 50);
        this.updateHistoryUI();
    }

    updateHistoryUI() {
        if (this.history.length === 0) {
            this.historyListElement.innerHTML = `
                <div style="opacity: 0.3; text-align: center; margin-top: 40px; font-size: 0.8rem;">
                    No history yet
                </div>`;
            return;
        }

        this.historyListElement.innerHTML = this.history.map((item, idx) => `
            <div class="history-item" onclick="calc.recallHistory('${item.res}')">
                <div class="history-expr">${item.expr} =</div>
                <div class="history-res">${item.res}</div>
            </div>
        `).join('');
    }

    recallHistory(val) {
        this.currentOperand = val;
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    updateDisplay() {
        this.currentOperandElement.innerText = this.currentOperand;
        if (this.operation != null) {
            this.previousOperandElement.innerText = `${this.previousOperand} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
    }
}

const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const historyListElement = document.getElementById('history-list');

const calc = new Calculator(previousOperandElement, currentOperandElement, historyListElement);

document.querySelectorAll('[data-action="number"]').forEach(button => {
    button.addEventListener('click', () => {
        calc.appendNumber(button.innerText);
        calc.updateDisplay();
    });
});

document.querySelectorAll('[data-action="operation"]').forEach(button => {
    button.addEventListener('click', () => {
        calc.chooseOperation(button.getAttribute('data-value'));
        calc.updateDisplay();
    });
});

document.querySelector('[data-action="calculate"]').addEventListener('click', () => {
    calc.compute();
    calc.updateDisplay();
});

document.querySelector('[data-action="all-clear"]').addEventListener('click', () => {
    calc.clear();
    calc.updateDisplay();
});

document.getElementById('del-btn').addEventListener('click', () => {
    calc.delete();
    calc.updateDisplay();
});

document.querySelectorAll('[data-action="scientific"]').forEach(button => {
    button.addEventListener('click', () => {
        calc.scientific(button.getAttribute('data-value'));
        calc.updateDisplay();
    });
});

document.getElementById('clear-history').addEventListener('click', () => {
    calc.history = [];
    calc.updateHistoryUI();
});

const clearHistoryIcon = document.getElementById('clear-history-icon');
if (clearHistoryIcon) {
    clearHistoryIcon.addEventListener('click', () => {
        calc.history = [];
        calc.updateHistoryUI();
    });
}

// Keyboard Support
window.addEventListener('keydown', e => {
    if (e.key >= 0 && e.key <= 9) calc.appendNumber(e.key);
    if (e.key === '.') calc.appendNumber('.');
    if (e.key === '=' || e.key === 'Enter') calc.compute();
    if (e.key === 'Backspace') calc.delete();
    if (e.key === 'Escape') calc.clear();
    if (['+', '-', '*', '/'].includes(e.key)) {
        calc.chooseOperation(e.key === '/' ? '÷' : e.key);
    }
    calc.updateDisplay();
});
