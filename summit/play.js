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

function startGame() {
  const n = +document.getElementById('numPlayers').value;
  const deck = shuffle(makeDeck());
  const players = [];
  for (let i = 0; i < n; i++) {
    const mountain = [];
    for (let j = 0; j < 6; j++) mountain.push({...deck.pop(), idx: j});
    const faceUp = new Set();
    while (faceUp.size < 2) faceUp.add(Math.floor(Math.random() * 6));
    players.push({ name: `Player ${i+1}`, mountain, faceUp, known: new Set(faceUp) });
  }
  const trumpCard = deck.pop();
  const trump = trumpCard.s;
  const discard = [trumpCard];
  state = {
    players, deck, discard, trump, trumpCard,
    current: 0, phase: 'draw', drawn: null,
    ended: false, finalTurns: 0, knocker: null
  };
  document.getElementById('setup').classList.add('hidden');
  document.getElementById('results').classList.add('hidden');
  document.getElementById('game').classList.remove('hidden');
  render();
  setMessage(`${players[0].name}'s turn. Draw a card.`);
}

function render() {
  const { players, deck, discard, trump, current, phase } = state;
  document.getElementById('deckCount').textContent = deck.length;
  const disc = discard[discard.length - 1];
  document.getElementById('discardPile').innerHTML = disc ? `${disc.r}${disc.s}` : 'Empty';
  document.getElementById('discardPile').className = 'pile discard' + (disc && disc.s === trump ? ' trump' : '');

  const mountains = document.getElementById('mountains');
  mountains.innerHTML = '';
  players.forEach((p, pi) => {
    const area = document.createElement('div');
    area.className = 'player-area' + (pi === current ? ' active' : '');
    area.innerHTML = `<strong>${p.name}</strong> ${pi === current ? '(current)' : ''}`;
    const pyr = document.createElement('div');
    pyr.className = 'pyramid';
    const rows = [[0], [1,2], [3,4,5]];
    rows.forEach(rowIdxs => {
      const row = document.createElement('div');
      row.className = 'row';
      rowIdxs.forEach(idx => {
        const c = p.mountain[idx];
        const faceUp = p.faceUp.has(idx) || (pi === current && p.known.has(idx));
        const isTrump = c.s === trump;
        const el = document.createElement('div');
        el.innerHTML = cardHTML({...c, idx}, faceUp, isTrump);
        const cardEl = el.firstChild;
        if (pi === current && phase === 'replace') {
          cardEl.onclick = () => replace(idx);
        }
        row.appendChild(cardEl);
      });
      pyr.appendChild(row);
    });
    area.appendChild(pyr);
    mountains.appendChild(area);
  });

  document.getElementById('drawDeck').disabled = phase !== 'draw' || !deck.length;
  document.getElementById('drawDiscard').disabled = phase !== 'draw' || !discard.length;
  document.getElementById('knockBtn').disabled = phase !== 'action';
  document.getElementById('endRoundBtn').disabled = phase !== 'action';
  document.getElementById('status').textContent = `Trump: ${trump} · ${players[current].name}'s turn`;
}

function setMessage(msg) { document.getElementById('message').textContent = msg; }

function drawFrom(source) {
  if (state.phase !== 'draw') return;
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
  setMessage(`Drew ${card.r}${card.s}. Click a card in your mountain to replace.`);
  render();
}

function replace(idx) {
  if (state.phase !== 'replace' || !state.drawn) return;
  const p = state.players[state.current];
  const old = p.mountain[idx];
  p.mountain[idx] = {...state.drawn, idx};
  p.known.add(idx);
  if (p.faceUp.has(idx)) {
    // stays face up
  }
  state.discard.push(old);
  state.drawn = null;
  state.phase = 'action';
  setMessage('Replaced. Knock, flip your last card to end, or pass.');
  // auto-pass option via ending buttons; for simplicity add a continue
  render();
  // small delay then allow continue by clicking nothing — we'll add pass by ending turn manually
  setTimeout(() => {
    if (state.phase === 'action' && !state.ended) {
      // allow ending or auto-advance if they don't act? For playability, require explicit
    }
  }, 100);
}

function advanceTurn() {
  if (state.ended) {
    state.finalTurns--;
    if (state.finalTurns <= 0) return endRound();
  }
  state.current = (state.current + 1) % state.players.length;
  state.phase = 'draw';
  state.drawn = null;
  if (!state.deck.length && !state.ended) {
    state.ended = true;
    state.finalTurns = state.players.length;
    setMessage('Deck empty. Final turns...');
  }
  render();
  setMessage(`${state.players[state.current].name}'s turn.`);
}

function knock() {
  if (state.phase !== 'action') return;
  state.ended = true;
  state.knocker = state.current;
  state.finalTurns = state.players.length - 1;
  setMessage(`${state.players[state.current].name} knocks! Others get one final turn.`);
  advanceTurn();
}

function flipLastAndEnd() {
  if (state.phase !== 'action') return;
  const p = state.players[state.current];
  const down = [0,1,2,3,4,5].filter(i => !p.faceUp.has(i));
  if (down.length === 0) {
    setMessage('No face-down cards left.');
    return;
  }
  // flip the last one (or all remaining)
  down.forEach(i => p.faceUp.add(i));
  state.ended = true;
  state.finalTurns = state.players.length - 1;
  setMessage(`${p.name} flips their last card(s) and ends the round!`);
  advanceTurn();
}

function endRound() {
  const scores = state.players.map(p => ({ name: p.name, score: scorePlayer(p, state.trump) }));
  scores.sort((a,b) => a.score - b.score);
  const sb = document.getElementById('scoreboard');
  sb.innerHTML = scores.map(s => `<div class="score-row"><span>${s.name}</span><strong>${s.score}</strong></div>`).join('');
  document.getElementById('game').classList.add('hidden');
  document.getElementById('results').classList.remove('hidden');
}

document.getElementById('startBtn').onclick = startGame;
document.getElementById('drawDeck').onclick = () => drawFrom('deck');
document.getElementById('drawDiscard').onclick = () => drawFrom('discard');
document.getElementById('knockBtn').onclick = knock;
document.getElementById('endRoundBtn').onclick = flipLastAndEnd;
document.getElementById('newGameBtn').onclick = () => {
  document.getElementById('results').classList.add('hidden');
  document.getElementById('setup').classList.remove('hidden');
};

// Add a Pass / Continue button dynamically
const controls = document.querySelector('.controls');
const passBtn = document.createElement('button');
passBtn.textContent = 'End Turn';
passBtn.onclick = () => { if (state.phase === 'action') advanceTurn(); };
controls.appendChild(passBtn);
