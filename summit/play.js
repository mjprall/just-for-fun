const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const SUITS = ['♠','♥','♦','♣'];
const VALUES = {A:1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,J:10,Q:10,K:10};
const FACES = new Set(['J','Q','K']);

let state = {};
let lastSetup = null;
let turnLock = false;
let turnToken = 0;

function makeDeck() {
  const d = [];
  for (const r of RANKS) for (const s of SUITS) d.push({r, s, id: r+s});
  return d;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function cardHTML(c, faceUp, isTrump, isWildCard) {
  if (!faceUp) return `<div class="card face-down" data-idx="${c.idx}"></div>`;
  const cls = ['card', c.s === '♥' || c.s === '♦' ? 'hearts' : '', isWildCard ? 'wild' : (isTrump ? 'trump' : '')].filter(Boolean).join(' ');
  return `<div class="${cls}" data-idx="${c.idx}">${c.r}${c.s}</div>`;
}

function isWild(c, trump) {
  return c.s === trump && FACES.has(c.r);
}
function isPair(cards, trump) {
  if (cards.length !== 2) return false;
  if (cards[0].r === cards[1].r) return true;
  return isWild(cards[0], trump) || isWild(cards[1], trump);
}
function isThree(cards) { return cards.length === 3 && new Set(cards.map(c => c.r)).size === 1; }

function isOrderedRun(ranks, step) {
  let expect = null;
  for (const r of ranks) {
    if (r === null) {
      if (expect !== null) expect += step;
      continue;
    }
    if (expect === null) {
      expect = r + step;
      continue;
    }
    if (r !== expect) return false;
    expect = r + step;
  }
  return true;
}

function isRun(cards, trump) {
  if (cards.length !== 3) return false;
  const ranks = cards.map(c => isWild(c, trump) ? null : RANKS.indexOf(c.r));
  if (ranks.every(r => r === null)) return true;
  return isOrderedRun(ranks, 1) || isOrderedRun(ranks, -1);
}

function scoreMountain(m, trump) {
  let total = 0;
  const bottom = [m[3], m[4], m[5]];
  if (!(isThree(bottom) || isRun(bottom, trump))) {
    for (const c of bottom) if (!isWild(c, trump)) total += VALUES[c.r];
  }
  const mid = [m[1], m[2]];
  if (!isPair(mid, trump)) {
    for (const c of mid) if (!isWild(c, trump)) total += VALUES[c.r];
  }
  if (m[0].s !== trump) total += VALUES[m[0].r];
  return Math.max(0, total);
}

function scorePlayer(p, trump) {
  return scoreMountain(p.mountain, trump);
}

function cardValue(c, trump) {
  if (isWild(c, trump)) return 0;
  if (c.s === trump) return 0;
  return VALUES[c.r];
}

function setButton(id, enabled) {
  const el = document.getElementById(id);
  if (!el) return;
  if (enabled) {
    el.disabled = false;
    el.removeAttribute('disabled');
  } else {
    el.disabled = true;
  }
}

function buildPlayerSelectors() {
  const n = +document.getElementById('numPlayers').value;
  const container = document.getElementById('playerSetup');
  container.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const div = document.createElement('div');
    div.style.margin = '0.5rem 0';
    div.innerHTML = `
      <label>Player ${i+1}:
        <select class="playerType">
          <option value="human" ${i === 0 ? 'selected' : ''}>Human</option>
          <option value="computer" ${i > 0 ? 'selected' : ''}>Computer</option>
        </select>
      </label>
    `;
    container.appendChild(div);
  }
}

document.getElementById('numPlayers').onchange = buildPlayerSelectors;
buildPlayerSelectors();

