const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const SUITS = ['♠','♥','♦','♣'];
const VALUES = {A:1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,J:10,Q:10,K:10};

let state = {};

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
function cardHTML(c, faceUp, isTrump) {
  if (!faceUp) return `<div class="card face-down" data-idx="${c.idx}"></div>`;
  const cls = ['card', c.s === '♥' || c.s === '♦' ? 'hearts' : '', isTrump ? 'trump' : ''].filter(Boolean).join(' ');
  return `<div class="${cls}" data-idx="${c.idx}">${c.r}${c.s}</div>`;
}

function isPair(cards) { return cards.length === 2 && cards[0].r === cards[1].r; }
function isThree(cards) { return cards.length === 3 && new Set(cards.map(c => c.r)).size === 1; }
function isRun(cards) {
  if (cards.length !== 3 || new Set(cards.map(c => c.s)).size !== 1) return false;
  const idx = cards.map(c => RANKS.indexOf(c.r)).sort((a,b) => a-b);
  return idx[2] - idx[0] === 2 && idx[1] - idx[0] === 1;
}

function scorePlayer(p, trump) {
  let total = 0;
  const m = p.mountain;
  const bottom = [m[3], m[4], m[5]];
  if (!(isThree(bottom) || isRun(bottom))) {
    for (const c of bottom) if (c.s !== trump) total += VALUES[c.r];
  }
  const mid = [m[1], m[2]];
  if (!isPair(mid)) {
    for (const c of mid) if (c.s !== trump) total += VALUES[c.r];
  }
  if (m[0].s !== trump) total += VALUES[m[0].r];
  return Math.max(0, total);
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

function startGame() {
  const n = +document.getElementById('numPlayers').value;
  const typeSelects = document.querySelectorAll('.playerType');
  const deck = shuffle(makeDeck());
  const players = [];
  for (let i = 0; i < n; i++) {
    const isComputer = typeSelects[i].value === 'computer';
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
      needsChoice: !isComputer
    });
  }
  const trumpCard = deck.pop();
  const trump = trumpCard.s;
  const discard = [trumpCard];
  let chooser = players.findIndex(p => p.needsChoice);
  if (chooser < 0) chooser = 0;
  state = {
    players, deck, discard, trump, trumpCard,
    current: chooser, phase: players.some(p => p.needsChoice) ? 'choose' : 'draw',
    drawn: null,
    ended: false, finalTurnsLeft: 0, endingPlayer: null,
    showAll: false
  };
  document.getElementById('setup').classList.add('hidden');
  document.getElementById('results').classList.add('hidden');
  document.getElementById('game').classList.remove('hidden');
  render();
  if (state.phase === 'choose') {
    setMessage(`${players[chooser].name}: click 2 cards to turn face-up to start.`);
  } else {
    setMessage(`${players[0].name}'s turn. Draw a card.`);
    maybeAI();
  }
}

function isFinalTurn() {
  return state.ended && !state.showAll;
}

