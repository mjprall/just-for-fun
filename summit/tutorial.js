const steps = [
  {
    title: "Overview",
    html: `
      <h2>Welcome to Summit</h2>
      <p>Summit is a new card game that blends three classics:</p>
      <ul>
        <li><strong>Golf</strong> — mystery mountain + two face-up cards, low score wins</li>
        <li><strong>Rummy</strong> — sets and runs give big scoring breaks</li>
        <li><strong>Euchre</strong> — a rotating trump suit that is powerful and wild in runs</li>
      </ul>
      <p>2–4 players · standard 52-card deck · lowest score wins.</p>
      <p><a href="play.html">Play now</a> or click the steps above to walk through the rules.</p>
    `
  },
  {
    title: "Setup",
    html: `
      <h2>Setup</h2>
      <p>Deal 6 cards face-down in a <strong>3-2-1 pyramid</strong>.</p>
      <div class="pyramid">
        <div class="pyramid-row"><div class="card back"></div></div>
        <div class="pyramid-row"><div class="card">K♥</div><div class="card back"></div></div>
        <div class="pyramid-row"><div class="card back"></div><div class="card">7♠</div><div class="card back"></div></div>
      </div>
      <p>Turn <strong>any 2</strong> of your cards face-up. These stay face-up for everyone. The other 4 remain face-down until you replace them.</p>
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
        <li><strong>Choose one:</strong>
          <ul>
            <li><strong>Replace</strong> any one card in your pyramid with the drawn card. The removed card goes to the discard. The new card becomes face-up.</li>
            <li><strong>Discard</strong> the drawn card without changing your mountain.</li>
          </ul>
        </li>
        <li>Your turn ends. Play passes to the next player.</li>
      </ol>
      <p><strong>First player exception:</strong> On the first turn of the round, the first player <em>cannot</em> take the opening discard (the trump card). They must draw from the deck.</p>
      <p>The round ends when a player replaces their last face-down card, or the deck runs out. Everyone else then gets one final turn.</p>
    `
  },
  {
    title: "Melds",
    html: `
      <h2>Melds (Rummy)</h2>
      <p>Melds score 0 at the end when all cards are revealed:</p>
      <div class="example">
        <strong>Bottom row of 3 — three-of-a-kind → 0</strong>
        <div class="pyramid" style="max-width:280px;">
          <div class="pyramid-row"><div class="card meld">7♠</div><div class="card meld">7♥</div><div class="card meld">7♦</div></div>
        </div>
      </div>
      <div class="example">
        <strong>Bottom row of 3 — run in order left to right (any suits) → 0</strong>
        <div class="pyramid" style="max-width:280px;">
          <div class="pyramid-row"><div class="card meld">5♣</div><div class="card meld">6♥</div><div class="card meld">7♦</div></div>
        </div>
        <p>Ascending order. Descending (7-6-5) also counts.</p>
      </div>
      <div class="example">
        <strong>Trump is wild, but order still matters</strong>
        <div class="pyramid" style="max-width:280px;">
          <div class="pyramid-row"><div class="card meld">5♣</div><div class="card meld">6♦</div><div class="card trump meld">K♥</div></div>
        </div>
        <p>5-6-trump is in order (wild completes 5-6-7). 6-trump-7 is <em>not</em> in order.</p>
      </div>
      <div class="example">
        <strong>Middle row of 2 — pair → 0</strong>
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
      <p>Trump is also <strong>wild</strong> in bottom-row runs — it can fill a gap or stand in for a missing rank. The run must still be in order left to right (ascending or descending).</p>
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
        <li>Bottom row run of three (in order left to right, ascending or descending, any suits; trump is wild) → 0</li>
        <li>Middle row pair → 0</li>
        <li>Each trump card → 0</li>
      </ul>
      <div class="example">
        <div class="pyramid">
          <div class="pyramid-row"><div class="card trump">5♥</div></div>
          <div class="pyramid-row"><div class="card meld">K♠</div><div class="card meld">K♥</div></div>
          <div class="pyramid-row"><div class="card meld">7♠</div><div class="card meld">7♥</div><div class="card meld">7♦</div></div>
        </div>
        <p class="score">Score: 0</p>
      </div>
      <p>Lowest score wins the round. Play several rounds.</p>
    `
  },
  {
    title: "FAQ",
    html: `
      <h2>FAQ</h2>
      <p><strong>Can I discard a drawn card without playing it?</strong><br>
      Yes. After you draw, you may replace a mountain card or discard the drawn card. Discarding ends your turn without changing your mountain.</p>

      <p><strong>Does a run have to be in order?</strong><br>
      Yes. The bottom row must read ascending or descending left to right. 5-6-7 counts; 6-8-7 does not. Trump is wild but order still matters.</p>

      <p><strong>Does the run have to be the same suit?</strong><br>
      No. Any suits. Trump is wild in the run.</p>

      <p><strong>Can the first player take the opening discard?</strong><br>
      No. On the first turn, the first player must draw from the deck. After that, anyone may take the discard.</p>

      <p><strong>When does the round end?</strong><br>
      When a player replaces their last face-down card, or the deck runs out. Every other player then gets one final turn.</p>

      <p><strong>Can I look at my face-down cards?</strong><br>
      No. Only the two you chose at the start, plus any you have replaced, are known to you. Face-up cards are visible to everyone.</p>

      <p><strong>How do we decide the match?</strong><br>
      Best of 5 rounds is the standard. A 100-point cumulative variant is also common.</p>

      <p><a href="play.html">Play now</a></p>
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