function dealRound(n, types, difficulty) {
  turnLock = false;
  turnToken++;
  const deck = shuffle(makeDeck());
  const players = [];
  for (let i = 0; i < n; i++) {
    const isComputer = types[i] === 'computer';
    const mountain = [];
    for (let j = 0; j < 6; j++) mountain.push({...deck.pop(), idx: j});
    const faceUp = new Set();
    if (isComputer) {
      while (faceUp.size < 2) faceUp.add(Math.floor(Math.random() * 6));
    }
    players.push({
      name: isComputer ? `Computer ${i+1}` : `Player ${i+1}`,
      isComputer,
      mountain,
      faceUp,
      known: new Set([...faceUp]),
      needsChoice: !isComputer,
      finalActionUsed: false
    });
  }
  const trumpCard = deck.pop();
  const trump = trumpCard.s;
  const discard = [trumpCard];
  let chooser = players.findIndex(p => p.needsChoice);
  if (chooser < 0) chooser = 0;
  state = {
    players, deck, discard, trump, trumpCard,
    current: chooser,
    phase: players.some(p => p.needsChoice) ? 'choose' : 'draw',
    drawn: null,
    ended: false,
    finalTurnsLeft: 0,
    endingPlayer: null,
    endReason: '',
    showAll: false,
    firstPlayerTurn: true,
    difficulty: difficulty || 'medium'
  };
  document.getElementById('setup').classList.add('hidden');
  document.getElementById('results').classList.add('hidden');
  document.getElementById('game').classList.remove('hidden');
  render();
  if (state.phase === 'choose') {
    setMessage(`${players[chooser].name}: click 2 cards to turn face-up to start.`);
  } else {
    setMessage(`${players[0].name}'s turn. Draw from the deck (opening discard locked).`);
    maybeAI();
  }
}

function startGame() {
  const n = +document.getElementById('numPlayers').value;
  const typeSelects = document.querySelectorAll('.playerType');
  const types = Array.from(typeSelects).map(s => s.value);
  const difficulty = document.getElementById('difficulty').value;
  lastSetup = { n, types, difficulty };
  dealRound(n, types, difficulty);
}

function newRound() {
  if (!lastSetup) return startGame();
  dealRound(lastSetup.n, lastSetup.types, lastSetup.difficulty);
}

function isFinalTurn() {
  return state.ended && !state.showAll;
}

function canTakeDiscard() {
  if (!state.discard.length) return false;
  if (state.firstPlayerTurn && state.current === 0) return false;
  return true;
}