function render() {
  const { players, deck, discard, trump, current, phase, showAll } = state;
  document.getElementById('deckCount').textContent = deck.length;
  const disc = discard[discard.length - 1];
  document.getElementById('discardPile').innerHTML = disc ? `${disc.r}${disc.s}` : 'Empty';
  document.getElementById('discardPile').className = 'pile discard' + (disc && disc.s === trump ? ' trump' : '');

  const mountains = document.getElementById('mountains');
  mountains.innerHTML = '';
  players.forEach((p, pi) => {
    const area = document.createElement('div');
    area.className = 'player-area' + (pi === current && !showAll ? ' active' : '');
    const tag = isFinalTurn() && pi === current ? '(final turn)' : (pi === current && !showAll ? '(current)' : '');
    area.innerHTML = `<strong>${p.name}</strong> ${p.isComputer ? '(AI)' : ''} ${tag}`;
    const pyr = document.createElement('div');
    pyr.className = 'pyramid';
    const rows = [[0], [1,2], [3,4,5]];
    rows.forEach(rowIdxs => {
      const row = document.createElement('div');
      row.className = 'row';
      rowIdxs.forEach(idx => {
        const c = p.mountain[idx];
        // Always show any face-up card to everyone.
        // Additionally, the current human sees their own known (previously replaced) cards.
        const isPublicFaceUp = p.faceUp.has(idx);
        const isOwnKnown = (pi === current && !p.isComputer && p.known.has(idx));
        const showFace = showAll || isPublicFaceUp || isOwnKnown;
        const isTrump = c.s === trump;
        const el = document.createElement('div');
        el.innerHTML = cardHTML({...c, idx}, showFace, isTrump);
        const cardEl = el.firstChild;
        if (isPublicFaceUp) cardEl.classList.add('public');
        if (!showAll && pi === current && !p.isComputer) {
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

  const isHumanTurn = !showAll && !players[current].isComputer && phase !== 'choose';
  document.getElementById('drawDeck').disabled = !isHumanTurn || phase !== 'draw' || !deck.length;
  document.getElementById('drawDiscard').disabled = !isHumanTurn || phase !== 'draw' || !discard.length;
  document.getElementById('knockBtn').disabled = true;
  document.getElementById('passBtn').disabled = true;
  const endBtn = document.getElementById('endRoundBtn');
  if (endBtn) endBtn.style.display = 'none';
  document.getElementById('status').textContent = showAll
    ? 'Round complete'
    : phase === 'choose'
      ? `${players[current].name} choosing starting cards`
      : `Trump: ${trump} · ${players[current].name}'s turn${isFinalTurn() ? ' (final)' : ''}`;
}

function setMessage(msg) { document.getElementById('message').textContent = msg; }

function chooseStart(idx) {
  if (state.phase !== 'choose') return;
  const p = state.players[state.current];
  if (p.faceUp.has(idx)) {
    p.faceUp.delete(idx);
    p.known.delete(idx);
  } else if (p.faceUp.size < 2) {
    p.faceUp.add(idx);
    p.known.add(idx);
  }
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
      setMessage(`${state.players[0].name}'s turn. Draw a card.`);
      render();
      maybeAI();
    }
  } else {
    setMessage(`${p.name}: select ${2 - p.faceUp.size} more card(s).`);
  }
}

function drawFrom(source) {
  if (state.phase !== 'draw' || state.showAll) return;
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
  const p = state.players[state.current];
  if (p.isComputer) {
    setTimeout(() => aiReplace(), 500);
  } else {
    setMessage(`Drew ${card.r}${card.s}. Click a mountain card to replace it.`);
  }
  render();
}

function replace(idx) {
  if (state.phase !== 'replace' || !state.drawn || state.showAll) return;
  const p = state.players[state.current];
  const wasFaceUp = p.faceUp.has(idx);
  const old = p.mountain[idx];
  p.mountain[idx] = {...state.drawn, idx};
  p.known.add(idx);
  // Face-up positions stay public face-up for everyone
  if (wasFaceUp) {
    p.faceUp.add(idx);
  } else {
    p.faceUp.delete(idx);
  }
  state.discard.push(old);
  state.drawn = null;
  state.phase = 'action';
  render();

  if (!isFinalTurn()) checkLastCard(p);
  if (state.ended && !isFinalTurn()) return;

  setMessage(isFinalTurn() ? 'Final turn complete.' : 'Replaced. Passing turn...');
  setTimeout(() => {
    if (!state.showAll) advanceTurn();
  }, 700);
}

function checkLastCard(p) {
  if (isFinalTurn()) return;
  const down = [0,1,2,3,4,5].filter(i => !p.faceUp.has(i));
  if (down.length === 0 && !state.ended) {
    state.ended = true;
    state.endingPlayer = state.current;
    state.finalTurnsLeft = state.players.length - 1;
    setMessage(`${p.name} revealed their last card! Other players get one final turn.`);
    render();
    setTimeout(() => advanceTurn(), 800);
  }
}

function aiReplace() {
  const p = state.players[state.current];
  const down = [0,1,2,3,4,5].filter(i => !p.faceUp.has(i));
  const idx = down.length ? down[Math.floor(Math.random() * down.length)] : Math.floor(Math.random() * 6);
  replace(idx);
}

function advanceTurn() {
  if (state.showAll) return;
  if (state.ended) {
    state.finalTurnsLeft--;
    if (state.finalTurnsLeft <= 0) {
      return finishRound();
    }
  }
  state.current = (state.current + 1) % state.players.length;
  if (state.ended && state.current === state.endingPlayer) {
    return finishRound();
  }
  state.phase = 'draw';
  state.drawn = null;
  if (!state.deck.length && !state.ended) {
    state.ended = true;
    state.endingPlayer = -1;
    state.finalTurnsLeft = state.players.length;
    setMessage('Deck empty. Final turns...');
  }
  render();
  if (!state.showAll) {
    setMessage(`${state.players[state.current].name}'s turn${isFinalTurn() ? ' (final)' : ''}.`);
    maybeAI();
  }
}

function maybeAI() {
  if (state.showAll) return;
  const p = state.players[state.current];
  if (p.isComputer && state.phase === 'draw') {
    setTimeout(() => {
      if (state.showAll) return;
      const disc = state.discard[state.discard.length - 1];
      if (disc && (disc.s === state.trump || VALUES[disc.r] <= 5) && Math.random() < 0.55) {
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
  state.showAll = true;
  state.players.forEach(p => {
    for (let i = 0; i < 6; i++) p.faceUp.add(i);
  });
  render();
  const scores = state.players.map(p => ({ name: p.name, score: scorePlayer(p, state.trump), isComputer: p.isComputer }));
  scores.sort((a,b) => a.score - b.score);
  const sb = document.getElementById('scoreboard');
  sb.innerHTML = '<p>All remaining cards revealed. Final board above.</p>' + scores.map(s => `<div class="score-row"><span>${s.name} ${s.isComputer ? '(AI)' : ''}</span><strong>${s.score}</strong></div>`).join('');
  document.getElementById('results').classList.remove('hidden');
  setMessage('Round over. Lowest score wins.');
}

document.getElementById('startBtn').onclick = startGame;
document.getElementById('drawDeck').onclick = () => drawFrom('deck');
document.getElementById('drawDiscard').onclick = () => drawFrom('discard');
document.getElementById('knockBtn').onclick = () => {};
document.getElementById('passBtn').onclick = () => {};
document.getElementById('newGameBtn').onclick = () => {
  document.getElementById('results').classList.add('hidden');
  document.getElementById('setup').classList.remove('hidden');
  document.getElementById('game').classList.add('hidden');
  buildPlayerSelectors();
};
