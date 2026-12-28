# House rules

What the engine plays today. Rows marked **?** are where published rules disagree and we picked one.

The point values live in `src/engine/rules.ts`; the rest is in `cards.ts` and `game.ts`.

## Both versions

| Rule | We play |
|---|---|
| Truco, retruco, vale cuatro | 2, 3, 4. Refused: 1, 2, 3. Only the team that said "quiero" may raise |
| Envido, real envido | 2 and 3, added up as they are raised. Refused: what was there before the last call, at least 1 |
| Raising | Envido at most twice, real envido once, then only falta |
| Falta envido **?** | What the **leading** team needs to win the match |
| When to call envido | Before you play your first card, also as an answer to a truco ("el envido va primero") |
| Who calls envido in 2v2 **?** | Anyone on their turn, not only the pies |
| Who answers in 2v2 | Either partner; the first answer counts |
| Tied envido or flor | Closest to the mano |
| Tied trick (parda) | First tied: the second decides. A later tie: the first trick decides. All tied: the mano |
| Flor | 3 points each. You must sing it before playing, and it cancels the envido |
| Mazo **?** | The whole team folds and the rivals take the current stake (1 with no truco), plus 3 for any flor they had not sung yet |

## Argentinian

| Rule | We play |
|---|---|
| Match | 15 or 30 |
| Flor | Off unless you turn it on before the match |
| Flor against flor | The second team refuses, or calls contraflor or contraflor al resto |
| Refusing a flor **?** | 4 (their 3 plus 1) |
| Contraflor **?** | 6. Refused: 4 |
| Contraflor al resto | Same as the falta. Refused: 4, or 6 after a contraflor |

## Uruguayan

| Rule | We play |
|---|---|
| Match **?** | 30 or 40 |
| Piezas | 2, 4, 5, 11, 10 of the muestra's suit, worth 30, 29, 28, 27, 27 |
| The 12 | If the muestra is a pieza, the 12 of that suit takes its place and value |
| Flor | Always on: three of a suit, two piezas, or one pieza and two other cards that share a suit |
| Flor against flor, no raise **?** | The best one takes 3 |
| Con flor envido **?** | 5. Refused: 3 |
| Contraflor al resto **?** | Same as the falta. Refused: 3, or 5 after a con flor envido |

With 2v2, each flor beyond one per team adds 3 for whoever wins **?**.

## Sources

[Wikipedia, truco uruguayo](https://es.wikipedia.org/wiki/Truco_uruguayo) ·
[Conectagames, truco uruguayo](https://www.conectagames.com/rules/truco_uy?lang=ES) ·
[Pagat, truco argentino](https://www.pagat.com/put/truco_ar.html) ·
[Anota, truco argentino](https://www.anota.com.ar/reglamentos/truco)