function render() {
  const { players, deck, discard, trump, current, phase, showAll, endReason, difficulty, drawn } = state;
  document.getElementById('deckCount').textContent = deck.length;

  const disc = discard[discard.length - 1];
  const discEl = document.getElementById('discardPile');
  discEl.textContent = disc ? `${disc.r}${disc.s}` : 'Empty';
  const discWild = disc && isWild(disc, trump);
  discEl.className = 'pile discard' + (discWild ? ' wild' : (disc && disc.s === trump ? ' trump' : ''));

  const heldEl = document.getElementById('heldPile');
  if (drawn) {
    heldEl.textContent = `${drawn.r}${drawn.s}`;
    const heldWild = isWild(drawn, trump);
    heldEl.className = 'held' + (heldWild ? ' wild' : (drawn.s === trump ? ' trump' : ''));
  } else {
    heldEl.textContent = 'Drawn';
    heldEl.className = 'held empty';
  }

  const mountains = document.getElementById('mountains');
  mountains.innerHTML = '';
  players.forEach((p, pi) => {
    const area = document.createElement('div');
    area.className = 'player-area' + (pi === current && !showAll ? ' active' : '');
    let tag = '';
    if (!showAll && pi === current) {
      tag = isFinalTurn() ? '(final turn)' : '(current)';
    }
    area.innerHTML = `<strong>${p.name}</strong> ${p.isComputer ? `(AI · ${difficulty})` : ''} ${tag}`;
    const pyr = document.createElement('div');
    pyr.className = 'pyramid';
    const rows = [[0], [1,2], [3,4,5]];
    rows.forEach(rowIdxs => {
      const row = document.createElement('div');
      row.className = 'row';
      rowIdxs.forEach(idx => {
        const c = p.mountain[idx];
        const showFace = showAll || p.faceUp.has(idx);
        const isTrump = c.s === trump;
        const wild = isWild(c, trump);
        const el = document.createElement('div');
        el.innerHTML = cardHTML({...c, idx}, showFace, isTrump, wild);
        const cardEl = el.firstChild;
        if (p.faceUp.has(idx)) cardEl.classList.add('public');
        if (!showAll && pi === current && !p.isComputer && !turnLock) {
          if (phase === 'choose') {
            cardEl.onclick = () => chooseStart(idx);
            cardEl.style.cursor = 'pointer';
            cardEl.title = 'Click to select as starting face-up';
          } else if (phase === 'replace') {
            cardEl.onclick = () => replace(idx);
          }
        }
        row.appendChild(cardEl);
      });
      pyr.appendChild(row);
    });
    area.appendChild(pyr);
    mountains.appendChild(area);
  });

  const isHuman = !showAll && !turnLock && players[current] && !players[current].isComputer && phase !== 'choose';
  setButton('drawDeck', isHuman && phase === 'draw' && deck.length > 0);
  setButton('drawDiscard', isHuman && phase === 'draw' && canTakeDiscard());
  setButton('discardDrawn', isHuman && phase === 'replace' && !!drawn);

  let status = '';
  if (showAll) {
    status = endReason ? `Round over — ${endReason}` : 'Round complete';
  } else if (phase === 'choose') {
    status = `${players[current].name} choosing starting cards`;
  } else {
    const finalNote = isFinalTurn() ? ' · FINAL TURN' : '';
    const lockNote = (state.firstPlayerTurn && current === 0 && phase === 'draw') ? ' · discard locked' : '';
    status = `Trump: ${trump} · ${players[current].name}'s turn${finalNote}${lockNote}`;
  }
  document.getElementById('status').textContent = status;
}

function setMessage(msg) { document.getElementById('message').textContent = msg; }

function chooseStart(idx) {
  if (state.phase !== 'choose' || turnLock) return;
  const p = state.players[state.current];
  if (p.faceUp.has(idx)) {
    p.faceUp.delete(idx);
  } else if (p.faceUp.size < 2) {
    p.faceUp.add(idx);
  }
  p.known = new Set(p.faceUp);
  render();
  if (p.faceUp.size === 2) {
    p.needsChoice = false;
    const next = state.players.findIndex((pl, i) => pl.needsChoice && i !== state.current);
    if (next >= 0) {
      state.current = next;
      setMessage(`${state.players[next].name}: click 2 cards to turn face-up to start.`);
      render();
    } else {
      state.phase = 'draw';
      state.current = 0;
      setMessage(`${state.players[0].name}'s turn. Draw from the deck (opening discard locked).`);
      render();
      maybeAI();
    }
  } else {
    setMessage(`${p.name}: select ${2 - p.faceUp.size} more card(s).`);
  }
}

function drawFrom(source) {
  if (state.phase !== 'draw' || state.showAll || turnLock) return;
  const p = state.players[state.current];
  if (state.ended && p.finalActionUsed) return;
  if (source === 'discard' && !canTakeDiscard()) {
    setMessage('First player cannot take the opening discard.');
    return;
  }
  let card;
  if (source === 'deck') {
    if (!state.deck.length) return;
    card = state.deck.pop();
  } else {
    if (!state.discard.length) return;
    card = state.discard.pop();
  }
  state.drawn = card;
  state.phase = 'replace';
  if (state.firstPlayerTurn && state.current === 0) {
    state.firstPlayerTurn = false;
  }
  if (p.isComputer) {
    setTimeout(() => aiAfterDraw(), 500);
  } else {
    setMessage(`Drew ${card.r}${card.s}. Click a mountain card to replace it, or Discard Drawn.`);
  }
  render();
}

