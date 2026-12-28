# How Eloholic labels moves, and how close it gets to chess.com

Eloholic gives every move one of the labels chess.com's Game Review uses, from Brilliant to Blunder. chess.com doesn't publish its rules, so ours were worked out by comparing with games it has labelled.

This page says what each label means here, how we measure the match, how close we are, and what we can't match.

Numbers are from 28 December 2026.

## What each label means

Each position gets a score from Stockfish, which is turned into winning chances from 0% to 100%. A move's loss is the winning chances with best play before it, less the winning chances after it.

The curve is steeper for stronger players, so the same slip costs a 2400 more than a 900. chess.com's labels behave the same way.

| Label | When |
|---|---|
| Brilliant | A sacrifice of two points of material or more that is the best move, or within 5% of it, and leaves you at 45% or better. Not when another move was already winning by eight pawns. |
| Great | The engine's first choice, when the next best move is at least 10% worse and doesn't win as well. |
| Best | The engine's first choice. |
| Excellent | Loses up to 2.5%. |
| Good | Loses up to 5%. |
| Book | A position from master games in the opening book. A game from chess.com also says where chess.com's own book ends in it, and Book ends there too. |
| Inaccuracy | Loses up to 10%. |
| Mistake | Loses more than 10%. |
| Miss | The opponent's last move lost 10% or more and this move gave it back. Also a missed mate in one or two. |
| Blunder | A mistake of over 25% that also loses material within the next few moves, or allows a forced mate. Any loss over 60%. |
| Forced | The only legal move. |

Smaller rules sit on top of these. Some examples:

- A recapture, a capture that just wins material, checkmate, or a move the position leaves no choice about is Best, not Great.
- With a forced mate on the board, the label goes by how many moves the mate got slower.
- In a level ending, every move that keeps it level is Best.
- Small slips in a game that is already won or lost get a kinder label, as on chess.com.

Every number is in [`src/analysis/thresholds.ts`](../src/analysis/thresholds.ts), with the evidence for it in a comment. The rules are in [`src/analysis/classify.ts`](../src/analysis/classify.ts).

## How we measure

We compare with about 1,300 games that chess.com's Game Review has labelled, gathered from public pages and datasets:

- 750 games between titled players with every move labelled.
- 19 games between low-rated players with every move labelled.
- 463 club and event games where only the marks are known: Brilliant, Great, Inaccuracy, Mistake, Miss and Blunder.
- 100 Brilliant moves from 100 games.

The label data is not in this repo, because we have no licence to share it.

`npm run bench:classify` reviews each game with the app's own code and its default settings (Stockfish 19 Lite, depth 16, two lines) and compares the labels move by move.

A new rule is fitted on 250 of the titled games. It then has to hold on the 500 it wasn't fitted on, and on the club and low-rated games. Each change to the labels says in its pull request how many labels it put right and how many it made wrong.

## How close we are

On the 500 titled games no rule was fitted on (37,965 moves):

- **68.7%** of moves get the same label.
- **88.0%** get the same label or the one next to it, such as Excellent for Best.
- **84.1%** agree on the six marks: whether a move is a Brilliant, Great, Inaccuracy, Mistake, Miss or Blunder, and which.

By label:

| Label | chess.com gave | We gave | Same move | Of chess.com's, we match | Of ours, chess.com agrees |
|---|---|---|---|---|---|
| Brilliant | 641 | 664 | 517 | 81% | 78% |
| Great | 1,825 | 1,362 | 1,085 | 59% | 80% |
| Best | 14,411 | 14,994 | 11,714 | 81% | 78% |
| Excellent | 6,639 | 6,807 | 3,679 | 55% | 54% |
| Good | 2,806 | 2,456 | 954 | 34% | 39% |
| Book | 3,684 | 3,772 | 3,586 | 97% | 95% |
| Inaccuracy | 2,331 | 2,859 | 1,088 | 47% | 38% |
| Mistake | 3,232 | 2,848 | 1,831 | 57% | 64% |
| Miss | 1,196 | 1,198 | 784 | 66% | 65% |
| Blunder | 817 | 622 | 444 | 54% | 71% |
| Forced | 383 | 383 | 383 | 100% | 100% |

On the other sets:

- 250 titled games used for fitting: 68.9% the same label.
- 19 low-rated games: 66.4% the same label.
- 100 Brilliants: we find 86.
- Games with marks only: of chess.com's marks, we give the same one to 59.4% in 91 club games, 62.4% in 282 Titled Tuesday games and 67.7% in 90 PogChamps games.

## What we can't match, and why

**chess.com doesn't always agree with itself.** In 11 games that were reviewed twice on chess.com, at least 10% of the labels differed between the two reviews. So no outside tool can pass about 90%.

**The engine is different.** chess.com scores positions with its own engine on its servers. Eloholic runs a small Stockfish in your browser. When we put chess.com's own scores and best moves in place of ours, on titled games where they are known, the same rules reached about 83%, against 67% with our engine at the time. That makes the engine the largest part of the gap, not the rules. Searching deeper didn't help: on one set, depth 18 agreed a little less than depth 16 and took 2.5 to 3 times as long. The full-size Stockfish, tried on 17 games, didn't bring the labels closer either.

**The fine labels are close calls.** Three in five disagreements are between neighbouring labels. Best against Excellent alone is 31% of them. Excellent and Good are two and a half points of winning chances apart, and our engine's score for a position is on average about three points away from chess.com's. Good is our weakest label.

**Little is known about club players.** Games with every move labelled are nearly all between titled players. For players rated 1000 to 2000 we know only the marks, in 91 games. So for them Best, Excellent and Good rest on what holds for titled and low-rated players.

**The rules are written by hand.** We don't train a model on chess.com's reviews. Each rule has to be something a person can read, and has to hold on games it wasn't fitted on.

## If a label looks wrong

[Open a move label issue](https://github.com/isharghura/eloholic/issues/new?template=move-label.yml) with the game, the move, and what chess.com called it if you know. One move won't change a rule, but a pattern across games does.

To change a rule yourself, see [Changing move labels or accuracy](../CONTRIBUTING.md#changing-move-labels-or-accuracy).
