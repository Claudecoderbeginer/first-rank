// Openings whose full lines are worked out by tools/make_openings.html.
// Each stem is [name, idea, first moves]; the generator completes it and adds the replies
// an opponent can try. from: how many half-moves are fixed before opponents may differ.
// prefer: moves that fit the system, chosen when they are nearly as good as the engine's favourite.
(function () {
  'use strict';
  const W = 'w', B = 'b';
  const c = (id, name, side, level, from, lines, about, stems, more) => Object.assign({ id, name, side, level, from, target: lines, about, stems }, more);

  window.EXTRA_COURSES = [
    // ---------- White ----------
    c('friedliver', 'Fried Liver Attack', W, 'Beginner', 7, 50, 'Knight to g5 against the Two Knights, with an answer to every defence.', [
      ['The sacrifice', 'Take on f7 and chase the king into the centre.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3'],
      ['Main line with ...Na5', 'Win a pawn and retreat in good order.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6'],
      ['Ulvestad with ...b5', 'Step back to f1, the one square that keeps everything together.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 b5 Bf1'],
      ['Fritz with ...Nd4', 'Kick the knight with c3.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nd4 c3'],
      ['Traxler with ...Bc5', 'Take with the bishop and keep your king safe.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7'],
      ['Black grabs e4', 'Punish it with a bishop check on f7.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Bxf7+ Ke7'],
    ]),
    c('evans', 'Evans Gambit', W, 'Intermediate', 7, 45, 'Give the b pawn, take the centre, and attack.', [
      ['Accepted, ...Ba5', 'Build the centre with c3 and d4.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4'],
      ['Accepted, ...Be7', 'Gain time and open the centre.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4'],
      ['Accepted, ...Bc5', 'Hit the bishop again with d4.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Bc5 d4'],
      ['Accepted, ...Bd6', 'The bishop blocks its own pawns.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Bd6 d4'],
      ['Declined', 'Take more space on the queenside.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4'],
    ]),
    c('scotch-gambit', 'Scotch Gambit', W, 'Beginner', 7, 45, 'Leave the d4 pawn and bring the bishop out first.', [
      ['Two Knights with e5', 'Push the knight around and take on d4.', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4'],
      ['With ...Bc5', 'Play c3 and reach a good Italian centre.', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 Nf6 cxd4'],
      ['Black takes on c3', 'Give a second pawn for a fast attack.', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 dxc3 Bxf7+ Kxf7 Qd5+'],
      ['Check on b4', 'Block with c3 and open lines.', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bb4+ c3'],
    ]),
    c('goring', 'Göring Gambit', W, 'Intermediate', 7, 40, 'Offer the c pawn in the Scotch for open lines.', [
      ['Accepted', 'Develop at full speed.', 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bb4 Bc4'],
      ['Declined with ...d5', 'Accept a lone d pawn and play actively.', 'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4'],
      ['Declined with ...Nf6', 'Chase the knight with e5.', 'e4 e5 Nf3 Nc6 d4 exd4 c3 Nf6 e5'],
    ]),
    c('kings-gambit', 'King\'s Gambit', W, 'Advanced', 3, 60, 'The romantic classic: open the f file and go for the king.', [
      ['Kieseritzky', 'Break the pawn chain with h4 and land on e5.', 'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5'],
      ['Modern with ...d5', 'Win the pawn back and develop.', 'e4 e5 f4 exf4 Nf3 d5 exd5 Nf6'],
      ['Fischer with ...d6', 'Take the whole centre.', 'e4 e5 f4 exf4 Nf3 d6 d4'],
      ['Cunningham with ...Be7', 'Develop and do not fear the check on h4.', 'e4 e5 f4 exf4 Nf3 Be7 Bc4'],
      ['Declined with ...Bc5', 'Prepare d4 with c3.', 'e4 e5 f4 Bc5 Nf3 d6 c3'],
      ['Falkbeer with ...d5', 'Take on d5 and challenge the e4 pawn.', 'e4 e5 f4 d5 exd5 e4 d3'],
    ]),
    c('vienna-gambit', 'Vienna Gambit', W, 'Beginner', 5, 52, 'Knight to c3, then f4. A full answer to each reply.', [
      ['Main line with ...d5', 'Take on e5 and challenge the knight.', 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3'],
      ['Accepted', 'Chase the knight home with e5.', 'e4 e5 Nc3 Nf6 f4 exf4 e5'],
      ['Quiet with ...d6', 'Develop and keep the tension.', 'e4 e5 Nc3 Nf6 f4 d6 Nf3'],
      ['Black plays ...Nc6', 'Win space with every move.', 'e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 d4'],
    ]),
    c('center-game', 'Center Game', W, 'Beginner', 3, 40, 'Early queen, long castling, and a quick kingside attack.', [
      ['Main line', 'Castle long and attack.', 'e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O'],
      ['With ...d6', 'Develop and castle long.', 'e4 e5 d4 exd4 Qxd4 Nc6 Qe3 d6 Nc3'],
      ['Black keeps the tension', 'Take the space on offer.', 'e4 e5 d4 d6 Nf3'],
    ], { prefer: ['Qe3', 'Nc3', 'Bd2', 'O-O-O'] }),
    c('spanish-four', 'Four Knights: Spanish', W, 'Intermediate', 7, 50, 'Solid development with bishop to b5 and several traps.', [
      ['Symmetrical', 'Castle, play d3, and pin with Bg5.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5'],
      ['Rubinstein with ...Nd4', 'Keep the bishop and the pressure.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 Ba4'],
      ['With ...Bc5', 'Castle, then look for Nxe5 and d4.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bc5 O-O'],
      ['With ...d6', 'Open the centre with d4.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 d6 d4'],
      ['With ...a6', 'Trade and win the e5 pawn.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 a6 Bxc6 dxc6 Nxe5'],
    ]),
    c('four-knights-a3', 'Four Knights: 4.a3', W, 'Beginner', 7, 35, 'A sly waiting move that makes Black go first.', [
      ['With ...d5', 'Play a reversed Scotch with an extra move.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 a3 d5 Bb5'],
      ['With ...Bc5', 'The fork trick: take on e5, then play d4.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 a3 Bc5 Nxe5 Nxe5 d4'],
      ['With ...g6', 'Open the centre before Black castles.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 a3 g6 d4'],
    ]),
    c('alapin', 'Alapin Sicilian', W, 'Beginner', 3, 50, 'Answer the Sicilian with c3 and build a real centre.', [
      ['With ...Nf6', 'Chase the knight and take the centre.', 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3'],
      ['With ...d5', 'Trade, then gain time on the queen.', 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3'],
      ['With ...e6', 'Gain space with e5, as in the French.', 'e4 c5 c3 e6 d4 d5 e5'],
      ['With ...d6', 'Protect e4 with the bishop.', 'e4 c5 c3 d6 d4 Nf6 Bd3'],
      ['With ...g6', 'Take the centre.', 'e4 c5 c3 g6 d4'],
      ['With ...e5', 'Develop and aim at f7.', 'e4 c5 c3 e5 Nf3 Nc6 Bc4'],
    ]),
    c('smith-morra', 'Smith-Morra Gambit', W, 'Intermediate', 5, 50, 'A pawn for open files and fast development against the Sicilian.', [
      ['Main line with ...d6', 'Queen to e2, rook to d1, then e5.', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2'],
      ['With ...e6', 'Develop and castle.', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4'],
      ['Declined with ...Nf6', 'Push e5 and reach a good Alapin.', 'e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 Nf3'],
      ['Declined with ...d5', 'Take and develop.', 'e4 c5 d4 cxd4 c3 d5 exd5 Qxd5 cxd4'],
      ['Declined with ...d3', 'Take it back with the bishop.', 'e4 c5 d4 cxd4 c3 d3 Bxd3'],
    ], { prefer: ['Nxc3', 'Nf3', 'Bc4', 'O-O', 'Qe2', 'Rd1'] }),
    c('grand-prix', 'Grand Prix Attack', W, 'Beginner', 3, 45, 'f4, Nf3 and a bishop aimed at the king, against the Sicilian.', [
      ['Main setup', 'Trade on c6 or swing the queen to h4.', 'e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bb5'],
      ['With ...d6', 'Keep the same setup.', 'e4 c5 Nc3 d6 f4 g6 Nf3 Bg7 Bc4'],
      ['With ...e6', 'Meet ...d5 calmly.', 'e4 c5 Nc3 e6 f4 d5 Nf3'],
      ['With ...a6', 'Develop and castle.', 'e4 c5 Nc3 a6 f4'],
    ], { prefer: ['f4', 'Nf3', 'Bb5', 'Bc4', 'O-O', 'd3', 'Qe1', 'Qh4'] }),
    c('moscow', 'Moscow Variation', W, 'Intermediate', 5, 45, 'Bishop check on b5: less theory, steady pressure.', [
      ['With ...Bd7', 'Trade bishops and castle.', 'e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O'],
      ['With ...Nc6', 'Castle and prepare c3 and d4.', 'e4 c5 Nf3 d6 Bb5+ Nc6 O-O Bd7 Re1'],
      ['With ...Nd7', 'Open the centre while Black untangles.', 'e4 c5 Nf3 d6 Bb5+ Nd7 O-O'],
    ]),
    c('anti-caro', 'Counter the Caro-Kann', W, 'Intermediate', 2, 50, 'The Advance Variation: space first, then a kingside squeeze.', [
      ['Main line with ...Bf5', 'Develop simply and gain space.', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2'],
      ['Early ...c5', 'Take the pawn and make Black win it back.', 'e4 c6 d4 d5 e5 c5 dxc5'],
      ['With ...g6', 'Build a big centre.', 'e4 c6 d4 d5 e5 g6 Nf3'],
    ]),
    c('anti-french', 'Counter the French', W, 'Intermediate', 2, 50, 'The Advance Variation: lock the centre and hold d4.', [
      ['Main line', 'Protect d4, then expand with b4.', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3'],
      ['With ...Bd7', 'Develop and castle.', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2'],
      ['With ...Nge7', 'Keep the centre firm.', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Nge7'],
      ['Bad bishop trade with ...b6', 'Punish the slow plan.', 'e4 e6 d4 d5 e5 b6 c3'],
    ]),
    c('anti-scandi', 'Counter the Scandinavian: main lines', W, 'Beginner', 5, 40, 'Gain time on the queen with Nc3 and develop faster.', [
      ['Queen to a5', 'Develop and kick the pieces.', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3'],
      ['Queen to d6', 'Take the centre and chase the queen.', 'e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3'],
      ['Queen back to d8', 'Enjoy your lead in development.', 'e4 d5 exd5 Qxd5 Nc3 Qd8 d4'],
    ]),
    c('anti-scandi-side', 'Counter the Scandinavian: sidelines', W, 'Beginner', 3, 35, 'For when Black does not take back with the queen.', [
      ['Modern with ...Nf6', 'Let the knight take and build the centre.', 'e4 d5 exd5 Nf6 d4 Nxd5 Nf3'],
      ['Portuguese with ...Bg4', 'Kick the bishop with f3.', 'e4 d5 exd5 Nf6 d4 Bg4 f3'],
      ['Gambit with ...c6', 'Take the pawn.', 'e4 d5 exd5 c6 dxc6'],
    ], { skip: ['Qxd5'] }),
    c('jobava', 'Jobava London', W, 'Intermediate', 1, 50, 'Knight to c3 and bishop to f4: a London with teeth.', [
      ['Main line', 'Watch for Nb5, hitting c7.', 'd4 d5 Nc3 Nf6 Bf4 e6 e3'],
      ['With ...c5', 'Meet it with e3 and Nb5 ideas.', 'd4 d5 Nc3 Nf6 Bf4 c5 e3'],
      ['With ...a6', 'Black stops Nb5, so develop.', 'd4 d5 Nc3 Nf6 Bf4 a6 e3'],
      ['Against ...g6', 'Set up for a quick attack.', 'd4 Nf6 Nc3 g6 Bf4'],
    ], { prefer: ['Nc3', 'Bf4', 'e3', 'Nb5', 'Nf3'] }),
    c('trompowsky', 'Trompowsky Attack', W, 'Intermediate', 3, 50, 'Bishop to g5 on move two, before Black is ready.', [
      ['With ...Ne4', 'Retreat, then kick the knight with f3.', 'd4 Nf6 Bg5 Ne4 Bf4 c5 f3'],
      ['With ...d5', 'Damage the pawns or build with e3.', 'd4 Nf6 Bg5 d5 Bxf6 exf6 e3'],
      ['With ...e6', 'Take the full centre.', 'd4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6'],
      ['With ...c5', 'Take on f6 and gain space.', 'd4 Nf6 Bg5 c5 Bxf6 gxf6 d5'],
      ['With ...g6', 'Double the pawns.', 'd4 Nf6 Bg5 g6 Bxf6 exf6 e3'],
    ]),
    c('zukertort', 'Colle-Zukertort', W, 'Beginner', 1, 45, 'A calm setup with b3 and Bb2, aimed at e5 and the kingside.', [
      ['Main setup', 'Bishop to b2, knight to e5, then f4.', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2'],
      ['Early ...Bf5', 'Trade the good bishop with Bd3 or break with c4.', 'd4 d5 Nf3 Nf6 e3 Bf5'],
      ['Against ...g6', 'Develop and castle.', 'd4 Nf6 Nf3 g6 e3 Bg7'],
    ], { prefer: ['Nf3', 'e3', 'Bd3', 'b3', 'Bb2', 'O-O', 'Nbd2', 'Ne5'] }),
    c('catalan', 'Catalan Opening', W, 'Advanced', 5, 55, 'The g2 bishop presses on the long diagonal all game.', [
      ['Open Catalan', 'Win the pawn back and keep the pressure.', 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2'],
      ['Early ...dxc4', 'Develop first, then regain the pawn.', 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3'],
      ['Check on b4', 'Block with the bishop.', 'd4 Nf6 c4 e6 g3 Bb4+ Bd2'],
      ['Closed with ...c6', 'Prepare e4.', 'd4 Nf6 c4 e6 g3 d5 Bg2 c6 Nf3 Be7 O-O'],
      ['With ...c5', 'Gain space with d5.', 'd4 Nf6 c4 e6 g3 c5 d5'],
    ], { prefer: ['Bg2', 'Nf3', 'O-O', 'Qc2'] }),
    c('d4-repertoire', '1.d4 repertoire', W, 'Advanced', 1, 75, 'One answer to everything Black can play against 1.d4 and 2.c4.', [
      ['Nimzo-Indian', 'Keep the pawns healthy with Qc2.', 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2'],
      ['King\'s Indian', 'Take the full centre.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2'],
      ['Grünfeld', 'Trade and build a wide centre.', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4'],
      ['Queen\'s Gambit Declined', 'Exchange and play Bg5.', 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5'],
      ['Slav', 'Develop and win the pawn back.', 'd4 d5 c4 c6 Nf3 Nf6 Nc3'],
      ['Queen\'s Gambit Accepted', 'Regain the pawn with the bishop.', 'd4 d5 c4 dxc4 e3'],
      ['Dutch', 'Fianchetto against the weakened king.', 'd4 f5 g3 Nf6 Bg2'],
      ['Benoni', 'Take space with d5.', 'd4 Nf6 c4 c5 d5'],
      ['Budapest', 'Return the pawn for easy development.', 'd4 Nf6 c4 e5 dxe5 Ng4 Nf3'],
      ['Englund Gambit', 'Take the pawn and stay alert.', 'd4 e5 dxe5 Nc6 Nf3'],
    ]),
    c('reti', 'Réti Opening', W, 'Intermediate', 1, 45, 'Control the centre from the side, then strike.', [
      ['Main line', 'Fianchetto, castle, and hit d5 with c4.', 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 c4'],
      ['Against ...c5', 'Same setup, ready for c4 or d4.', 'Nf3 c5 g3 Nc6 Bg2'],
      ['Against ...Nf6 and ...g6', 'Castle and choose your centre.', 'Nf3 Nf6 g3 g6 Bg2 Bg7 O-O'],
      ['London-style defence', 'Hit d5 and b7.', 'Nf3 d5 g3 Bf5 Bg2'],
    ], { prefer: ['g3', 'Bg2', 'O-O', 'c4', 'b3', 'Bb2', 'd3'] }),
    c('english-g3', 'English: 1.c4 e5 2.g3', W, 'Intermediate', 3, 45, 'A Sicilian with colours reversed and an extra move.', [
      ['Reversed Dragon', 'Trade on d5 and press on the long diagonal.', 'c4 e5 g3 Nf6 Bg2 d5 cxd5 Nxd5 Nc3'],
      ['Closed', 'Develop and gain space on the queenside.', 'c4 e5 g3 Nc6 Bg2 g6 Nc3 Bg7'],
      ['With ...c6', 'Break up the centre.', 'c4 e5 g3 c6 d4'],
      ['With ...f5', 'Develop and watch the diagonal.', 'c4 e5 g3 f5 Bg2 Nf6 Nc3'],
    ], { prefer: ['Bg2', 'Nc3', 'Nf3', 'O-O', 'd3'] }),
    c('botvinnik', 'English: Botvinnik System', W, 'Intermediate', 1, 45, 'Pawns on c4 and e4, bishop on g2, knight on e2. A setup, not a theory test.', [
      ['Against ...e5', 'Build the setup, then play f4 or d4.', 'c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4 d6 Nge2 Nge7 O-O O-O d3'],
      ['Against ...c5', 'Hold d5 and expand.', 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4 e6 Nge2'],
      ['Against ...Nf6', 'Same plan.', 'c4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O e4 d6 Nge2'],
    ], { prefer: ['Nc3', 'g3', 'Bg2', 'e4', 'Nge2', 'O-O', 'd3'] }),
    c('larsen', 'Nimzo-Larsen Attack', W, 'Intermediate', 1, 45, 'b3 and Bb2 from move one. Opponents rarely know it.', [
      ['Against ...e5', 'Attack the e5 pawn with Bb5.', 'b3 e5 Bb2 Nc6 e3 d5 Bb5'],
      ['Against ...d5', 'Develop and control e5.', 'b3 d5 Bb2 Nf6 e3'],
      ['Against ...Nf6', 'Keep it flexible.', 'b3 Nf6 Bb2 g6 e3'],
      ['Against ...c5', 'Fight for e5.', 'b3 c5 Bb2 Nc6 e3'],
    ], { prefer: ['Bb2', 'e3', 'Bb5', 'Nf3', 'Be2', 'O-O', 'f4'] }),

    // ---------- Black ----------
    c('petroff', 'Petroff Defence', B, 'Intermediate', 4, 73, 'Attack e4 instead of defending e5. As solid as it gets.', [
      ['Classical', 'Win the pawn back, then support the knight with ...d5.', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3'],
      ['Nimzowitsch with Nc3', 'Trade knights and develop.', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7'],
      ['Steinitz with d4', 'Take on e4 and play ...d5.', 'e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5'],
      ['Cochrane Gambit', 'Take the knight and bring the king home.', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7 Kxf7'],
      ['Three Knights', 'Pin with ...Bb4.', 'e4 e5 Nf3 Nf6 Nc3 Bb4'],
      ['Italian-style Bc4', 'Take the pawn.', 'e4 e5 Nf3 Nf6 Bc4 Nxe4'],
    ]),
    c('traxler', 'Traxler Counterattack', B, 'Advanced', 8, 40, 'Ignore the attack on f7 and go for White\'s king.', [
      ['Knight takes f7', 'Sacrifice on f2 and hunt the king.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kxf2 Nxe4+'],
      ['King declines on f1', 'Bring the queen to e7 or h4.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kf1 Qe7'],
      ['Bishop takes f7', 'Keep the king on e7 and use the f file.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7'],
      ['White plays d4', 'Hit back with ...d5.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 d4 d5'],
    ]),
    c('anti-vienna', 'Counter the Vienna', B, 'Beginner', 3, 40, 'Reach an easy game against 2.Nc3, gambit included.', [
      ['Vienna Gambit', 'Never take on f4. Play ...d5.', 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4'],
      ['Bishop to c4', 'Take on e4: the fork trick wins it back.', 'e4 e5 Nc3 Nf6 Bc4 Nxe4'],
      ['Quiet g3', 'Claim the centre with ...d5.', 'e4 e5 Nc3 Nf6 g3 d5'],
      ['Knight to f3', 'Go into the Four Knights.', 'e4 e5 Nc3 Nf6 Nf3 Nc6'],
    ]),
    c('kan', 'Sicilian Kan', B, 'Intermediate', 4, 52, 'Flexible pawns on e6 and a6, and a queen on c7.', [
      ['Bishop to d3', 'Develop, then decide where the bishop goes.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7'],
      ['Knight to c3', 'Queen to c7 and ...b5.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Nc3 Qc7'],
      ['Maroczy with c4', 'Pin with ...Bb4.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 c4 Nf6 Nc3 Bb4'],
      ['White plays c3', 'Strike with ...d5.', 'e4 c5 Nf3 e6 c3 d5'],
    ], { prefer: ['a6', 'Qc7', 'Nf6', 'b5', 'Bb7'] }),
    c('sicilian-four', 'Sicilian Four Knights', B, 'Intermediate', 4, 45, 'Both knights out fast, with little theory to learn.', [
      ['White takes on c6', 'Recapture and centralise the knight.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Nxc6 bxc6 e5 Nd5'],
      ['Knight to b5', 'Pin with ...Bb4 or cover d6.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Ndb5 Bb4'],
      ['Quiet Be2', 'Pin the knight.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Be2 Bb4'],
      ['White plays c3', 'Strike with ...d5.', 'e4 c5 Nf3 e6 c3 d5'],
    ], { prefer: ['Nf6', 'Nc6', 'Bb4'] }),
    c('okelly', 'O\'Kelly Sicilian', B, 'Beginner', 4, 40, '2...a6 sets a trap: the natural 3.d4 is already wrong.', [
      ['White falls for d4', 'Play ...e5 at once, since Nb5 is impossible.', 'e4 c5 Nf3 a6 d4 cxd4 Nxd4 Nf6 Nc3 e5'],
      ['White plays c3', 'Reach a good Alapin with ...d5.', 'e4 c5 Nf3 a6 c3 d5'],
      ['White plays c4', 'Develop and fight for d4.', 'e4 c5 Nf3 a6 c4 Nc6'],
      ['White plays Nc3', 'Play ...b5 with tempo.', 'e4 c5 Nf3 a6 Nc3 b5'],
    ]),
    c('alekhine', 'Alekhine Defence', B, 'Intermediate', 2, 50, 'Tempt the white pawns forward, then attack them.', [
      ['Modern', 'Pin the knight and pressure e5.', 'e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6'],
      ['Exchange', 'Develop and aim at d4.', 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 cxd6'],
      ['Four Pawns Attack', 'Break the big centre down.', 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6'],
      ['White plays Nc3', 'Claim the centre.', 'e4 Nf6 Nc3 d5'],
    ]),
    c('scandi-mieses', 'Scandinavian: Mieses-Kotroc', B, 'Beginner', 4, 35, 'The 3...Qa5 system in detail: the queen comes out early and knows where to go.', [
      ['Main line', 'Bishop out, then ...c6 and ...e6.', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5'],
      ['Bishop to c4', 'Develop and build the wall.', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bc4 c6'],
      ['White plays d4 first', 'Pressure d4 at once.', 'e4 d5 exd5 Qxd5 d4 Nc6'],
      ['White plays Nf3', 'Pin the knight.', 'e4 d5 exd5 Qxd5 Nf3 Bg4'],
    ]),
    c('qga', 'Queen\'s Gambit Accepted', B, 'Intermediate', 4, 51, 'Take the pawn, give it back, and develop with no problems.', [
      ['Classical', 'Strike at d4 with ...c5.', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6'],
      ['Quick e3', 'Develop and castle.', 'd4 d5 c4 dxc4 e3 Nf6 Bxc4 e6'],
      ['Big centre with e4', 'Attack it immediately.', 'd4 d5 c4 dxc4 e4 Nf6'],
      ['White plays Nc3', 'Develop and hold c4 for a moment.', 'd4 d5 c4 dxc4 Nc3 Nf6'],
    ]),
    c('tarrasch', 'Tarrasch Defence', B, 'Intermediate', 6, 40, 'Accept a lone d pawn for free and active pieces.', [
      ['Rubinstein with g3', 'Develop, castle, and stay active.', 'd4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7'],
      ['White plays e3', 'Keep the tension and develop.', 'd4 d5 c4 e6 Nc3 c5 e3 Nf6'],
      ['White takes on c5', 'Push ...d4 with tempo.', 'd4 d5 c4 e6 Nc3 c5 cxd5 exd5 dxc5 d4'],
    ]),
    c('gruenfeld', 'Grünfeld Defence', B, 'Advanced', 6, 60, 'Let White have the centre, then take it apart.', [
      ['Exchange', 'Pressure d4 with ...c5 and ...Nc6.', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7'],
      ['Russian with Qb3', 'Take on c4 and gain time on the queen.', 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O'],
      ['Bishop to f4', 'Castle and strike with ...c5.', 'd4 Nf6 c4 g6 Nc3 d5 Bf4 Bg7 e3'],
      ['Bishop to g5', 'Jump in with ...Ne4.', 'd4 Nf6 c4 g6 Nc3 d5 Bg5 Ne4'],
      ['Quiet e3', 'Castle and play ...c5.', 'd4 Nf6 c4 g6 Nc3 d5 e3 Bg7'],
    ]),
    c('benoni', 'Modern Benoni', B, 'Advanced', 4, 50, 'Unbalance the game at once with a queenside majority.', [
      ['Classical', 'Fianchetto, then ...a6 and ...b5.', 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7'],
      ['Taimanov with f4', 'Block the check with the f6 knight.', 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 f4 Bg7 Bb5+ Nfd7'],
      ['White avoids d5', 'Take on d4 and develop.', 'd4 Nf6 c4 c5 Nf3 cxd4 Nxd4'],
      ['White plays e3', 'Choose a calm centre.', 'd4 Nf6 c4 c5 e3'],
    ]),
    c('budapest', 'Budapest Gambit', B, 'Beginner', 4, 45, 'Surprise 1.d4 players with ...e5 on move two.', [
      ['Bishop to f4', 'Win the pawn back with check and ...Qe7.', 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7'],
      ['Knight to f3', 'Aim the bishop at f2.', 'd4 Nf6 c4 e5 dxe5 Ng4 Nf3 Bc5 e3 Nc6'],
      ['White plays e4', 'Take back and develop.', 'd4 Nf6 c4 e5 dxe5 Ng4 e4 Nxe5'],
      ['White pushes d5', 'Develop the bishop to c5.', 'd4 Nf6 c4 e5 d5 Bc5'],
    ]),
    c('anti-london', 'Counter the London', B, 'Beginner', 3, 45, 'Hit the London with ...c5 and ...Qb6 before it settles.', [
      ['Main line', 'Pressure b2 and d4.', 'd4 d5 Bf4 c5 e3 Nc6 Nf3 Nf6 c3 Qb6'],
      ['White takes on c5', 'Win the pawn back with a fine centre.', 'd4 d5 Bf4 c5 dxc5 Nc6'],
      ['Jobava with Nc3', 'Stay solid.', 'd4 d5 Bf4 c5 Nc3 Nc6'],
      ['Countergambit e4', 'Take the pawn and develop.', 'd4 d5 Bf4 c5 e4 dxe4'],
    ]),
  ];

  // How far to extend the courses written by hand in openings.js.
  const london = ['Bf4', 'e3', 'Nf3', 'c3', 'Bd3', 'Nbd2', 'h3', 'Bg3'];
  window.EXTEND = {
    italian: { from: 5, target: 125 }, ruy: { from: 5, target: 125 }, scotch: { from: 5, target: 50 }, vienna: { from: 3, target: 52 },
    london: { from: 1, target: 65, prefer: london }, qg: { from: 3, target: 70 }, 'open-sicilian': { from: 2, target: 75 },
    caro: { from: 2, target: 60 }, najdorf: { from: 2, target: 65 }, french: { from: 2, target: 60 }, scandi: { from: 2, target: 35 },
    e5: { from: 2, target: 70 }, kid: { from: 2, target: 75, prefer: ['g6', 'Bg7', 'O-O', 'd6', 'e5'] }, qgd: { from: 2, target: 60 },
  };
})();
