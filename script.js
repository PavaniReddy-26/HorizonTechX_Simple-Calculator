const displayElement = document.getElementById('fullExpressionDisplay');

let firstOperand = null;
let currentOperator = null;
let secondOperand = null;
let waitingForSecond = false;
let justCalculated = false;
let currentTypingValue = '0';
let darkMode = false;

function updateDisplay() {
  let expression = '';
  
  if (justCalculated) {
    expression = cleanNumber(currentTypingValue);
  }
  else if (currentOperator !== null && waitingForSecond) {
    let firstDisplay = cleanNumber(firstOperand);
    let opSymbol = getOperatorSymbol(currentOperator);
    
    if (secondOperand !== null && secondOperand !== '0') {
      expression = `${firstDisplay} ${opSymbol} ${cleanNumber(secondOperand)}`;
    } else {
      expression = `${firstDisplay} ${opSymbol} `;
    }
  }
  else {
    expression = cleanNumber(currentTypingValue);
  }
  
  displayElement.innerText = expression;
  
  setTimeout(() => {
    const container = document.querySelector('.expression-line');
    if (container) container.scrollLeft = container.scrollWidth;
  }, 5);
}

function getOperatorSymbol(op) {
  switch(op) {
    case '+': return '+';
    case '-': return '−';
    case '*': return '×';
    case '/': return '÷';
    case '%': return '%';
    default: return op;
  }
}

function cleanNumber(num) {
  if (num === null || num === undefined) return '0';
  let numStr = num.toString();
  if (numStr === '') return '0';
  if (numStr.length > 18) {
    let n = parseFloat(numStr);
    if (!isNaN(n)) return n.toExponential(8);
  }
  return numStr;
}

function addDigit(value) {
  if (justCalculated) {
    resetCalculator();
    justCalculated = false;
  }
  
  if (value === '00') {
    value = '00';
  }
  
  if (waitingForSecond) {
    if (secondOperand === null || secondOperand === '0') {
      if (value === '.') {
        secondOperand = '0.';
      } else {
        secondOperand = value;
      }
    } else {
      if (value === '.' && secondOperand.includes('.')) return;
      secondOperand += value;
    }
    currentTypingValue = secondOperand;
    updateDisplay();
  } 
  else if (currentOperator === null) {
    if (firstOperand === null || firstOperand === '0') {
      if (value === '.') {
        firstOperand = '0.';
      } else {
        firstOperand = value;
      }
    } else {
      if (value === '.' && firstOperand.includes('.')) return;
      firstOperand += value;
    }
    currentTypingValue = firstOperand;
    updateDisplay();
  }
}

function handleOperator(op) {
  if (justCalculated) {
    firstOperand = currentTypingValue;
    justCalculated = false;
  }
  
  if (waitingForSecond && firstOperand !== null) {
    currentOperator = op;
    updateDisplay();
    return;
  }
  
  if (firstOperand !== null && currentOperator !== null && secondOperand !== null && !waitingForSecond) {
    performCalculation();
  }
  
  currentOperator = op;
  waitingForSecond = true;
  secondOperand = null;
  currentTypingValue = '0';
  updateDisplay();
}

function performCalculation() {
  if (firstOperand === null || currentOperator === null) return false;
  
  let second = secondOperand !== null ? parseFloat(secondOperand) : parseFloat(currentTypingValue);
  if (isNaN(second)) second = 0;
  
  let first = parseFloat(firstOperand);
  let result;
  
  switch(currentOperator) {
    case '+':
      result = first + second;
      break;
    case '-':
      result = first - second;
      break;
    case '*':
      result = first * second;
      break;
    case '/':
      if (second === 0) {
        alert('Cannot divide by zero!');
        resetCalculator();
        return false;
      }
      result = first / second;
      break;
    case '%':
      if (second === 0) {
        alert('Cannot calculate modulo by zero!');
        resetCalculator();
        return false;
      }
      result = first % second;
      break;
    default:
      return false;
  }
  
  if (Math.abs(result) < 1e-12) result = 0;
  
  let resultStr = result.toString();
  if (resultStr.endsWith('.0')) resultStr = resultStr.slice(0, -2);
  if (!Number.isInteger(result)) resultStr = parseFloat(result.toFixed(10)).toString();
  
  firstOperand = resultStr;
  currentTypingValue = resultStr;
  secondOperand = null;
  currentOperator = null;
  waitingForSecond = false;
  justCalculated = true;
  
  updateDisplay();
  return true;
}

