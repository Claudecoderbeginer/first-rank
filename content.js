// All lessons and puzzles. Add your own here; tests.html checks every position.
//
// Lesson step types:
//   info  - read and look. `marks` highlights squares.
//   stars - move the white piece to land on every star.
//   do    - find one move. `goal` is 'check', 'mate', or a list of accepted moves ("e2e4").
//   line  - play a sequence; the opponent's replies are automatic. `notes` follow each of your moves.
(function () {
  'use strict';
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const LESSONS = [
    { id: 'board', group: 'How pieces move', icon: 'P', title: 'The board', steps: [
      { type: 'info', fen: START, text: 'Two armies, 16 pieces each. White always moves first, then you take turns. You win by trapping the enemy king.' },
      { type: 'info', fen: START, marks: ['e4'], text: 'Every square has a name: a letter for the column and a number for the row. The marked square is e4.' },
      { type: 'do', fen: START, goal: ['e2e4'], text: 'Make your first move. Take the pawn on e2 and move it to e4.', ok: 'That is the most popular first move in chess. It grabs space in the centre.', no: 'Find column e, then move the pawn from row 2 up to row 4.' },
    ] },
    { id: 'rook', group: 'How pieces move', icon: 'R', title: 'The rook', steps: [
      { type: 'info', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', marks: ['d8', 'd7', 'd6', 'd5', 'd3', 'd2', 'd1', 'a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4'], text: 'The rook slides in straight lines: up, down, left or right, as far as it likes.' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/R7 w - - 0 1', stars: ['a6', 'h6', 'h2'], text: 'Land on every star with the rook.' },
    ] },
    { id: 'bishop', group: 'How pieces move', icon: 'B', title: 'The bishop', steps: [
      { type: 'info', fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', marks: ['c5', 'b6', 'a7', 'e5', 'f6', 'g7', 'h8', 'c3', 'b2', 'a1', 'e3', 'f2', 'g1'], text: 'The bishop slides diagonally. It stays on the same colour of square for the whole game.' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', stars: ['g5', 'd8', 'a5'], text: 'Land on every star with the bishop.' },
    ] },
    { id: 'queen', group: 'How pieces move', icon: 'Q', title: 'The queen', steps: [
      { type: 'info', fen: '8/8/8/8/3Q4/8/8/8 w - - 0 1', text: 'The queen is a rook and a bishop in one. She slides straight or diagonally, which makes her your strongest piece.' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', stars: ['d7', 'h3', 'h8'], text: 'Land on every star with the queen.' },
    ] },
    { id: 'knight', group: 'How pieces move', icon: 'N', title: 'The knight', steps: [
      { type: 'info', fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', marks: ['c6', 'e6', 'b5', 'f5', 'b3', 'f3', 'c2', 'e2'], text: 'The knight moves in an L: two squares one way, then one to the side. It is the only piece that can jump over others.' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', stars: ['c3', 'd5', 'f6', 'g8'], text: 'Hop to every star with the knight.' },
    ] },
    { id: 'king', group: 'How pieces move', icon: 'K', title: 'The king', steps: [
      { type: 'info', fen: '8/8/8/8/3K4/8/8/8 w - - 0 1', marks: ['c5', 'd5', 'e5', 'c4', 'e4', 'c3', 'd3', 'e3'], text: 'The king moves one square in any direction. He is slow, but if he is trapped you lose, so keep him safe.' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', stars: ['f2', 'g3', 'g4'], text: 'Walk the king to every star.' },
    ] },
    { id: 'pawn', group: 'How pieces move', icon: 'P', title: 'The pawn', steps: [
      { type: 'info', fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', marks: ['e3', 'e4'], text: 'Pawns move forward one square. From their starting row they may move two. They never go backwards.' },
      { type: 'do', fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', goal: ['e4d5'], text: 'Pawns capture differently: one square diagonally forward. Capture the black pawn.', ok: 'Right. Forward to move, diagonal to capture.', no: 'Use the pawn on e4 and capture diagonally.' },
      { type: 'do', fen: '8/4P2k/8/8/8/8/8/4K3 w - - 0 1', goal: ['e7e8q'], text: 'A pawn that reaches the far row turns into another piece. Promote this pawn to a queen.', ok: 'One small pawn just became your strongest piece.', no: 'Push the pawn to e8 and choose the queen.' },
      { type: 'do', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', goal: ['e5d6'], text: 'A special rule, "en passant". Black\'s pawn just jumped two squares to land beside yours. You may capture it as if it had moved only one. Move your pawn to d6.', ok: 'This is only allowed on the very next move, so watch for it.', no: 'Move diagonally from e5 to the empty square d6.' },
    ] },

    { id: 'check', group: 'Winning and rules', icon: 'K', title: 'Check', steps: [
      { type: 'do', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', goal: 'check', text: 'Attacking the king is called "check". Give check with your rook.', ok: 'Check. Black must deal with this straight away.', no: 'Put the rook on the same row or column as the black king, with nothing in between.' },
      { type: 'do', fen: '6k1/8/8/8/8/8/4r3/4K3 w - - 0 1', goal: ['e1e2'], text: 'Now you are in check. There are three ways out. First: capture the attacker.', ok: 'Nothing was protecting the rook, so your king could take it.', no: 'The rook is right next to your king and unprotected.' },
      { type: 'do', fen: '4r1k1/8/8/8/8/8/3B4/3QKB2 w - - 0 1', goal: ['d2e3', 'f1e2', 'd1e2'], text: 'Second: block the attack by putting a piece in the way.', ok: 'Blocked. The rook can no longer see your king.', no: 'Place a piece on column e, between the rook and your king.' },
      { type: 'do', fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', goal: ['e1d1', 'e1d2', 'e1f1', 'e1f2'], text: 'Third: move the king out of the way.', ok: 'Safe. Those are the three answers to check: capture, block, or move.', no: 'Step off column e.' },
    ] },
    { id: 'mate', group: 'Winning and rules', icon: 'Q', title: 'Checkmate', steps: [
      { type: 'info', fen: '4R1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', marks: ['g8'], text: 'If the king is in check and has no way out, it is checkmate and the game is over. Here Black\'s own pawns block the escape.' },
      { type: 'do', fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', goal: 'mate', text: 'Your king guards the square in front of the black king. Deliver checkmate with the queen.', ok: 'Checkmate. The king protects the queen, so she cannot be captured.', no: 'Place the queen right next to the black king, on a square your own king protects.' },
      { type: 'do', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1', goal: 'mate', text: 'The famous four-move checkmate. Your queen and bishop both aim at one weak square. Finish it.', ok: 'That is Scholar\'s Mate. Now you can also spot it when someone tries it on you.', no: 'Which black pawn is attacked by both your queen and your bishop?' },
      { type: 'info', fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', marks: ['h8'], text: 'Careful: here Black is not in check but has no legal move. That is stalemate, and it is a draw. When you are winning, always leave the king a move until you can mate.' },
    ] },
    { id: 'castle', group: 'Winning and rules', icon: 'R', title: 'Castling', steps: [
      { type: 'info', fen: '4k3/8/8/8/8/8/PPP2PPP/R3K2R w KQ - 0 1', text: 'Once per game you can move king and rook together. Neither may have moved before, the squares between must be empty, and the king cannot castle out of, through, or into check.' },
      { type: 'do', fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', goal: ['e1g1'], text: 'Castle on the short side: move your king two squares toward the rook.', ok: 'Your king is tucked behind pawns and the rook has joined the game.', no: 'Move the king from e1 to g1. The rook follows by itself.' },
      { type: 'do', fen: '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', goal: ['e1c1'], text: 'Now castle on the long side.', ok: 'Same idea, other direction.', no: 'Move the king from e1 to c1.' },
    ] },
    { id: 'value', group: 'Winning and rules', icon: 'B', title: 'What pieces are worth', steps: [
      { type: 'info', fen: START, text: 'A rough price list: pawn 1, knight 3, bishop 3, rook 5, queen 9. Use it to decide whether a trade is good for you.' },
      { type: 'do', fen: '6k1/8/8/p2R2q1/8/8/7K/8 w - - 0 1', goal: ['d5g5'], text: 'Your rook can capture two things. Take the more valuable one.', ok: 'Nine points instead of one. Always look at every capture before choosing.', no: 'Compare what is on a5 with what is on g5.' },
    ] },

    { id: 'fork', group: 'Tactics', icon: 'N', title: 'Forks', steps: [
      { type: 'do', fen: '8/8/1k3r2/4N3/8/8/8/6K1 w - - 0 1', goal: ['e5d7'], text: 'A fork attacks two things with one move. Find the knight move that checks the king and attacks the rook.', ok: 'Black must save the king, and you take the rook next.', no: 'Look for a square that is a knight\'s jump from both b6 and f6.' },
    ] },
    { id: 'pin', group: 'Tactics', icon: 'B', title: 'Pins', steps: [
      { type: 'do', fen: '4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1', goal: ['f1b5'], text: 'A pinned piece cannot move because something more valuable is behind it. Pin the knight to the king.', ok: 'The knight is frozen. Moving it would expose the king.', no: 'Line your bishop up on the diagonal that runs through the knight to the king.' },
    ] },
    { id: 'skewer', group: 'Tactics', icon: 'R', title: 'Skewers', steps: [
      { type: 'do', fen: '3q4/8/8/3k4/8/8/6K1/7R w - - 0 1', goal: ['h1d1'], text: 'A skewer is a pin in reverse: the valuable piece is in front. Attack the king so that the queen behind it falls.', ok: 'The king has to step aside, and the queen is yours.', no: 'King and queen stand on the same column. Use it.' },
    ] },

    { id: 'discovered', group: 'Tactics', icon: 'N', title: 'Discovered attacks', steps: [
      { type: 'do', fen: '4k3/8/8/1q6/4N3/8/8/4R2K w - - 0 1', goal: ['e4d6', 'e4c3'], text: 'Your knight stands between your rook and the black king. Move it so the rook gives check and the knight attacks the queen.', ok: 'Two threats at once. Black must answer the check, and you win the queen.', no: 'Any knight move gives check. Which squares also attack b5?' },
    ] },
    { id: 'defender', group: 'Tactics', icon: 'B', title: 'Remove the defender', steps: [
      { type: 'do', fen: '6k1/5ppp/2n5/4b3/8/5B2/5PPP/4R1K1 w - - 0 1', goal: ['f3c6'], text: 'Your rook attacks the bishop on e5, but a knight protects it. Take the protector first.', ok: 'Now nothing guards e5, and the bishop falls too.', no: 'Which black piece is protecting e5? Capture that one.' },
    ] },

    { id: 'files', group: 'Strategy', icon: 'R', title: 'Open files', steps: [
      { type: 'info', fen: 'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1', marks: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8'], text: 'A column with no pawns is an open file. Rooks love them, because they can slide right into the enemy position.' },
      { type: 'do', fen: 'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1', goal: ['a1d1', 'f1d1', 'a1e1', 'f1e1'], text: 'Put a rook on an open file.', ok: 'From here it can enter on the seventh row and attack pawns from the side.', no: 'Columns d and e have no pawns.' },
    ] },
    { id: 'outpost', group: 'Strategy', icon: 'N', title: 'Outposts', steps: [
      { type: 'do', fen: 'r4rk1/pp3ppp/3p4/8/2P1P3/2N5/PP3PPP/R4RK1 w - - 0 1', goal: ['c3d5'], text: 'An outpost is a square protected by your pawn that no enemy pawn can ever attack. Put your knight on one.', ok: 'Black has no c or e pawn left to chase it away. A knight like this can decide the game.', no: 'Look at the square guarded by both of your centre pawns.' },
    ] },
    { id: 'luft', group: 'Strategy', icon: 'K', title: 'A safe king', steps: [
      { type: 'do', fen: '3r2k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1', goal: ['h2h3', 'g2g3', 'h2h4', 'g2g4', 'f2f3', 'f2f4'], text: 'Black threatens checkmate on your back row. Use a pawn to give your king an escape square.', ok: 'One small pawn move, and back-rank mates are gone for the rest of the game.', no: 'Move one of the three pawns in front of your king.' },
    ] },

    { id: 'queenmate', group: 'Endgames', icon: 'Q', title: 'Mate with the queen', steps: [
      { type: 'do', fen: '3k4/8/3K4/8/8/8/8/7Q w - - 0 1', goal: 'mate', text: 'King and queen work as a team. Your king takes the squares in front. Give mate.', ok: 'The queen covers the back row and your king covers everything else.', no: 'Your king already guards row 7. Check along row 8.' },
      { type: 'do', fen: 'k7/8/1K6/8/8/8/8/6Q1 w - - 0 1', goal: 'mate', text: 'Once more, in the corner. Be careful not to leave a stalemate.', ok: 'Mate. When the king has no moves, always make sure your move gives check.', no: 'Use row 8 again.' },
    ] },
    { id: 'opposition', group: 'Endgames', icon: 'K', title: 'The opposition', steps: [
      { type: 'do', fen: '8/4k3/8/4K3/8/4P3/8/8 w - - 0 1', goal: ['e3e4'], text: 'The kings face each other with one square between. Whoever has to move must give way. Make a waiting move with your pawn so that Black has to.', ok: 'Black must step aside, and your king walks forward to escort the pawn.', no: 'Do not move the king. Let the pawn use up a move.' },
    ] },
    { id: 'square', group: 'Endgames', icon: 'P', title: 'The pawn race', steps: [
      { type: 'info', fen: '8/8/8/P6k/8/8/8/7K w - - 0 1', marks: ['a5', 'b5', 'c5', 'd5', 'a6', 'b6', 'c6', 'd6', 'a7', 'b7', 'c7', 'd7', 'a8', 'b8', 'c8', 'd8'], text: 'Draw a square from the pawn to the last row. If the enemy king cannot step inside it, he will never catch the pawn.' },
      { type: 'do', fen: '8/8/8/P6k/8/8/8/7K w - - 0 1', goal: ['a5a6'], text: 'The black king is far outside the square. Run.', ok: 'Nothing can stop this pawn from becoming a queen.', no: 'Push the pawn. Every move counts.' },
    ] },
    { id: 'rookbehind', group: 'Endgames', icon: 'R', title: 'Rooks behind pawns', steps: [
      { type: 'do', fen: '8/5pkp/6p1/P7/8/8/5PPP/4R1K1 w - - 0 1', goal: ['e1a1'], text: 'Rooks belong behind passed pawns. Each step forward gives the rook more room. Put yours behind the a pawn.', ok: 'Now the pawn can run with the rook supporting it all the way.', no: 'The rook should stand on the same column as the pawn, at the bottom.' },
    ] },

    { id: 'italian', group: 'First openings', icon: 'B', title: 'Italian Game', steps: [
      { type: 'info', fen: START, marks: ['d4', 'e4', 'd5', 'e5'], text: 'Three opening rules: take space in the centre, bring out knights and bishops, and castle early. The Italian Game does all three.' },
      { type: 'line', fen: START, text: 'Play the Italian Game as White.', prompts: ['Start with the king pawn: e4.', 'Attack the pawn on e5 with a knight.', 'Bring the bishop to c4, aiming at f7.', 'Get your king safe: castle.'], moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1'], ok: 'Centre, pieces out, king safe, in just four moves.' },
    ] },
    { id: 'london', group: 'First openings', icon: 'P', title: 'London System', steps: [
      { type: 'line', fen: START, text: 'A calm opening you can play against almost anything.', prompts: ['Start with the queen pawn: d4.', 'Bring the dark-squared bishop out to f4 before closing it in.', 'Support the centre with e3.', 'Develop the knight to f3.'], moves: ['d2d4', 'd7d5', 'c1f4', 'g8f6', 'e2e3', 'e7e6', 'g1f3'], ok: 'A solid setup. Next you would bring out the other bishop and castle.' },
    ] },
    { id: 'ladder', group: 'Endgames', icon: 'R', title: 'Two-rook ladder', steps: [
      { type: 'line', fen: '8/4k3/R7/8/8/8/8/1R4K1 w - - 0 1', text: 'Two rooks mate on their own by taking turns, like climbing a ladder.', prompts: ['The a6 rook guards row 6. Check on row 7 with the other rook.', 'Now climb: checkmate on row 8.'], moves: ['b1b7', 'e7d8', 'a6a8'], ok: 'Checkmate. One rook holds a row while the other gives check on the next.' },
    ] },
  ];

  // `mate: n` accepts any move that still forces mate in time.
  // `line` puzzles have one right answer; the opponent's replies are included.
  const PUZZLES = [
    { id: 'm1-back', theme: 'Mate in 1', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', mate: 1, hint: 'The black king is stuck behind its own pawns.', why: 'A back-rank mate. Giving your king a small escape square avoids this.' },
    { id: 'm1-ladder', theme: 'Mate in 1', fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', mate: 1, hint: 'One rook already holds row 7.', why: 'The ladder mate: one rook guards, the other checks.' },
    { id: 'm1-fool', theme: 'Mate in 1', fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', mate: 1, hint: 'White has opened a diagonal straight to the king.', why: 'Fool\'s Mate, the fastest checkmate possible. Be careful with your f and g pawns.' },
    { id: 'm1-smother', theme: 'Mate in 1', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', mate: 1, hint: 'The king has no free squares at all. Any safe check will do.', why: 'A smothered mate: the king is buried by its own pieces.' },
    { id: 'm1-arab', theme: 'Mate in 1', fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1', mate: 1, hint: 'Your knight protects a square right beside the king.', why: 'Rook and knight together. The knight guards both the rook and g8.' },
    { id: 'm1-anast', theme: 'Mate in 1', fen: '7k/4N1p1/8/8/8/8/6K1/R7 w - - 0 1', mate: 1, hint: 'The knight covers g8. Which column is open?', why: 'The knight takes away g8 and the rook controls the whole h column.' },
    { id: 'm1-promo', theme: 'Mate in 1', fen: '6k1/P4ppp/8/8/8/8/5PPP/6K1 w - - 0 1', mate: 1, hint: 'Your pawn is one step from becoming something bigger.', why: 'Promoting gives a new queen and checkmate on the back rank at once.' },
    { id: 't-fork', theme: 'Win a rook', fen: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1', line: ['d5c7', 'e8d7', 'c7a8'], hint: 'Find a check that also attacks the rook.', why: 'A knight fork. Knights are great at this because nothing can block them.' },
    { id: 't-queen', theme: 'Win a bishop', fen: '4k3/5ppp/8/8/1b6/8/5PPP/3Q2K1 w - - 0 1', line: ['d1a4', 'e8e7', 'a4b4'], hint: 'The bishop has no defender. Can you check and attack it together?', why: 'Loose pieces get lost. A queen check that hits an undefended piece wins it.' },
    { id: 't-skewer', theme: 'Win the queen', fen: '4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1', line: ['a1e1', 'e5d6', 'e1e8'], hint: 'King and queen share a column.', why: 'A skewer. The king must move and leaves the queen behind.' },
    { id: 't-pin', theme: 'Win the queen', fen: '4k3/8/2q5/8/P7/8/8/4KB2 w - - 0 1', line: ['f1b5', 'c6b5', 'a4b5'], hint: 'The queen stands between your bishop and the king.', why: 'The queen is pinned and your pawn protects the bishop, so a bishop buys a queen.' },
    { id: 't-disc', theme: 'Win the queen', fen: '6k1/5ppp/8/3q4/8/3B4/5PPP/3Q2K1 w - - 0 1', line: ['d3h7', 'g8h7', 'd1d5'], hint: 'Your bishop is in the way of your own queen. Move it with check.', why: 'A discovered attack: the bishop gives check while uncovering the queen.' },
    { id: 't-pawn', theme: 'Win a piece', fen: '4k3/ppp5/8/2n1b3/8/2PP4/5PPP/6K1 w - - 0 1', line: ['d3d4', 'e5d6', 'd4c5'], hint: 'Even a pawn can attack two pieces.', why: 'A pawn fork. Only one of the two pieces can get away.' },
    { id: 'm2-back', theme: 'Mate in 2', fen: 'r5k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1', mate: 2, hint: 'You have two rooks on the column. Black has one defender.', why: 'Two attackers against one defender on the back rank.' },
    { id: 'm2-black', theme: 'Mate in 2', fen: '3r2k1/3r1ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', mate: 2, hint: 'Same idea, now from Black\'s side.', why: 'The first rook is traded, the second one mates.' },
    { id: 'm2-king', theme: 'Mate in 2', fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1', mate: 2, hint: 'You do not need a check yet. Use your king to take squares away.', why: 'A quiet king move leaves Black only one step, and the rook finishes.' },
    { id: 'm2-smother', theme: 'Mate in 2', fen: 'r6k/6pp/7N/8/2Q5/8/6PP/6K1 w - - 0 1', mate: 2, hint: 'What if you gave your queen away right next to the king?', why: 'A queen sacrifice forces the rook to bury its own king, and the knight mates.' },
  ];

  window.Content = { LESSONS, PUZZLES, START };
})();
