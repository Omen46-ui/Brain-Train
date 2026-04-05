//BRAIN TRAIN
document.addEventListener('DOMContentLoaded', () => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const correctImg = 'images/correct.png';
  const fauxImg    = 'images/faux.png';

  // navigation
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');
    document.querySelectorAll(`[data-screen="${id}"]`).forEach(b => b.classList.add('active'));
  }

  document.querySelectorAll('[data-screen]').forEach(btn =>
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.screen;
      if (id) showScreen(id);
    })
  );

  showScreen('home');

  // nom du joueur
  const playerInput = $('#playerName');
  if (playerInput) {
    playerInput.value = localStorage.getItem('bt_joueur') || '';
    playerInput.addEventListener('change', () =>
      localStorage.setItem('bt_joueur', playerInput.value)
    );
  }

  // SCORES
  function getScores() {
    try { return JSON.parse(localStorage.getItem('bt_scores') || '{}'); }
    catch (e) { return {}; }
  }

  function saveScore(game, score) {
    const name = (playerInput && playerInput.value) ? playerInput.value : 'Anonyme';
    const all  = getScores();
    all[game]  = all[game] || [];
    all[game].push({ name, score, date: Date.now() });
    localStorage.setItem('bt_scores', JSON.stringify(all));
    renderScores();
  }

  const GAME_ICONS = {
    'calcul':      'images/calcul.png',
    'mémoire':     'images/memory.png',
    'réflexe':     'images/reflexe.png',
    'anagrammes':  'images/questions.png',
    'défilé':      'images/defile.png',
  };

  const MEDAL_ICONS = [
    'images/medaille.png',
    'images/medaille_argent.png',
    'images/medaille_bronze.png',
  ];

  function renderScores() {
    const container = $('#scoresList');
    if (!container) return;
    const all  = getScores();
    const keys = Object.keys(all);

    if (keys.length === 0) {
      container.innerHTML = `<div class="score-card"><h3>Aucun score</h3><div class="score-entry">Joue pour enregistrer !</div></div>`;
      return;
    }

    container.innerHTML = '';
    for (const game of keys) {
      const top  = all[game].slice().sort((a, b) => b.score - a.score).slice(0, 3);
      const icon = GAME_ICONS[game] || '';
      const card = document.createElement('div');
      card.className = 'score-card';
      card.innerHTML = `
        <h3>${icon ? `<img src="${icon}" class="medal-icon" alt="" />` : ''}${game}</h3>
        <div class="score-entry">${top.map((s, i) =>
          `<img src="${MEDAL_ICONS[i] || ''}" class="medal-icon" alt="" /> ${s.name} : <b>${s.score}</b>`
        ).join('<br>') || '—'}</div>`;
      container.appendChild(card);
    }
  }

  renderScores();

  const resetBtn = $('#resetScores');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    if (confirm('Réinitialiser tous les scores ?')) {
      localStorage.removeItem('bt_scores');
      renderScores();
    }
  });

  function flashFeedback(good) {
    const overlay = $('#feedbackFlash');
    const img     = $('#feedbackImg');
    if (!overlay || !img) return;
    img.src = good ? correctImg : fauxImg;
    overlay.style.display = 'flex';
    img.style.animation = 'none';
    void img.offsetWidth; // forcer le recalcul du rendu
    img.style.animation = '';
    setTimeout(() => { overlay.style.display = 'none'; }, 650);
  }

  function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }


  // JEU 1 — CALCUL EXPRESS

  (function () {
    const exprEl   = $('#mathExpr');
    const answerEl = $('#mathAnswer');
    const submitEl = $('#mathSubmit');
    const startEl  = $('#mathStart');
    const scoreEl  = $('#mathScore');
    const timerEl  = $('#mathTimer');

    let timer = null, timeLeft = 30, score = 0, expected = null;

    function genExpr() {
      const a = randInt(1, 20), b = randInt(1, 20);
      const ops = ['+', '-', '×'];
      const op  = ops[randInt(0, 2)];
      let res;
      if (op === '+') res = a + b;
      if (op === '-') res = a - b;
      if (op === '×') res = a * b;
      expected = res;
      if (exprEl) exprEl.textContent = `${a} ${op} ${b} = ?`;
    }

    function tick() {
      timeLeft--;
      if (timerEl) timerEl.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timer); timer = null;
        finish();
      }
    }

    function finish() {
      setTimeout(() => {
        alert(`⏱ Temps écoulé ! Score final : ${score}`);
        saveScore('calcul', score);
        score = 0; timeLeft = 30;
        if (scoreEl) scoreEl.textContent = 0;
        if (timerEl) timerEl.textContent = 30;
        if (exprEl)  exprEl.textContent  = '?';
        expected = null;
        if (startEl) startEl.textContent = '▶ Démarrer';
      }, 100);
    }

    if (submitEl) submitEl.addEventListener('click', () => {
      if (expected === null || !answerEl) return;
      const val = parseInt(answerEl.value);
      if (!Number.isFinite(val)) return;
      const ok = val === expected;
      flashFeedback(ok);
      score = ok ? score + 1 : Math.max(0, score - 1);
      if (scoreEl) scoreEl.textContent = score;
      answerEl.value = '';
      genExpr();
    });

    if (startEl) startEl.addEventListener('click', () => {
      if (timer) {
        clearInterval(timer); timer = null;
        timeLeft = 30; score = 0;
        if (timerEl) timerEl.textContent = 30;
        if (scoreEl) scoreEl.textContent = 0;
        if (exprEl)  exprEl.textContent  = '?';
        expected = null;
        startEl.textContent = '▶ Démarrer';
        return;
      }
      score = 0; timeLeft = 30;
      if (scoreEl) scoreEl.textContent = 0;
      if (timerEl) timerEl.textContent = 30;
      genExpr();
      if (answerEl) answerEl.focus();
      timer = setInterval(tick, 1000);
      startEl.textContent = '■ Arrêter';
    });

    if (answerEl) answerEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && submitEl) submitEl.click();
    });
  })();

  // JEU 2 — MÉMOIRE COULEURS
  (function () {
    const board    = $('#memBoard');
    const startBtn = $('#memStart');
    const strictBtn= $('#memStrict');
    const strictEl = $('#memStrictState');
    const levelEl  = $('#memLevel');

    const COLORS = ['rouge', 'vert', 'bleu', 'jaune', 'violet', 'orange'];
    let sequence = [], userIdx = 0, playing = false, strict = false, level = 1;

    function buildBoard() {
      if (!board) return;
      board.innerHTML = '';
      for (let i = 0; i < 6; i++) {
        const tile = document.createElement('div');
        tile.className = `mem-tile ${COLORS[i]}`;
        tile.dataset.idx = i;
        tile.addEventListener('click', onTileClick);
        board.appendChild(tile);
      }
    }

    function flashTile(idx, ms = 350) {
      return new Promise(res => {
        const tile = board && board.children[idx];
        if (!tile) return res();
        tile.classList.add('lit');
        setTimeout(() => {
          tile.classList.remove('lit');
          setTimeout(res, 180);
        }, ms);
      });
    }

    async function playSequence() {
      playing = true;
      for (let i = 0; i < sequence.length; i++) {
        await new Promise(r => setTimeout(r, 280));
        await flashTile(sequence[i]);
      }
      playing = false;
    }

    function nextLevel() {
      sequence.push(randInt(0, 5));
      if (levelEl) levelEl.textContent = level;
      userIdx = 0;
      playSequence();
    }

    function onTileClick(e) {
      if (playing) return;
      const idx = parseInt(e.currentTarget.dataset.idx);
      if (sequence[userIdx] === idx) {
        flashTile(idx, 200);
        userIdx++;
        if (userIdx === sequence.length) {
          level++;
          setTimeout(nextLevel, 600);
        }
      } else {
        flashFeedback(false);
        if (strict) {
          setTimeout(() => {
            alert('💥 Perdu ! Retour au niveau 1.');
            level = 1; sequence = []; nextLevel();
          }, 100);
        } else {
          setTimeout(() => {
            alert('❌ Erreur ! Recommence la séquence.');
            userIdx = 0;
            playSequence();
          }, 100);
        }
      }
    }

    if (startBtn) startBtn.addEventListener('click', () => {
      sequence = []; level = 1; nextLevel();
    });

    if (strictBtn) strictBtn.addEventListener('click', () => {
      strict = !strict;
      if (strictEl) strictEl.textContent = strict ? 'ON' : 'OFF';
    });

    buildBoard();
  })();

  // JEU 3 — RÉFLEXE
  (function () {
    const box      = $('#reactBox');
    const timeEl   = $('#reactTime');
    const bestEl   = $('#reactBest');
    let waiting    = false, startTime = 0, timeoutId = null;
    let best       = parseInt(localStorage.getItem('bt_react_best')) || null;

    if (bestEl) bestEl.textContent = best !== null ? best : '—';

    if (box) box.addEventListener('click', () => {
      if (startTime) {
        // Le joueur a cliqué — mesure du temps
        const elapsed = Math.round(performance.now() - startTime);
        if (timeEl) timeEl.textContent = elapsed;
        box.className = 'react-box';
        box.textContent = `⚡ ${elapsed} ms ! Clique pour rejouer`;
        if (!best || elapsed < best) {
          best = elapsed;
          localStorage.setItem('bt_react_best', best);
          if (bestEl) bestEl.textContent = best;
          try { saveScore('réflexe', best); } catch (e) {}
        }
        startTime = 0; waiting = false;
        if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
        return;
      }

      if (waiting) {
        // Cliqué trop tôt
        clearTimeout(timeoutId); timeoutId = null;
        waiting = false;
        box.className = 'react-box';
        box.textContent = '⚠️ Trop tôt ! Clique pour recommencer';
        return;
      }

      // Démarrage
      waiting = true;
      box.className = 'react-box waiting';
      box.textContent = '⏳ Attends...';
      const delay = 800 + Math.random() * 2500;
      timeoutId = setTimeout(() => {
        startTime = performance.now();
        box.className = 'react-box go';
        box.textContent = '🟢 CLIQUE !';
      }, delay);
    });
  })();

  // JEU 4 — DÉFILÉ D'OBJETS (Mémoire 2)
  (function () {
    const stage    = $('#memory2Board');
    const startBtn = $('#mem2Start');
    const input    = $('#mem2Input');
    const submitBtn= $('#mem2Submit');
    const targetEl = $('#targetObject');
    const scoreEl  = $('#mem2Score');

    if (!stage) return;

    const EMOJIS = ['🍎', '🍌', '🍊', '🍇', '🍓', '🍋', '🍉', '🍑'];
    let target = EMOJIS[0], count = 0, score = 0;
    let intervalId = null, animId = null, objects = [];

    function startGame() {
      stage.innerHTML = '';
      objects = []; count = 0;
      target = EMOJIS[randInt(0, EMOJIS.length - 1)];
      if (targetEl) targetEl.textContent = target;

      if (intervalId) clearInterval(intervalId);
      if (animId)     cancelAnimationFrame(animId);

      intervalId = setInterval(() => {
        const emoji = EMOJIS[randInt(0, EMOJIS.length - 1)];
        if (emoji === target) count++;
        const el = document.createElement('div');
        el.className = 'mem2-obj';
        el.textContent = emoji;
        el.style.left  = '0px';
        el.style.top   = randInt(10, stage.clientHeight - 50) + 'px';
        el._speed = 1.5 + Math.random() * 2.5;
        stage.appendChild(el);
        objects.push(el);
      }, 650);

      function animate() {
        for (let i = objects.length - 1; i >= 0; i--) {
          const el = objects[i];
          const x  = parseFloat(el.style.left) + el._speed;
          el.style.left = x + 'px';
          if (x > stage.clientWidth + 50) {
            el.remove();
            objects.splice(i, 1);
          }
        }
        animId = requestAnimationFrame(animate);
      }
      animId = requestAnimationFrame(animate);

      setTimeout(() => {
        clearInterval(intervalId); intervalId = null;
        cancelAnimationFrame(animId); animId = null;
        alert(`⏱ Temps écoulé ! Il y avait ${count} ${target}.`);
      }, 15000);
    }

    if (startBtn) startBtn.addEventListener('click', startGame);

    if (submitBtn) submitBtn.addEventListener('click', () => {
      if (!input) return;
      const val = parseInt(input.value);
      if (!Number.isFinite(val)) return;
      const ok = val === count;
      flashFeedback(ok);
      score = ok ? score + 1 : Math.max(0, score - 1);
      if (scoreEl) scoreEl.textContent = score;
      input.value = '';
      try { if (ok) saveScore('défilé', score); } catch (e) {}
    });
  })();


  // JEU 5 — ANAGRAMMES

  (function () {
    const WORDS = [
      'train', 'pomme', 'avion', 'soleil', 'livre',
      'maison', 'orange', 'banane', 'musique', 'jardin',
      'cheval', 'nuage', 'plage', 'étoile', 'forêt',
      'bateau', 'lumière', 'miroir', 'coucher', 'oiseau'
    ];

    const scrambleEl = $('#anaScramble');
    const answerEl   = $('#anaAnswer');
    const submitEl   = $('#anaSubmit');
    const startEl    = $('#anaStart');
    const scoreEl    = $('#anaScore');
    const timerEl    = $('#anaTimer');

    let current = '', score = 0, timer = null, timeLeft = 60;

    function scramble(word) {
      return word.split('').sort(() => Math.random() - 0.5).join('');
    }

    function nextWord() {
      current = WORDS[randInt(0, WORDS.length - 1)];
      let s = scramble(current);
      // S'assurer que le mélange est visiblement différent du mot original
      let tries = 0;
      while (s === current && tries < 10) { s = scramble(current); tries++; }
      if (scrambleEl) scrambleEl.textContent = s.toUpperCase();
    }

    if (startEl) startEl.addEventListener('click', () => {
      if (timer) {
        clearInterval(timer); timer = null;
        timeLeft = 60; score = 0;
        if (timerEl) timerEl.textContent = 60;
        if (scoreEl) scoreEl.textContent = 0;
        if (scrambleEl) scrambleEl.textContent = '?';
        current = '';
        startEl.textContent = '▶ Démarrer';
        return;
      }
      score = 0; timeLeft = 60;
      if (scoreEl) scoreEl.textContent = 0;
      if (timerEl) timerEl.textContent = 60;
      nextWord();
      if (answerEl) answerEl.focus();
      startEl.textContent = '■ Arrêter';

      timer = setInterval(() => {
        timeLeft--;
        if (timerEl) timerEl.textContent = timeLeft;
        if (timeLeft <= 0) {
          clearInterval(timer); timer = null;
          setTimeout(() => {
            alert(`⏱ Fin ! Score : ${score}`);
            saveScore('anagrammes', score);
            startEl.textContent = '▶ Démarrer';
          }, 100);
        }
      }, 1000);
    });

    if (submitEl) submitEl.addEventListener('click', () => {
      if (!current || !answerEl) return;
      const val = answerEl.value.trim().toLowerCase();
      const ok  = val === current;
      flashFeedback(ok);
      score = ok ? score + 1 : Math.max(0, score - 1);
      if (scoreEl) scoreEl.textContent = score;
      answerEl.value = '';
      if (ok) nextWord();
    });

    if (answerEl) answerEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && submitEl) submitEl.click();
    });
  })();

}); // DOMContentLoaded
