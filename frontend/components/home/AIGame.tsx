"use client";

import { useState } from "react";

const moves = ["Rock", "Paper", "Scissors"] as const;
type Move = 0 | 1 | 2;
type Round = { player: Move; ai: Move; prediction: Move; result: "You win" | "AI wins" | "Draw" };

const icons = [
  <path key="rock" d="M7 21 5 14l4-8 10-3 9 7 1 10-7 6H11z M5 14l11 3 12-7 M16 17l6 9" />,
  <path key="paper" d="M8 3h13l7 7v19H8z M21 3v8h7 M12 16h12 M12 21h12" />,
  <g key="scissors"><circle cx="9" cy="23" r="5"/><circle cx="23" cy="23" r="5"/><path d="m12 19 13-16 M20 19 7 3"/></g>,
];

function predict(history: Round[]): Move {
  const last = history.at(-1)?.player;
  if (last === undefined) return Math.floor(Math.random() * 3) as Move;
  const counts = [0, 0, 0];
  for (let i = 1; i < history.length; i++) {
    if (history[i - 1].player === last) counts[history[i].player]++;
  }
  if (counts.every(count => count === 0)) {
    for (const round of history) counts[round.player]++;
  }
  const highest = Math.max(...counts);
  const tied = counts.map((count, index) => count === highest ? index : -1).filter(index => index >= 0);
  return tied[Math.floor(Math.random() * tied.length)] as Move;
}

export function AIGame() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const latest = rounds.at(-1);
  const playerWins = rounds.filter(round => round.result === "You win").length;
  const aiWins = rounds.filter(round => round.result === "AI wins").length;

  function play(player: Move) {
    const prediction = predict(rounds);
    const ai = ((prediction + 1) % 3) as Move;
    const result = player === ai ? "Draw" : (player - ai + 3) % 3 === 1 ? "You win" : "AI wins";
    setRounds(previous => [...previous, { player, ai, prediction, result }]);
  }

  return (
    <section id="ai-game" className="game-section">
      <div className="portfolio-container">
        <div className="eyebrow"><span /> INTERACTIVE LAB</div>
        <h2>AI Game Arena</h2>
        <p className="section-description">Play rock, paper, scissors against a simple AI that learns your patterns.</p>
        <div className="game-panel">
          <div className="game-panel-header">
            <div><div className="game-title">Pattern opponent</div><p>Choose your move to play a round.</p></div>
            <span className="game-live"><i /> Local session</span>
          </div>
          <div className="game-scores">
            <div><span>You</span><strong>{playerWins}</strong></div>
            <div><span>AI</span><strong>{aiWins}</strong></div>
            <div><span>Rounds</span><strong>{rounds.length}</strong></div>
          </div>
          <div className="game-moves" aria-label="Choose your move">
            {moves.map((move, index) => (
              <button type="button" key={move} onClick={() => play(index as Move)}>
                <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[index]}</svg>
                {move}
              </button>
            ))}
          </div>
          <div className="game-result" role="status" aria-live="polite">
            {latest ? <><strong>{latest.result}</strong><span>You played {moves[latest.player]}. AI played {moves[latest.ai]} and predicted {moves[latest.prediction]}.</span></> : <span>Pick a move to start the match.</span>}
          </div>
          <div className="game-footer">
            <p>The AI uses your previous moves and transitions to predict your next choice. Scores reset when you leave.</p>
            <button type="button" onClick={() => setRounds([])} disabled={!rounds.length}>Reset game</button>
          </div>
        </div>
      </div>
    </section>
  );
}
