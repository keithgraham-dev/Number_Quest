# Number Quest

A browser-based number guessing game built with HTML, CSS, and vanilla JavaScript.

## Run the game

Open `index.html` in a modern web browser. No installation or build step is needed.

## Game screens

The page opens on the Main Menu. **Play** opens Difficulty Selection,
**Statistics** opens the lifetime dashboard, and **Settings** opens the sound
effects controls. Starting a game opens the gameplay screen, and completed
rounds offer Play Again, Change Difficulty, and Main Menu actions.

## Settings

The Settings screen provides a Sound Effects master toggle and a volume slider
from 0% to 100%, initially set to ON and 60%. The displayed volume updates as
the slider moves, and the slider is disabled while sound effects are turned off.
The native Web Audio API generates restrained cues for higher/lower guesses,
round starts, victories, defeats, and key screen navigation. Turning sound off
silences cues without changing the selected volume, and setting volume to 0%
mutes them. Preferences are saved in `localStorage` under
`numberQuest.audioSettings` and persist across page reloads, with defaults of
ON and 60%. Preferences remain saved across browser restarts as well. If
browser storage is unavailable, blocked, or contains invalid data, the game
safely uses defaults or keeps changes for the current page; an accessible
status message explains storage problems.

## How to play

Choose a difficulty and enter a whole number within its range. The game tells you
whether your guess is too high or too low. A correct guess wins the round. Wrong
guesses use an attempt; using all available attempts reveals the secret number.

| Difficulty | Number range | Maximum attempts |
| --- | --- | --- |
| Easy | 1–50 | 10 |
| Medium | 1–100 | 7 |
| Hard | 1–500 | 8 |

Only valid guesses count. Changing the difficulty starts a new round, and
**Restart round** starts a new round at the currently selected difficulty.
Completed rounds show a result panel with the secret number, attempts used, and
score details. The **New Session** control asks for confirmation before resetting
the cumulative session score.

## Scoring

Wins earn the difficulty's base score plus 10% of that score for each unused
attempt. Losses earn zero points. The latest completed round's score and
breakdown, along with the cumulative session score, appear in the game. Restarting
or changing difficulty preserves the session score and latest completed round.
Confirming **New Session** resets the session score and clears the latest-round
display until the next round ends.

## Lifetime statistics

Completed wins and losses update the Statistics dashboard, which includes
overall and per-difficulty results, win rates, total points, and highest
single-round scores. Statistics are saved in this browser using `localStorage`;
they are not uploaded or synchronized between devices. Use **Reset Lifetime
Statistics** on the dashboard to permanently clear those records after
confirmation. This does not reset the current session score or change an active
round.

| Difficulty | Base score |
| --- | ---: |
| Easy | 100 |
| Medium | 150 |
| Hard | 250 |

## Project files

- `index.html` contains the game structure and controls.
- `css/style.css` contains the responsive layout and visual styling.
- `js/script.js` generates the secret number, validates guesses, manages rounds,
  and records browser-local statistics.