function calculateResult() {
  if (firstOperand !== null && currentOperator !== null) {
    if (secondOperand === null && waitingForSecond) return;
    performCalculation();
  }
}

function resetCalculator() {
  firstOperand = null;
  currentOperator = null;
  secondOperand = null;
  waitingForSecond = false;
  justCalculated = false;
  currentTypingValue = '0';
  updateDisplay();
}

function deleteLast() {
  if (justCalculated) {
    resetCalculator();
    return;
  }
  
  if (waitingForSecond && secondOperand !== null && secondOperand !== '0') {
    if (secondOperand.length === 1 || secondOperand === '00') {
      secondOperand = null;
      currentTypingValue = '0';
    } else {
      secondOperand = secondOperand.slice(0, -1);
      if (secondOperand === '') secondOperand = null;
      currentTypingValue = secondOperand || '0';
    }
  } 
  else if (!waitingForSecond && firstOperand !== null && firstOperand !== '0') {
    if (firstOperand.length === 1 || firstOperand === '00') {
      firstOperand = null;
      currentTypingValue = '0';
    } else {
      firstOperand = firstOperand.slice(0, -1);
      if (firstOperand === '') firstOperand = null;
      currentTypingValue = firstOperand || '0';
    }
  }
  updateDisplay();
}

function toggleTheme() {
  darkMode = !darkMode;
  const body = document.body;
  const toggleBtn = document.getElementById('themeToggle');
  
  if (darkMode) {
    body.classList.add('dark');
    toggleBtn.innerHTML = '☀️';
    toggleBtn.title = 'Light Mode';
  } else {
    body.classList.remove('dark');
    toggleBtn.innerHTML = '🌙';
    toggleBtn.title = 'Dark Mode';
  }
}

function handleKeyboard(e) {
  const key = e.key;
  
  if (/[0-9]/.test(key)) {
    e.preventDefault();
    addDigit(key);
  }
  else if (key === '.') {
    e.preventDefault();
    addDigit('.');
  }
  else if (key === '+') {
    e.preventDefault();
    handleOperator('+');
  }
  else if (key === '-') {
    e.preventDefault();
    handleOperator('-');
  }
  else if (key === '*') {
    e.preventDefault();
    handleOperator('*');
  }
  else if (key === '/') {
    e.preventDefault();
    handleOperator('/');
  }
  else if (key === '%') {
    e.preventDefault();
    handleOperator('%');
  }
  else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    calculateResult();
  }
  else if (key === 'Backspace') {
    e.preventDefault();
    deleteLast();
  }
  else if (key === 'Escape' || key === 'Delete') {
    e.preventDefault();
    resetCalculator();
  }
}

function bindEvents() {
  document.querySelectorAll('.btn-number, .btn-zero, .btn-double-zero, .btn-decimal').forEach(btn => {
    btn.addEventListener('click', () => {
      const num = btn.getAttribute('data-num');
      if (num) addDigit(num);
    });
  });
  
  document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.addEventListener('click', () => {
      const op = btn.getAttribute('data-op');
      if (op === '+') handleOperator('+');
      else if (op === '-') handleOperator('-');
      else if (op === '*') handleOperator('*');
      else if (op === '/') handleOperator('/');
      else if (op === '%') handleOperator('%');
    });
  });
  
  document.getElementById('equalsBtn').addEventListener('click', calculateResult);
  document.getElementById('clearBtn').addEventListener('click', resetCalculator);
  document.getElementById('deleteBtn').addEventListener('click', deleteLast);
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
}

window.addEventListener('load', () => {
  bindEvents();
  window.addEventListener('keydown', handleKeyboard);
  resetCalculator();
});