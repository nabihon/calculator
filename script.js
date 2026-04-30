(() => {
  const screen = document.getElementById('screen');
  const history = document.getElementById('history');
  const keys = document.querySelector('.keys');

  const state = {
    current: '0',
    previous: null,
    op: null,
    justEvaluated: false,
  };

  const OP_SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  const MAX_LEN = 16;

  function format(num) {
    if (num === null || num === undefined || num === '') return '';
    if (typeof num === 'string' && (num === 'Error' || num === '-')) return num;
    const n = typeof num === 'number' ? num : Number(num);
    if (!isFinite(n)) return 'Error';
    if (typeof num === 'string' && num.includes('.') && !state.justEvaluated) {
      return num;
    }
    const abs = Math.abs(n);
    if (abs !== 0 && (abs >= 1e16 || abs < 1e-9)) {
      return n.toExponential(6);
    }
    let s = String(Number(n.toPrecision(12)));
    if (s.length > MAX_LEN) s = n.toPrecision(10);
    return s;
  }

  function render() {
    screen.textContent = format(state.current);
    if (state.previous !== null && state.op) {
      history.textContent = `${format(state.previous)} ${OP_SYMBOLS[state.op]}`;
    } else {
      history.textContent = '';
    }
    document.querySelectorAll('.key.op').forEach((btn) => {
      btn.classList.toggle(
        'active',
        !state.justEvaluated && btn.dataset.op === state.op && state.previous !== null
      );
    });
  }

  function inputNum(d) {
    if (state.current === 'Error' || state.justEvaluated) {
      state.current = d;
      state.justEvaluated = false;
      return;
    }
    if (state.current === '0') {
      state.current = d;
    } else if (state.current.replace(/[-.]/g, '').length < MAX_LEN) {
      state.current += d;
    }
  }

  function inputDot() {
    if (state.current === 'Error') return;
    if (state.justEvaluated) {
      state.current = '0.';
      state.justEvaluated = false;
      return;
    }
    if (!state.current.includes('.')) {
      state.current += '.';
    }
  }

  function clearAll() {
    state.current = '0';
    state.previous = null;
    state.op = null;
    state.justEvaluated = false;
  }

  function toggleSign() {
    if (state.current === 'Error' || state.current === '0') return;
    state.current = state.current.startsWith('-')
      ? state.current.slice(1)
      : '-' + state.current;
    state.justEvaluated = false;
  }

  function percent() {
    if (state.current === 'Error') return;
    const n = Number(state.current);
    state.current = String(n / 100);
    state.justEvaluated = false;
  }

  function compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
    }
    return b;
  }

  function setOp(op) {
    if (state.current === 'Error') return;
    if (state.previous !== null && state.op && !state.justEvaluated) {
      const result = compute(
        Number(state.previous),
        Number(state.current),
        state.op
      );
      if (!isFinite(result)) {
        state.current = 'Error';
        state.previous = null;
        state.op = null;
        return;
      }
      state.previous = result;
      state.current = String(result);
    } else {
      state.previous = Number(state.current);
    }
    state.op = op;
    state.justEvaluated = true;
  }

  function equals() {
    if (state.current === 'Error' || state.previous === null || !state.op) return;
    const result = compute(
      Number(state.previous),
      Number(state.current),
      state.op
    );
    if (!isFinite(result)) {
      state.current = 'Error';
    } else {
      state.current = String(result);
    }
    state.previous = null;
    state.op = null;
    state.justEvaluated = true;
  }

  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button.key');
    if (!btn) return;
    const action = btn.dataset.action;
    switch (action) {
      case 'num': inputNum(btn.dataset.num); break;
      case 'dot': inputDot(); break;
      case 'clear': clearAll(); break;
      case 'sign': toggleSign(); break;
      case 'percent': percent(); break;
      case 'op': setOp(btn.dataset.op); break;
      case 'equals': equals(); break;
    }
    render();
  });

  document.addEventListener('keydown', (e) => {
    const k = e.key;
    if (/^[0-9]$/.test(k)) inputNum(k);
    else if (k === '.') inputDot();
    else if (k === '+' || k === '-' || k === '*' || k === '/') setOp(k);
    else if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); }
    else if (k === 'Escape') clearAll();
    else if (k === 'Backspace') {
      if (state.justEvaluated || state.current === 'Error') {
        clearAll();
      } else if (state.current.length > 1) {
        state.current = state.current.slice(0, -1);
        if (state.current === '-' || state.current === '') state.current = '0';
      } else {
        state.current = '0';
      }
    } else if (k === '%') percent();
    else return;
    render();
  });

  render();
})();
