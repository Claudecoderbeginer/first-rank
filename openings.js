// Opening courses. Each line is: [name, idea, moves].
// Text in {braces} explains the move before it, and is shown wherever that position comes up in the course.
// tests.html checks that every move is legal and that your side is never left clearly worse.
(function () {
  'use strict';

  const COURSES = [
    { id: 'italian', name: 'Italian Game', side: 'w', level: 'Beginner', about: 'Quick development and early pressure on f7. The best first opening for most players.', lines: [
      ['Quiet main line', 'Build slowly with c3 and d3, then move the b1 knight to f1 and g3.', 'e4 {Takes the centre and frees the queen and bishop.} e5 Nf3 {Develops and attacks the e5 pawn.} Nc6 Bc4 {Aims at f7, the square only the king protects.} Bc5 c3 {Prepares d4 and gives the bishop a retreat on c2.} Nf6 d3 {Keeps e4 safe. There is no rush.} d6 O-O O-O Re1 {Supports e4 and clears f1 for the knight.} a6 a4 {Gains space and stops ...b5.} Ba7 h3 {Stops a pin with ...Bg4.} h6 Nbd2 {On its way to f1 and g3.}'],
      ['Centre break with d4', 'Open the centre at once. After the trades your queen hits b7 and the d5 knight.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 {The direct plan: hit the bishop and take the centre.} exd4 cxd4 Bb4+ Bd2 {Blocks the check and offers a trade.} Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 {Attacks d5 twice and looks at b7.} Nce7 O-O O-O Rfe1 {Takes the open file.} c6'],
      ['Fried Liver Attack', 'Give up a knight to drag the king to e6, then attack the pinned d5 knight.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 {Two pieces now attack f7.} d5 exd5 Nxd5 Nxf7 {The sacrifice. The king must come out.} Kxf7 Qf3+ {Check, and a second attacker on d5.} Ke6 Nc3 {A third attacker on the pinned knight.} Ncb4 Qe4 {Keeps the pin and looks at e5.} c6 a3 {Chases the defender away.} Na6 d4 {Opens the centre around the king.}'],
      ['Fried Liver: knight to e7', 'The same attack when Black defends with the other knight move.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nce7 d4 {Open lines before the king can hide.} c6 Bg5 {Pins down the defender on e7.} h6 Bxe7 Bxe7 O-O-O {The last rook joins straight on the d file.}'],
      ['Two Knights main line', 'Black gives a pawn for activity. Stay calm, retreat, and keep the extra pawn.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 {Black avoids the Fried Liver and hits your bishop.} Bb5+ {Win a pawn with check.} c6 dxc6 bxc6 Be2 {Back to safety.} h6 Nf3 e4 Ne5 {An active square.} Bd6 d4 exd3 Nxd3 {You are a pawn up with a solid position.} Qc7'],
      ['Traxler Counterattack', 'Black ignores the threat to f7. Take with the bishop, not the knight, and get castled.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 {A wild trap: taking with the knight lets ...Bxf2+ in.} Bxf7+ {The safe way to win the pawn.} Ke7 Bb3 {Step back. The black king has lost castling.} Rf8 O-O {King safety first.} d6 Nc3'],
      ['Hungarian Defence', 'Black plays it safe. Take the centre and enjoy more space.', 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 {Black is passive, so take the centre.} d6 Nc3 Nf6 h3 {No pin on g4.} O-O O-O'],
      ['Legal\'s Mate', 'A famous trap: the queen is bait, and three small pieces give mate.', 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 {Ask the bishop where it is going.} Bh5 Nxe5 {Breaks the pin. If Black takes the queen, it is mate.} Bxd1 Bxf7+ Ke7 Nd5# {Checkmate with bishop and two knights.}'],
      ['Blackburne trap refused', 'Black hopes you will take on e5. Do not. Trade knights and castle.', 'e4 e5 Nf3 Nc6 Bc4 Nd4 {A trap: Nxe5 runs into ...Qg5.} Nxd4 {Simply trade.} exd4 O-O {You are far ahead in development.} d6 c3 {Opens the centre while Black is behind.} dxc3 Nxc3'],
      ['Evans Gambit', 'Give a wing pawn to win time and build a big centre.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 {A pawn for speed.} Bxb4 c3 {Hits the bishop and prepares d4.} Ba5 d4 exd4 O-O {Development matters more than the pawn.} Nge7 cxd4 d5 exd5 Nxd5 Qb3 {Pressure on d5 and f7.}'],
      ['Evans Gambit declined', 'Black keeps the bishop back. Take space on the queenside.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 {Threatens to trap the bishop with a5.} a6 Nc3 Nf6 Nd5 {Jumps into the centre.}'],
    ] },

    { id: 'ruy', name: 'Ruy Lopez', side: 'w', level: 'Intermediate', about: 'Long-term pressure on the e5 pawn. The classic choice of champions.', lines: [
      ['Closed, Chigorin', 'Prepare d4 with c3 and h3, then bring the b1 knight around to the kingside.', 'e4 e5 Nf3 Nc6 Bb5 {Pressures the knight that defends e5.} a6 Ba4 {Keep the bishop and the tension.} Nf6 O-O {Castle first. The e4 pawn can be won back.} Be7 Re1 {Now e4 is really protected.} b5 Bb3 d6 c3 {Gives the bishop a home on c2 and supports d4.} O-O h3 {Stops ...Bg4 before playing d4.} Na5 Bc2 c5 d4 {The break everything was preparing.} Qc7 Nbd2 {Heading for f1 and g3.}'],
      ['Closed, Breyer', 'Black reroutes the knight to d7. Keep the centre and continue Nf1-g3.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 {Protects e4 so the knight is free to move.} Re8 Nf1 c5'],
      ['Avoiding the Marshall', 'When Black castles before ...d6, a4 sidesteps the dangerous Marshall Attack.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 {Avoids 8.c3 d5, the Marshall Attack.} Bb7 d3 d6 Nbd2'],
      ['Open Variation', 'Black takes on e4. Win the pawn back and attack the advanced knight.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 {Open the centre while the black king is still there.} b5 Bb3 d5 dxe5 Be6 c3 {Saves the good bishop from ...Na5.} Bc5 Nbd2 {Challenges the strong knight.} O-O Bc2'],
      ['Exchange Variation', 'Double Black\'s pawns, trade queens, and play for the better endgame.', 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {Trades bishop for knight to damage the pawns.} dxc6 O-O f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 {Queens are off and your kingside pawns are healthier.}'],
      ['Berlin endgame', 'Black loses castling but has the bishop pair. Use your lead in development.', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 {Attack the centre at once.} Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ {The black king can no longer castle.} Kxd8 Nc3'],
      ['Berlin with Re1', 'A simple answer to the Berlin: win the pawn back and keep an easy position.', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 {Opens the e file.} Be7 Bf1 {Keeps the bishop.} Nxe5 Rxe5 O-O d4'],
      ['Old Steinitz', 'Black is solid but cramped. Take the whole centre.', 'e4 e5 Nf3 Nc6 Bb5 d6 d4 {Take space.} Bd7 Nc3 Nf6 O-O Be7 Re1 {Now Bxc6 followed by dxe5 is a threat.}'],
      ['Modern Steinitz', 'Support d4 with c3 and keep a strong centre.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 c3 {Supports d4 so you can retake with a pawn.} Bd7 d4 Nf6 O-O'],
      ['Schliemann Gambit', 'Black attacks early with ...f5. Keep the centre closed and develop.', 'e4 e5 Nf3 Nc6 Bb5 f5 d3 {Solid. You do not need to grab anything.} fxe4 dxe4 Nf6 O-O Bc5 Qd3 {Protects e4 and looks at c4.}'],
      ['Bird Defence', 'Trade on d4 and use your lead in development.', 'e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4 O-O c6 Bc4 {Back to the f7 diagonal.} d5 exd5 cxd5 Bb5+ {A useful check that disturbs Black.}'],
      ['Classical Defence', 'Meet ...Bc5 with c3 and d4, gaining time on the bishop.', 'e4 e5 Nf3 Nc6 Bb5 Bc5 c3 {Prepares d4 with tempo.} Nf6 O-O O-O d4 Bb6 Bg5 {Pins the knight.}'],
    ] },

    { id: 'scotch', name: 'Scotch Game', side: 'w', level: 'Beginner', about: 'Open the centre on move three and get active pieces fast.', lines: [
      ['Classical with ...Bc5', 'Defend d4, play c3, and develop calmly.', 'e4 e5 Nf3 Nc6 d4 {Opens the centre straight away.} exd4 Nxd4 {Your knight is strong in the middle.} Bc5 Be3 {Defends d4 and sets up tricks against c5.} Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O {Offers the e4 pawn for a lead in development.}'],
      ['Mieses Variation', 'Push e5, kick the knight, and use the awkward black queen.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 {Trade first so e5 comes with tempo.} bxc6 e5 {Chases the knight.} Qe7 Qe2 {Unpins and protects e5.} Nd5 c4 Ba6 b3 {Protects c4.}'],
      ['Mieses with ...Nb6', 'Black retreats the other way. Develop and keep the space.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Nb6 Nc3 Qe6 Qe4 {Centralised and ready for Bd3.}'],
      ['Steinitz queen raid', 'Let Black take on e4 and chase the king instead.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4 {Greedy. It attacks e4 but wastes time.} Nc3 Bb4 Be2 {Develop and allow the pawn grab.} Qxe4 Nb5 {Threatens the fork on c7.} Bxc3+ bxc3 Kd8 O-O {The black king is stuck in the middle.}'],
      ['Early trade on d4', 'Your queen sits happily in the centre, since no knight can chase it.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 {No knight is left to attack the queen.} d6 Nc3 Nf6 Bc4 Be7 O-O O-O'],
      ['Check on b4', 'Block with c3 and win time on the bishop.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bb4+ c3 {Gains time.} Bc5 Be3 Bb6 Nf5 {Attacks g7 and offers a good trade.}'],
    ] },

    { id: 'vienna', name: 'Vienna Game', side: 'w', level: 'Beginner', about: 'Knight to c3 first, then f4. An attacking opening with many traps.', lines: [
      ['Gambit main line', 'Black replies in the centre. Challenge the e4 knight and finish development.', 'e4 e5 Nc3 {Protects e4 so that f4 is possible.} Nf6 f4 {The Vienna Gambit.} d5 {The best reply.} fxe5 Nxe4 Nf3 {Stops ...Qh4+ ideas.} Be7 d4 O-O Bd3 {Challenges the strong knight.} f5 exf6'],
      ['Gambit accepted', 'Black takes on f4, so e5 chases the knight all the way home.', 'e4 e5 Nc3 Nf6 f4 exf4 e5 {The knight has no good square.} Ng8 Nf3 d6 d4 {A big centre for one pawn.} dxe5 Qe2 {Pins and wins the pawn back.} Be7 Qxe5'],
      ['Gambit with ...d6', 'A quiet reply. Develop, pin, and castle.', 'e4 e5 Nc3 Nf6 f4 d6 Nf3 Nc6 Bb5 {Pins the knight and adds pressure on e5.} Bd7 d3'],
      ['Gambit with ...Nc6', 'Black lets the e5 pawn go. Chase both knights.', 'e4 e5 Nc3 Nf6 f4 Nc6 {A natural mistake.} fxe5 Nxe5 d4 {Gains time on the knight.} Ng6 e5 {And now on the other one.} Ng8 Nf3 d5 Bd3'],
      ['Queen to g4', 'When Black copies with ...Bc5, hit g7 at once.', 'e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 {Attacks g7 right away.} g6 Qf3 {Now it aims at f7.} Nf6 Nge2 d6 d3'],
      ['Bishop to b4', 'Trade on f6 and build a solid centre.', 'e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bb4 Bg5 {Pins the knight.} h6 Bxf6 Bxc3+ bxc3 Qxf6 Ne2 {Keeps f4 possible later.}'],
      ['Frankenstein-Dracula', 'Wild complications where you win a rook and Black gets an attack.', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 {Threatens mate on f7.} Nd6 Bb3 Nc6 Nb5 {Threatens the defender on d6.} g6 Qf3 f5 Qd5 {Mate on f7 again.} Qe7 Nxc7+ Kd8 Nxa8 b6'],
    ] },

    { id: 'london', name: 'London System', side: 'w', level: 'Beginner', about: 'The same solid setup against almost everything. Very little to memorise.', lines: [
      ['Main setup', 'Pyramid of pawns on d4, e3 and c3, bishop outside, then aim Bd3 at the king.', 'd4 {Claims the centre.} d5 Bf4 {Bring the bishop out before e3 locks it in.} Nf6 e3 e6 Nf3 Bd6 Bg3 {Let Black trade and open the h file for you.} O-O Bd3 {Points at h7.} c5 c3 {The pyramid is complete.} Nc6 Nbd2'],
      ['Early ...c5', 'Build the pyramid and keep the knight flexible on d2.', 'd4 d5 Bf4 Nf6 e3 c5 c3 {Supports d4.} Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6'],
      ['Queen to b6', 'Meet the attack on b2 by offering a queen trade.', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Qb6 {Looks at b2.} Qb3 {Offer the trade. If Black takes, your a file opens.} c4 Qc2 {Now you can prepare e4.}'],
      ['Against the King\'s Indian', 'Stay solid and keep a retreat for the bishop with h3.', 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 {Gives the bishop a hiding place on h2.} c5 c3'],
      ['Black copies with ...Bf5', 'Break with c4 and attack b7 with the queen.', 'd4 d5 Bf4 Bf5 e3 e6 c4 {With the bishop gone from c8, hit the queenside.} c6 Nc3 Nf6 Qb3 {Attacks b7, which the bishop used to guard.}'],
      ['Exchange on d4', 'Retake with the e pawn and use the half-open e file.', 'd4 d5 Bf4 c5 e3 cxd4 exd4 {Opens the e file for your rook.} Nc6 c3 Nf6 Bd3 Bg4 Qb3 {Hits b7 and d5.}'],
      ['The h5 mistake', 'Once e3 is played your queen sees h5. Do not miss it.', 'd4 d5 Bf4 Nf6 e3 Nh5 {Tries to trade for your bishop, but...} Qxh5 {The queen sees all the way to h5. A free knight.}'],
      ['Queen\'s Indian setup', 'Develop, play h3, and prepare e4.', 'd4 Nf6 Bf4 e6 e3 b6 Nf3 Bb7 Nbd2 {Fights for e4.} Be7 h3 O-O Bd3'],
      ['Benoni setup', 'When Black plays ...c5 at once, grab space with d5 and e4.', 'd4 Nf6 Bf4 c5 d5 {Take the space.} d6 Nc3 g6 e4 {A big centre.} Bg7 Nf3 O-O'],
    ] },

    { id: 'qg', name: 'Queen\'s Gambit', side: 'w', level: 'Intermediate', about: 'Offer a wing pawn to win the centre. Sound at every level.', lines: [
      ['Declined, Exchange', 'A clear plan: develop, then push on the queenside or in the centre.', 'd4 d5 c4 {Offers a pawn to pull d5 away. You can win it back.} e6 Nc3 Nf6 cxd5 {Fixes the pawn structure.} exd5 Bg5 {Pins the knight.} Be7 e3 O-O Bd3 Nbd7 Qc2 {Points at h7 and stops ...Bf5.} Re8 Nge2 c6 O-O'],
      ['Declined, Tartakower', 'Trade pieces and play against the pawns on c7 and d5.', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Rc1 {Pressure down the c file.}'],
      ['Avoid the Elephant Trap', 'Black leaves d5 looking loose. Taking it loses a piece, so just develop.', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 e3 {Never take on d5 here: ...Nxd5 and ...Bb4+ win a piece.} c6 Bd3 Be7'],
      ['Accepted', 'Win the pawn back with the bishop and castle quickly.', 'd4 d5 c4 dxc4 e3 {Opens the bishop to win the pawn back.} Nf6 Bxc4 e6 Nf3 c5 O-O a6 Bb3 {Sidesteps ...b5.} Nc6 Nc3'],
      ['Accepted, greedy ...b5', 'Black tries to keep the pawn. Break it up and win material.', 'd4 d5 c4 dxc4 e3 b5 {Trying to hang on is a mistake.} a4 {Undermines the chain.} c6 axb5 cxb5 Qf3 {Attacks the a8 rook, and nothing covers it well.}'],
      ['Slav Defence', 'Stop ...b5 with a4, then collect the c4 pawn.', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 {Prevents ...b5.} Bf5 e3 e6 Bxc4 {The pawn is back.} Bb4 O-O O-O'],
      ['Semi-Slav, Meran', 'Develop behind the pawns and prepare e4.', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 {Back to the good diagonal, ready for e4.}'],
      ['Albin Countergambit', 'Keep the extra pawn and aim your bishop at the queenside.', 'd4 d5 c4 e5 dxe5 d4 Nf3 {Avoid e3, which falls into the Lasker Trap.} Nc6 g3 {The bishop will be strong on g2.} Be6 Nbd2 Qd7 Bg2'],
      ['Tarrasch Defence', 'Give Black a lone d pawn and aim at it.', 'd4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 {The bishop will press on d5.} Nf6 Bg2 Be7 O-O O-O'],
      ['Chigorin Defence', 'Take the centre when Black allows it.', 'd4 d5 c4 Nc6 Nc3 dxc4 Nf3 Nf6 e4 {A full centre.} Bg4 Be3'],
      ['Marshall Defence', 'Black gives up the centre. Take it.', 'd4 d5 c4 Nf6 cxd5 Nxd5 e4 {Gains time and the centre.} Nf6 Nc3 e5 Nf3 exd4 Qxd4'],
    ] },

    { id: 'open-sicilian', name: 'Beat the Sicilian', side: 'w', level: 'Advanced', about: 'The Open Sicilian: fast development and a direct kingside attack.', lines: [
      ['Najdorf, English Attack', 'Castle long and send the g and h pawns at the king.', 'e4 c5 Nf3 d6 d4 {Open the game while Black is undeveloped.} cxd4 Nxd4 Nf6 Nc3 a6 Be3 {Prepares f3, Qd2 and long castling.} e5 Nb3 Be6 f3 {Supports e4 and prepares g4.} Be7 Qd2 O-O O-O-O {Opposite castling: the race is on.}'],
      ['Dragon, Yugoslav Attack', 'Trade the dragon bishop with Bh6 and open the h file.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 {Stops ...Ng4.} O-O Qd2 {Plans Bh6.} Nc6 Bc4 {Holds back ...d5.} Bd7 O-O-O Rc8 Bb3'],
      ['Classical, Richter-Rauzer', 'Pin with Bg5, castle long, and press on d6.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 {Threatens to damage Black\'s pawns.} e6 Qd2 a6 O-O-O'],
      ['Scheveningen', 'Set up the same English Attack: Be3, f3, Qd2.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be3 a6 f3 b5 Qd2'],
      ['Sveshnikov', 'Take control of d5, the hole Black leaves behind.', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 {Heads for d6.} d6 Bg5 {Removes a defender of d5.} a6 Na3 b5 Nd5 {The dream square.} Be7 Bxf6 Bxf6 c3 {Lets the a3 knight come back through c2.}'],
      ['Accelerated Dragon', 'Squeeze with c4 so Black never gets ...d5.', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 {The Maroczy Bind: no ...d5.} Bg7 Be3 Nf6 Nc3 O-O Be2'],
      ['Taimanov', 'Be3, Qd2 and long castling again.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O'],
      ['Kan', 'Develop the bishop first, then gain space with c4.', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 {Flexible: c4 is still available.} Nf6 O-O Qc7 Qe2 d6 c4'],
      ['Nimzowitsch Variation', 'Black provokes e5. Accept, and take the pawn on d5.', 'e4 c5 Nf3 Nf6 e5 Nd5 Nc3 e6 Nxd5 exd5 d4 Nc6 dxc5 Bxc5 Qxd5 {Wins a pawn. Black gets activity, so develop carefully.}'],
    ] },

    { id: 'caro', name: 'Caro-Kann Defence', side: 'b', level: 'Beginner', about: 'Solid and simple against 1.e4. Your light bishop gets out before ...e6.', lines: [
      ['Classical main line', 'Trade the light bishops and reach a sound position with no weaknesses.', 'e4 c6 {Prepares ...d5 with support.} d4 d5 {Challenge the centre.} Nc3 dxe4 Nxe4 Bf5 {Gain time on the knight and free the bishop.} Ng3 Bg6 h4 h6 {Makes room for the bishop.} Nf3 Nd7 {Stops Ne5.} h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bf4 Qa5+ {A useful check before castling.} Bd2 Bb4 c3 Be7'],
      ['Classical, quiet', 'Without h4 you get an easy game.', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7 Bd3 e6 O-O Ngf6'],
      ['Advance, Short', 'Bishop out, then ...e6, and prepare ...c5.', 'e4 c6 d4 d5 e5 Bf5 {Out before ...e6 shuts it in.} Nf3 e6 Be2 Nd7 O-O Ne7 Nbd2 h6 {Saves the bishop from Nh4.} Nb3 Qc7'],
      ['Advance with h4', 'Stop the pawn with ...h5 and trade bishops.', 'e4 c6 d4 d5 e5 Bf5 h4 h5 {Keeps your bishop from being chased.} Bd3 Bxd3 Qxd3 Qa5+ Nd2 e6 Nf3 Nh6 {Heading for f5.}'],
      ['Exchange Variation', 'Pin the knight and aim for activity.', 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 {Your problem bishop is already active.} Qb3 Qd7 {Protects b7.} Nd2 e6 Ngf3'],
      ['Panov Attack', 'White gets a lone d pawn. Block it and trade pieces.', 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Bb4 {Pins and fights for d5.} cxd5 Nxd5 {Blocks the lone pawn.} Bd2 Nc6 Bd3 O-O'],
      ['Fantasy Variation', 'White weakens the king with f3, so hit back with ...e5.', 'e4 c6 d4 d5 f3 dxe4 fxe4 e5 {Strikes before White is ready. Taking runs into ...Qh4+.} Nf3 Bg4 Bc4 Nd7 O-O Ngf6 c3 Bd6'],
      ['Two Knights', 'Trade bishop for knight and stay rock solid.', 'e4 c6 Nc3 d5 Nf3 Bg4 {Pins the knight.} h3 Bxf3 Qxf3 e6 d3 Nf6 Bd2 Nbd7'],
      ['King\'s Indian Attack', 'White is slow. Take the whole centre.', 'e4 c6 d3 d5 Nd2 e5 {Free space.} Ngf3 Bd6 g3 Nf6 Bg2 O-O O-O Re8'],
      ['Smothered mate trap', 'After Qe2 look twice: ...Ngf6 allows Nd6 mate!', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 {Sets a trap on d6: the e7 pawn would be pinned.} Ndf6 {Safe. The other knight move loses to Nd6 mate.} Nxf6+ Nxf6 Nf3 Bg4'],
    ] },

    { id: 'najdorf', name: 'Sicilian Najdorf', side: 'b', level: 'Advanced', about: 'The fighting answer to 1.e4, with the common anti-Sicilians covered.', lines: [
      ['English Attack', 'Gain space in the centre, then race on the queenside.', 'e4 c5 {Fights for d4 from the side.} Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 {The Najdorf: keeps pieces off b5 and prepares ...b5.} Be3 e5 {Chase the knight.} Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 {Attack faster than White does.}'],
      ['Main line with Bg5', 'Break the pin with ...Be7 and push ...b5.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 {Guards e5 and looks down the c file.} O-O-O Nbd7 g4 b5'],
      ['Classical with Be2', 'Kick the knight and castle.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O'],
      ['Fischer Attack with Bc4', 'Blunt the bishop with ...e6 and chase it with ...b5.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 {Closes the diagonal to f7.} Bb3 b5 O-O Be7 Qf3 Qb6'],
      ['Alapin with c3', 'Attack e4 at once, before d4 is ready.', 'e4 c5 c3 Nf6 {White cannot protect with Nc3 any more.} e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 {Chip away at e5.} Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7'],
      ['Moscow with Bb5+', 'Trade bishops and take your share of the centre.', 'e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4 cxd4 cxd4 d5 {Claims the centre.}'],
      ['Closed Sicilian', 'Fianchetto, then ...e6 and ...Nge7 to hold f5.', 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 {A strong diagonal.} d3 d6 f4 e6 {Takes away f5.} Nf3 Nge7 O-O O-O'],
      ['Grand Prix Attack', 'Meet the f pawn with ...e6 and ...Nge7.', 'e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6 {Shuts out the bishop.} f5 Nge7 fxe6 dxe6'],
      ['Smith-Morra Gambit', 'Take the pawn, develop, and keep d5 under control.', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 {Blunts the bishop on c4.} Bc4 a6 O-O Nge7 {Flexible, and it avoids e5 tricks.}'],
    ] },

    { id: 'french', name: 'French Defence', side: 'b', level: 'Intermediate', about: 'Let White take space, then break it down with ...c5.', lines: [
      ['Advance main line', 'Everything you have attacks d4.', 'e4 e6 {Prepares ...d5.} d4 d5 e5 c5 {Attack the base of the chain.} c3 Nc6 Nf3 Qb6 {More pressure on d4 and b2.} Be2 cxd4 cxd4 Nh6 {On its way to f5 to hit d4 again.} Nc3 Nf5'],
      ['Advance with a3', 'White prepares b4, so close the queenside.', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 {Stops b4 and takes the b3 square.} Nbd2 Na5'],
      ['Milner-Barry Gambit', 'Take the d4 pawn only after ...Bd7.', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 {First stop Bb5+, which would win your queen after an early capture.} O-O Nxd4 Nxd4 Qxd4 Nc3 a6 {Keeps the knight out of b5.}'],
      ['Winawer, poisoned pawn', 'Give up the kingside pawns for a strong centre attack.', 'e4 e6 d4 d5 Nc3 Bb4 {Pins the knight that guards e4.} e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 {Counterattack instead of defending.} Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 dxc3'],
      ['Winawer, quiet', 'Target the weak queenside pawns.', 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Nf3 Bd7 a4 Qa5 {Hits c3.} Bd2 Nbc6'],
      ['Tarrasch', 'Accept a lone d pawn in return for free, active pieces.', 'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 dxc5 Bxc5 O-O Ne7 {Avoids a pin on f6.} Nb3 Bd6'],
      ['Exchange', 'A level position. Develop and copy the good squares.', 'e4 e6 d4 d5 exd5 exd5 {Your light bishop is free.} Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4'],
      ['Two Knights', 'Retreat, then hit the centre with ...c5.', 'e4 e6 Nf3 d5 Nc3 Nf6 e5 Nfd7 d4 c5 dxc5 Nc6 Bf4 Bxc5'],
      ['King\'s Indian Attack', 'Take space and castle.', 'e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 {Space on the queenside.} g3 Nc6 Bg2 Be7 O-O O-O'],
    ] },

    { id: 'scandi', name: 'Scandinavian Defence', side: 'b', level: 'Beginner', about: 'Hit e4 on move one. Few lines to learn and a clear structure.', lines: [
      ['Main line', 'Queen on a5, bishop on f5, pawns on c6 and e6.', 'e4 d5 {Challenge the centre immediately.} exd5 Qxd5 Nc3 Qa5 {A safe, active square that pins ideas on c3.} d4 Nf6 Nf3 Bf5 {Out before ...e6.} Bc4 e6 Bd2 c6 {Gives the queen a way back.}'],
      ['Main line with Ne5', 'Do not fear g4 and h4. Your centre holds.', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Ne5 e6 g4 Bg6 h4 Nbd7 {Challenges the strong knight.}'],
      ['Quick Nf3', 'Pin the knight and castle long.', 'e4 d5 exd5 Qxd5 Nf3 Bg4 {Pins it straight away.} Be2 Nc6 d4 O-O-O {Pressure on d4.}'],
      ['Advance', 'A Caro-Kann a move faster. Bishop out, then ...c5.', 'e4 d5 e5 Bf5 d4 e6 Nf3 c5 {Attack the base of the chain.} c3 Nc6'],
      ['Knight defends e4', 'Simplify and develop.', 'e4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6 {Opens the e file and frees your bishops.} d4 Bd6'],
      ['The b4 gambit', 'Take the pawn and step back in time.', 'e4 d5 exd5 Qxd5 Nc3 Qa5 b4 Qxb4 {A free pawn.} Rb1 Qd6 Nf3 Nf6'],
    ] },

    { id: 'e5', name: 'Classical 1...e5', side: 'b', level: 'Intermediate', about: 'Meet 1.e4 with 1...e5 and be ready for everything White can try.', lines: [
      ['Italian, quiet', 'Develop, castle, and keep the balance.', 'e4 e5 {Equal share of the centre.} Nf3 Nc6 Bc4 Nf6 {Attacks e4.} d3 Bc5 c3 d6 O-O O-O Re1 a6 {Gives the bishop a home on a7.}'],
      ['Knight to g5', 'Give a pawn for time. Never recapture on d5 with the knight here.', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 {The only good way to block the bishop.} exd5 Na5 {Avoids the Fried Liver.} Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 {Every move gains time.} Ne5 Bd6'],
      ['Ruy Lopez, Berlin', 'Trade queens early and rely on a tough position.', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 {Hits the bishop.} Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 {No castling, but no targets either, and you own the bishop pair.} Nc3 Ke8'],
      ['Ruy Lopez with d3', 'White avoids the Berlin endgame. Develop actively.', 'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6'],
      ['Scotch, Mieses', 'Accept a strange queen move to break White\'s centre.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 {Pins the pawn.} Qe2 Nd5 c4 Ba6 {Pins the c pawn.} b3 g6'],
      ['Scotch Four Knights', 'Pin, then strike with ...d5.', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 {Renews the threat on e4.} Nxc6 bxc6 Bd3 d5 {Opens your game.} exd5 cxd5 O-O O-O Bg5 c6'],
      ['King\'s Gambit', 'Take the pawn and hold it with ...g5.', 'e4 e5 f4 exf4 Nf3 g5 {Protects f4 and gains space.} h4 g4 Ne5 Nf6 Bc4 d5 {Close the bishop\'s diagonal.} exd5 Bd6'],
      ['Vienna Gambit', 'Never take on f4. Play ...d5.', 'e4 e5 Nc3 Nf6 f4 d5 {The key reply.} fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5 {Supports the knight.}'],
      ['Early queen attack', 'Defend with moves that also develop.', 'e4 e5 Qh5 Nc6 {Protect e5 first.} Bc4 g6 {Now stop the mate and chase the queen.} Qf3 Nf6 Ne2 Bg7'],
      ['Danish Gambit', 'Return the pawn with ...d5 for an easy game.', 'e4 e5 d4 exd4 c3 d5 {Takes the sting out of the gambit.} exd5 Qxd5 cxd4 Nc6 Nf3 Bg4 {Pressure on d4.} Be2 Bb4+ Nc3'],
      ['Four Knights', 'Copy White until it is time to trade on c3.', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7 {Breaks the pin next with ...Nd8-e6.}'],
      ['Ponziani', 'Take on e4 and bring the knight to g6.', 'e4 e5 Nf3 Nc6 c3 Nf6 {Hit e4, since c3 took the knight\'s square.} d4 Nxe4 d5 Ne7 Nxe5 Ng6 {Trades off White\'s best piece.}'],
    ] },

    { id: 'kid', name: 'King\'s Indian Defence', side: 'b', level: 'Advanced', about: 'Let White build, then attack the king. The boldest answer to 1.d4.', lines: [
      ['Classical main line', 'Lock the centre, then storm the kingside with ...f5 and ...f4.', 'd4 Nf6 c4 g6 {The bishop belongs on g7.} Nc3 Bg7 e4 d6 {Stops e5.} Nf3 O-O Be2 e5 {Now claim your share.} O-O Nc6 d5 Ne7 Ne1 Nd7 {Clears the way for ...f5.} Nd3 f5 {The attack begins.} Bd2 Nf6 f3 f4'],
      ['Bayonet Attack', 'White rushes on the queenside. Aim a knight at f4.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 b4 Nh5 {Looks at f4.} Re1 f5 Ng5 Nf6'],
      ['Exchange', 'Queens come off and you are perfectly safe.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Bg5 Re8 {Holds e5 and unpins.}'],
      ['Samisch', 'Offer the c pawn to open your bishop.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 c5 {A well-known gambit.} dxc5 dxc5 Qxd8 Rxd8 Bxc5 Nc6 {Active pieces for the pawn.}'],
      ['Four Pawns Attack', 'Attack the big centre with ...c5 and ...e6.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 {Strike before it rolls.} d5 e6 Be2 exd5 cxd5 Re8 {Pressure on e4.}'],
      ['Fianchetto', 'Play in the centre with ...e5.', 'd4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4 c6'],
      ['Averbakh', 'Develop the knight to a6, where it heads for c5.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 Na6 {Supports ...e5 and ...c5.} Qd2 e5 d5 c6'],
      ['Against the London', 'Keep the same setup and play ...c5.', 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3 Qb6 {Looks at b2.}'],
    ] },

    { id: 'qgd', name: 'Queen\'s Gambit Declined', side: 'b', level: 'Intermediate', about: 'A sturdy wall on d5 against 1.d4, with every common setup covered.', lines: [
      ['Exchange Variation', 'Castle, play ...c6, and bring the knight to f8.', 'd4 d5 c4 e6 {Holds the centre.} Nc3 Nf6 cxd5 exd5 {Your light bishop is free.} Bg5 Be7 e3 c6 Bd3 O-O Qc2 Nbd7 Nge2 Re8 O-O Nf8 {Guards h7 and frees the bishop.}'],
      ['Tartakower', 'Solve the bishop problem with ...b6.', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 {Ask the bishop.} Bh4 b6 {Opens a diagonal for the c8 bishop.} cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Rc1 Be6'],
      ['Bishop to f4', 'Break with ...c5 at once.', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5 {Frees your game.} dxc5 Bxc5 Qc2 Nc6 a3 Qa5'],
      ['Catalan', 'Take on c4 and develop the bishop to b7.', 'd4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4 {Makes White spend time.} Qc2 a6 Qxc4 b5 {Gains time on the queen.} Qc2 Bb7'],
      ['Elephant Trap', 'Let White grab the d5 pawn and lose a piece.', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 {Looks like it loses a pawn.} cxd5 exd5 Nxd5 Nxd5 {The pin was not real.} Bxd8 Bb4+ {White must give the queen back.} Qd2 Bxd2+ Kxd2 Kxd8 {You are a whole piece up.}'],
      ['London System', 'Challenge the bishop with ...Bd6.', 'd4 d5 Bf4 Nf6 e3 c5 {Fight for the centre.} c3 Nc6 Nd2 e6 Ngf3 Bd6 {Offers a trade of White\'s best bishop.} Bg3 O-O Bd3 b6'],
      ['Colle System', 'Develop naturally and be ready for ...e5.', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O'],
      ['Blackmar-Diemer Gambit', 'Take the pawn and fianchetto for safety.', 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 g6 {The bishop guards your king.} Bc4 Bg7 O-O O-O'],
    ] },
  ];

  // Add the generated lines (opening-lines.js) and the courses defined in courses.js.
  const MADE = window.OPENING_LINES || {};
  for (const c of COURSES) c.lines = c.lines.concat(MADE[c.id] || []);
  for (const c of window.EXTRA_COURSES || []) if (MADE[c.id]) COURSES.push(Object.assign(c, { lines: MADE[c.id] || [] }));

  // Turns a course's text into moves. Done once, on first use.
  function parse(c) {
    if (c.parsed) return c.parsed;
    const notes = new Map(), book = new Map(), errors = [];
    const lines = c.lines.map(([name, idea, text, group], n) => {
      const g = new Chess.Game(), ucis = [], sans = [];
      for (const tok of text.match(/\{[^}]*\}|[^\s{]+/g)) {
        if (tok[0] === '{') { notes.set(g.key(), tok.slice(1, -1)); continue; }
        const m = g.fromSan(tok);
        if (!m) { errors.push(`${c.id}, ${name}: cannot play ${tok} after ${sans.join(' ')}`); break; }
        const key = g.key();
        if (!book.has(key)) book.set(key, new Map());
        const at = book.get(key), u = Chess.uci(m);
        if (!at.has(u)) at.set(u, []);
        at.get(u).push(n);
        ucis.push(u); sans.push(tok);
        g.play(m);
      }
      return { id: `${c.id}/${n}`, n, name, idea, ucis, sans, group: group || name };
    });
    return (c.parsed = { lines, notes, book, errors });
  }

  // Every course's moves for one position, so stronger bots can play real openings.
  let texts = null;
  function bookMove(game) {
    const plain = (s) => s.replace(/\{[^}]*\}/g, '').replace(/[+#]/g, '').trim().split(/\s+/).join(' ');
    if (!texts) texts = COURSES.flatMap((c) => c.lines.map((l) => plain(l[2])));
    const past = plain(game.log.join(' ')), start = past ? past + ' ' : '', options = new Set();
    for (const t of texts) if (t.startsWith(start) && t.length > start.length) options.add(t.slice(start.length).split(' ')[0]);
    if (!options.size) return null;
    const m = game.fromSan([...options][Math.floor(Math.random() * options.size)]);
    return m && Chess.uci(m);
  }

  window.Openings = { COURSES, parse, bookMove };
})();
