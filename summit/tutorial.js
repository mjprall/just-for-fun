const steps = [
  {
    title: "Overview",
    html: `
      <h2>Welcome to Summit</h2>
      <p>Summit is a new card game that blends four classics:</p>
      <ul>
        <li><strong>Golf</strong> — build a low-scoring mountain of cards</li>
        <li><strong>Rummy</strong> — sets and runs give big scoring breaks</li>
        <li><strong>Euchre</strong> — a rotating trump suit that is powerful</li>
        <li><strong>War</strong> — optional direct challenges</li>
      </ul>
      <p>2–4 players · standard 52-card deck · lowest score wins.</p>
      <p>Click the steps above to walk through the rules interactively.</p>
    `
  },
  {
    title: "Setup",
    html: `
      <h2>Setup</h2>
      <p>Deal 6 cards to each player and arrange them face-down in a <strong>3-2-1 pyramid</strong> — your mountain.</p>
      <div class="pyramid">
        <div class="pyramid-row"><div class="card back"></div></div>
        <div class="pyramid-row"><div class="card back"></div><div class="card back"></div></div>
        <div class="pyramid-row"><div class="card back"></div><div class="card back"></div><div class="card back"></div></div>
      </div>
      <p>Flip the top card of the remaining deck to start the discard pile. <strong>Its suit is trump</strong> for the round.</p>
      <div class="example" style="text-align:center;">
        <div class="card trump" style="display:inline-flex; width:80px;">♥A</div>
        <p style="margin:0.5rem 0 0;">Hearts are trump this round</p>
      </div>
    `
  },
  {
    title: "Your Turn",
    html: `
      <h2>On Your Turn</h2>
      <ol>
        <li><strong>Draw</strong> from the draw pile or the discard pile.</li>
        <li><strong>Replace</strong> any one card in your pyramid with the drawn card. Put the replaced card on the discard pile.</li>
        <li>Optionally <strong>challenge</strong> an opponent (see later step).</li>
        <li>Optionally <strong>end the round</strong> by knocking <em>or</em> by turning your final face-down card face-up. Everyone else gets one more turn.</li>
      </ol>
      <p>You may always look at your own mountain cards (including face-down ones).</p>
    `
  },
  {
    title: "Melds",
    html: `
      <h2>Melds (Rummy)</h2>
      <p>Melds dramatically lower your score:</p>
      <div class="example">
        <strong>Bottom row of 3 — three-of-a-kind → those cards score 0</strong>
        <div class="pyramid" style="max-width:280px;">
          <div class="pyramid-row"><div class="card meld">7♠</div><div class="card meld">7♥</div><div class="card meld">7♦</div></div>
        </div>
      </div>
      <div class="example">
        <strong>Bottom row of 3 — run of three (same suit) → subtract 5</strong>
        <div class="pyramid" style="max-width:280px;">
          <div class="pyramid-row"><div class="card meld">5♣</div><div class="card meld">6♣</div><div class="card meld">7♣</div></div>
        </div>
      </div>
      <div class="example">
        <strong>Middle row of 2 — pair → those two cards score 0</strong>
        <div class="pyramid" style="max-width:200px;">
          <div class="pyramid-row"><div class="card meld">K♠</div><div class="card meld">K♥</div></div>
        </div>
      </div>
    `
  },
  {
    title: "Trump",
    html: `
      <h2>Trump (Euchre)</h2>
      <p>The suit of the starter discard card is <strong>trump</strong> for the entire round.</p>
      <p>Every trump card in your mountain scores <strong>0</strong> instead of its normal value.</p>
      <div class="example" style="text-align:center;">
        <div class="card trump" style="display:inline-flex; width:90px; margin:0 0.5rem;">K♥</div>
        <div class="card" style="display:inline-flex; width:90px; margin:0 0.5rem;">K♠</div>
        <p>The King of Hearts (trump) scores 0. The King of Spades scores 10.</p>
      </div>
      <p>Trump also beats any non-trump card in challenges.</p>
    `
  },
  {
    title: "Challenge",
    html: `
      <h2>Challenge (War)</h2>
      <p>After replacing a card you may challenge one opponent:</p>
      <ul>
        <li>Name one of their mountain cards (they reveal it).</li>
        <li>Play one of your mountain cards against it.</li>
        <li>Higher rank wins. <strong>Trump beats everything that is not trump.</strong></li>
        <li>Winner may force the loser to replace the losing card with a random draw-pile card.</li>
      </ul>
      <p>Challenges are optional. Skip them for a pure Golf/Rummy experience.</p>
    `
  },
  {
    title: "Scoring",
    html: `
      <h2>Scoring</h2>
      <p>At the end of the round, add up your pyramid with these modifiers:</p>
      <ul>
        <li>Bottom row three-of-a-kind → 0</li>
        <li>Bottom row run of three → −5</li>
        <li>Middle row pair → 0</li>
        <li>Each trump card → 0</li>
      </ul>
      <div class="example">
        <div class="pyramid">
          <div class="pyramid-row"><div class="card trump">5♥</div></div>
          <div class="pyramid-row"><div class="card meld">K♠</div><div class="card meld">K♥</div></div>
          <div class="pyramid-row"><div class="card meld">7♠</div><div class="card meld">7♥</div><div class="card meld">7♦</div></div>
        </div>
        <p class="score">Score: 0 (top trump) + 0 + 0 (pair) + 0 + 0 + 0 (three-of-a-kind) = 0</p>
      </div>
      <p>Lowest score wins the round. Play several rounds.</p>
    `
  }
];

let current = 0;

function render() {
  const content = document.getElementById("content");
  content.innerHTML = steps[current].html;
  document.querySelectorAll(".step").forEach((btn, i) => {
    btn.classList.toggle("active", i === current);
  });
}

document.querySelectorAll(".step").forEach(btn => {
  btn.addEventListener("click", () => {
    current = Number(btn.dataset.step);
    render();
  });
});

render();