function discardDrawn() {
  if (state.phase !== 'replace' || !state.drawn || state.showAll || turnLock) return;
  const p = state.players[state.current];
  if (state.ended && p.finalActionUsed) return;
  const card = state.drawn;
  state.discard.push(card);
  state.drawn = null;
  state.phase = 'draw';
  if (state.ended) p.finalActionUsed = true;
  turnLock = true;
  setMessage(`Discarded ${card.r}${card.s}. Passing turn...`);
  render();
  const token = ++turnToken;
  setTimeout(() => {
    if (token !== turnToken || state.showAll) return;
    turnLock = false;
    advanceTurn();
  }, 500);
}

function replace(idx) {
  if (state.phase !== 'replace' || !state.drawn || state.showAll || turnLock) return;
  const p = state.players[state.current];
  if (state.ended && p.finalActionUsed) return;
  const old = p.mountain[idx];
  p.mountain[idx] = {...state.drawn, idx};
  p.faceUp.add(idx);
  p.known.add(idx);
  state.discard.push(old);
  state.drawn = null;
  if (state.ended) p.finalActionUsed = true;
  turnLock = true;
  render();

  const down = [0,1,2,3,4,5].filter(i => !p.faceUp.has(i));
  if (down.length === 0 && !state.ended) {
    state.ended = true;
    state.endingPlayer = state.current;
    state.finalTurnsLeft = state.players.length - 1;
    state.endReason = `${p.name} flipped their last card`;
    setMessage(`${state.endReason}. Other players get one final turn.`);
    render();
    const token = ++turnToken;
    setTimeout(() => {
      if (token !== turnToken) return;
      turnLock = false;
      advanceTurn();
    }, 700);
    return;
  }

  setMessage(isFinalTurn() ? 'Final turn complete.' : 'Replaced. Passing turn...');
  const token = ++turnToken;
  setTimeout(() => {
    if (token !== turnToken || state.showAll) return;
    turnLock = false;
    advanceTurn();
  }, 500);
}

function bestReplaceScore(p, card, trump) {
  let best = Infinity;
  for (let i = 0; i < 6; i++) {
    const trial = p.mountain.map(c => ({...c}));
    trial[i] = {...card, idx: i};
    const s = scoreMountain(trial, trump);
    if (s < best) best = s;
  }
  return best;
}

