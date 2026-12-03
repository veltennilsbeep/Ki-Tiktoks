// Aufbau der kompletten Welt: Brett, Figuren mit Städten, Hand, Markierungen, Besetzung
import * as THREE from 'three';
import { SQ } from './art.js';
import { buildBoard, createPiece, pieceMats, createHand, pathMarker, sq } from './board.js';
import { buildPawnTown, buildKnightTown, buildQueenTown, buildMiniTown } from './town.js';
import { createAvatar } from './avatar.js';
import { CAST, extraSpec } from './cast.js';

// Stellung zu Beginn des Videos (Weiß unten). Geschichte der Partie siehe plan/szenenplan.md
export const SETUP = [
  ['k', 'king', 'black', 'g8'], ['r1', 'rook', 'black', 'a8'], ['r2', 'rook', 'black', 'f8'], ['bB', 'bishop', 'black', 'h4'],
  ['p1', 'pawn', 'black', 'a7'], ['p2', 'pawn', 'black', 'b6'], ['p3', 'pawn', 'black', 'g7'],
  ['K', 'king', 'white', 'g1'], ['R', 'rook', 'white', 'a1'], ['B', 'bishop', 'white', 'c1'], ['N', 'knight', 'white', 'f3'],
  ['P1', 'pawn', 'white', 'b2'], ['P2', 'pawn', 'white', 'c3'], ['P3', 'pawn', 'white', 'f2'], ['P4', 'pawn', 'white', 'g2'], ['P5', 'pawn', 'white', 'h3'],
];

export function buildWorld(scene) {
  const W = { pieces: {}, towns: {} };
  W.board = buildBoard(scene);
  const mats = pieceMats();
  // Hauptfiguren
  const pawn = createPiece('pawn', 'black', mats); pawn.position.copy(sq('d6')); scene.add(pawn);
  const knight = createPiece('knight', 'black', mats); knight.position.copy(sq('c6')); knight.rotation.y = -Math.PI / 2; scene.add(knight);
  const queen = createPiece('queen', 'white', mats); queen.position.copy(sq('g6')); scene.add(queen);
  W.pawn = pawn; W.knight = knight; W.queen = queen;
  const pt = buildPawnTown(); pawn.userData.anchor.add(pt.group); W.towns.pawn = pt;
  const kt = buildKnightTown(); knight.userData.anchor.add(kt.group); W.towns.knight = kt;
  const qt = buildQueenTown(); queen.userData.anchor.add(qt.group); W.towns.queen = qt;
  // Übrige Figuren mit Mini-Städten
  SETUP.forEach(([id, type, color, s], i) => {
    const p = createPiece(type, color, mats); p.position.copy(sq(s)); if (type === 'knight') p.rotation.y = Math.PI / 2; scene.add(p);
    const mt = buildMiniTown(p.userData.topR, 100 + i); p.userData.anchor.add(mt); p.userData.town = mt; W.pieces[id] = p;
  });
  // Hände (weiß von +z, schwarz von -z)
  W.handW = createHand(); W.handW.visible = false; scene.add(W.handW);
  W.handB = createHand(); W.handB.visible = false; scene.add(W.handB);
  // Zug-Markierungen
  const KN = 0x6fd8ff, QU = 0xffe2a0, RED = 0xff3a2a;
  W.marks = {
    rook: pathMarker(['a1', 'a2', 'a3', 'a4'], QU, 8),
    j1: pathMarker(['c6', 'c5', 'e5'], KN), q0: pathMarker(['g6', 'f5', 'e4', 'd3', 'c2'], QU), j2: pathMarker(['e5', 'c5', 'c6'], KN),
    q1: pathMarker(['c2', 'd3', 'e4'], QU), q2: pathMarker(['e4', 'e5', 'e6', 'e7'], QU), danger: pathMarker(['e7', 'd6'], RED, 14),
    j3: pathMarker(['c6', 'c7', 'e7'], KN, 12),
  };
  Object.values(W.marks).forEach(m => scene.add(m));
  // Besetzung (Kinder der Bauernstadt -> beben mit)
  W.held = createAvatar(CAST.held); W.nia = createAvatar(CAST.nia);
  pt.group.add(W.held, W.nia);
  W.extras = []; for (let i = 0; i < 10; i++) { const a = createAvatar(extraSpec(i)); pt.group.add(a); W.extras.push(a); }
  W.kExtras = []; for (let i = 0; i < 4; i++) { const a = createAvatar(extraSpec(i + 20)); kt.group.add(a); W.kExtras.push(a); }
  return W;
}
export { sq, SQ };
