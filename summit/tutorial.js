const steps = [
  {
    title: "Overview",
    html: `
      <h2>Welcome to Summit</h2>
      <p>Summit is a new card game that blends three classics:</p>
      <ul>
        <li><strong>Golf</strong> — mystery mountain + limited peeks, low score wins</li>
        <li><strong>Rummy</strong> — sets and runs give big scoring breaks</li>
        <li><strong>Euchre</strong> — a rotating trump suit that is powerful</li>
      </ul>
      <p>2–4 players · standard 52-card deck · lowest score wins.</p>
      <p>Click the steps above to walk through the rules interactively.</p>
    `
  },
  {
    title: "Setup",
    html: `
      <h2>Setup</h2>
      <p>Deal 6 cards face-down in a <strong>3-2-1 pyramid</strong>.</p>
      <div class="pyramid">
        <div class="pyramid-row"><div class="card back"></div></div>
        <div class="pyramid-row"><div class="card back"></div><div class="card back"></div></div>
        <div class="pyramid-row"><div class="card back"></div><div class="card back"></div><div class="card back"></div></div>
      </div>
      <p>You may look at <strong>any 2</strong> of your cards at the start. The other 4 stay unknown until you replace them or flip them.</p>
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
        <li><strong>Replace</strong> any one card in your pyramid with the drawn card. The card you remove goes to the discard pile (you now know what it was).</li>
        <li>Optionally <strong>end the round</strong> by knocking <em>or</em> by turning your final face-down card face-up. Everyone else gets one more turn.</li>
      </ol>
      <p>You only know the 2 cards you peeked at (plus any you have since replaced or flipped).</p>
    `
  },
  {
    title: "Melds",
    html: `
      <h2>Melds (Rummy)</h2>
      <p>Melds dramatically lower your score (scored at the end when all cards are revealed):</p>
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
    `
  },
  {
    title: "Scoring",
    html: `
      <h2>Scoring</h2>
      <p>At the end of the round, reveal everything and add up your pyramid with these modifiers:</p>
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