function bestReplaceIndex(p, card, trump, difficulty) {
  const candidates = [];
  for (let i = 0; i < 6; i++) candidates.push(i);

  if (difficulty === 'easy') {
    const down = candidates.filter(i => !p.faceUp.has(i));
    const pool = down.length ? down : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let bestIdx = candidates[0];
  let bestScore = Infinity;
  const noise = difficulty === 'medium' ? 4 : 0;

  for (const idx of candidates) {
    const trial = p.mountain.map(c => ({...c}));
    trial[idx] = {...card, idx};
    let s = scoreMountain(trial, trump);
    const old = p.mountain[idx];
    if (cardValue(old, trump) <= cardValue(card, trump) && s >= scoreMountain(p.mountain, trump)) {
      s += 3;
    }
    if (noise && Math.random() < 0.25) s += Math.floor(Math.random() * noise);
    if (s < bestScore || (s === bestScore && cardValue(old, trump) > cardValue(p.mountain[bestIdx], trump))) {
      bestScore = s;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

function shouldTakeDiscard(disc, p, trump, difficulty) {
  if (!disc) return false;
  if (difficulty === 'easy') {
    return (isWild(disc, trump) || disc.s === trump || VALUES[disc.r] <= 5) && Math.random() < 0.55;
  }
  const current = scoreMountain(p.mountain, trump);
  const best = bestReplaceScore(p, disc, trump);
  if (difficulty === 'medium') {
    return best < current || (isWild(disc, trump) && Math.random() < 0.6);
  }
  return best < current || (isWild(disc, trump) && best <= current + 2);
}

function aiAfterDraw() {
  if (turnLock || !state.drawn) return;
  const p = state.players[state.current];
  if (state.ended && p.finalActionUsed) return;
  const card = state.drawn;
  const current = scoreMountain(p.mountain, state.trump);
  const best = bestReplaceScore(p, card, state.trump);
  const diff = state.difficulty;

  if (diff !== 'easy' && best >= current) {
    if (diff === 'hard' || Math.random() < 0.7) {
      discardDrawn();
      return;
    }
  }
  const idx = bestReplaceIndex(p, card, state.trump, diff);
  replace(idx);
}

function advanceTurn() {
  if (state.showAll) return;

  if (state.ended) {
    state.current = (state.current + 1) % state.players.length;
    if (state.current === state.endingPlayer || state.finalTurnsLeft <= 0) {
      return finishRound();
    }
    state.finalTurnsLeft--;
    state.phase = 'draw';
    state.drawn = null;
    render();
    setMessage(`${state.players[state.current].name}'s FINAL TURN (${state.endReason}).`);
    maybeAI();
    return;
  }

  state.current = (state.current + 1) % state.players.length;
  state.phase = 'draw';
  state.drawn = null;
  if (state.firstPlayerTurn && state.current !== 0) {
    state.firstPlayerTurn = false;
  }
  if (!state.deck.length) {
    state.ended = true;
    state.endingPlayer = -1;
    state.finalTurnsLeft = state.players.length;
    state.endReason = 'Deck empty';
    render();
    setMessage(`${state.players[state.current].name}'s FINAL TURN (deck empty).`);
    maybeAI();
    return;
  }
  render();
  setMessage(`${state.players[state.current].name}'s turn.`);
  maybeAI();
}

function maybeAI() {
  if (state.showAll || turnLock) return;
  const p = state.players[state.current];
  if (state.ended && p.finalActionUsed) return;
  if (p.isComputer && state.phase === 'draw') {
    const token = turnToken;
    setTimeout(() => {
      if (token !== turnToken || state.showAll || turnLock) return;
      if (state.ended && p.finalActionUsed) return;
      const disc = state.discard[state.discard.length - 1];
      const canDiscard = canTakeDiscard();
      if (canDiscard && shouldTakeDiscard(disc, p, state.trump, state.difficulty)) {
        drawFrom('discard');
      } else if (state.deck.length) {
        drawFrom('deck');
      } else {
        advanceTurn();
      }
    }, 600);
  }
}

function finishRound() {
  setMessage('Revealing remaining cards for scoring...');
  const token = ++turnToken;
  setTimeout(() => {
    if (token !== turnToken) return;
    state.showAll = true;
    state.players.forEach(p => {
      for (let i = 0; i < 6; i++) p.faceUp.add(i);
    });
    render();
    const scores = state.players.map(p => ({ name: p.name, score: scorePlayer(p, state.trump), isComputer: p.isComputer }));
    scores.sort((a,b) => a.score - b.score);
    const sb = document.getElementById('scoreboard');
    sb.innerHTML = scores.map(s => `<div class="score-row"><span>${s.name} ${s.isComputer ? '(AI)' : ''}</span><strong>${s.score}</strong></div>`).join('');
    const reasonEl = document.getElementById('endReason');
    if (reasonEl) reasonEl.textContent = state.endReason ? `Ended because: ${state.endReason}` : 'Round complete';
    document.getElementById('results').classList.remove('hidden');
    setMessage('Round over. Remaining cards revealed for scoring. Lowest score wins.');
  }, 800);
}

document.getElementById('startBtn').onclick = startGame;
document.getElementById('drawDeck').onclick = () => drawFrom('deck');
document.getElementById('drawDiscard').onclick = () => drawFrom('discard');
document.getElementById('discardDrawn').onclick = discardDrawn;
document.getElementById('newRoundBtn').onclick = newRound;
document.getElementById('newGameBtn').onclick = () => {
  document.getElementById('results').classList.add('hidden');
  document.getElementById('setup').classList.remove('hidden');
  document.getElementById('game').classList.add('hidden');
  buildPlayerSelectors();
};

setButton('discardDrawn', false);
