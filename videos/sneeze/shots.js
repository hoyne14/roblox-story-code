import { THREE } from '/lib/rbx.js';
// Shots: w = [first script word, ...]. Times inside build() are seconds from the shot start; S.w(i) = start of word i.
const cat = (S, x, y, z, ry = 0, s = .6) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); S.scene.add(g);
  const o = { parent: g }; S.box(1.6, 1.1, 2.6, '#f39c38', [0, .6, 0], o); S.box(1.3, 1.1, 1.1, '#f39c38', [0, 1.4, 1.5], o);
  for (const a of [-.4, .4]) S.box(.35, .45, .2, '#f39c38', [a, 2.5, 1.5], o); for (const a of [-.3, .3]) S.box(.2, .25, .05, '#111', [a, 2.0, 2.08], o);
  S.box(.3, .3, 1.8, '#f39c38', [0, 1.3, -1.9], o); for (const [a, b] of [[.5, .9], [-.5, .9], [.5, -.9], [-.5, -.9]]) S.box(.35, .6, .35, '#f39c38', [a, 0, b], o); return g; };
const sneeze = (S, ch, t) => { ch.expr([[0, 'neutral'], [t - .35, 'squint'], [t, 'scream']]).do([[0, 'idle'], [t - .35, 'lean'], [t, 'recoil']]); S.sfx(t - .35, 'sneeze'); };

export const shots = [
  { id: 1, w: [0], note: 'HOOK mid-sneeze on the roof', build(S) {
    S.town(); const me = S.char('leo', 0, -58, 0); me.lift([[0, 9.2]]); me.do([[0, 'panic']]).expr('scream');
    S.box(26, 1, 10, '#8b3a2a', [0, 8.2, -62]); S.poof(.1, [0, 12, -58], 1.2);
    S.cam.move({ from: [6, 16, -44], to: [3, 13.5, -50], look: me, lens: 22, lensTo: 30 }).whip(0, 1).crash(S.w(11), 1.6);
  } },
  { id: 2, w: [15], note: 'RULE: in this world', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); const me = S.char('leo', 0, 1, 0); sneeze(S, me, S.w(21));
    S.poof(S.w(22) + .05, me, .7); S.show(me.root, [[0, true], [S.w(22) + .08, false]]); S.sfx(S.w(22), 'teleport');
    S.cam.push({ from: [2, 5.5, 11], look: me, lens: 26, amt: .3 });
  } },
  { id: 3, w: [24], note: 'somewhere random', build(S) {
    S.skyScene(); const me = S.char('leo', 0, 0, .4); me.lift([[0, 2], [S.dur, 1]]).do('float').expr('shock'); S.poof(0, me, .8);
    S.cam.orbit({ center: me, r: 9, h: .5, a0: -.4, a1: .3, lens: 30 });
  } },
  { id: 4, w: [26], note: 'teachers tape tissues', build(S) {
    S.classroom({ board: 'BLESS YOU|tissues on every desk', desks: false }); S.desk(0, 3); S.box(.9, .5, .7, '#ffffff', [0, 2.85, 3]); S.box(.7, .1, .9, '#fff59d', [0, 3.35, 3]);
    const t = S.char({ name: 'teacher', skin: '#c68e63', hair: 'bun', hair_color: '#2b1d14', shirt: '#8e24aa', pants: '#263238', face: 'girl', sleeves: 'long' }, -3, 1, .5);
    t.do([[0, 'point']]).expr('smug').talk(0, S.dur);
    S.cam.push({ from: [3, 5, 10], look: [-1, 3.5, 2], lens: 24, amt: .25 });
  } },
  { id: 5, w: [35], note: 'BUT a cat', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); cat(S, 0, 0, 2, 0); S.sfx(.1, 'sting');
    S.cam.move({ from: [0, 2.2, 8.5], to: [0, 1.8, 6.5], look: [0, 1.1, 2], lens: 26 }).crash(S.w(38), 1.5);
  } },
  { id: 6, w: [43], note: 'I am allergic: reaction', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); const me = S.char('leo', 0, 1, 0); me.expr([[0, 'scared']]).do([[0, 'recoil']]); me.look([[0, .4], [.4, 0]]);
    S.cam.push({ from: [0, 4.9, 6], look: me, lens: 40, amt: .25 }).shake(.04);
  } },
  { id: 7, w: [46], note: 'ACHOO', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); const me = S.char('leo', 0, 1, 0); sneeze(S, me, .35); S.flash(.35);
    S.cam.move({ from: [0, 4.9, 7], look: me, lens: 34 }).crash(.35, 1.5).shake(.18, .35, 1);
  } },
  { id: 8, w: [47], note: 'POOF', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); const me = S.char('leo', 0, 1, 0).expr('scream').do('recoil'); S.poof(.05, me, .9); S.show(me.root, [[0, true], [.1, false]]);
    S.cam.pull({ from: [1, 5, 9], look: me, lens: 26, amt: .3 });
  } },
  { id: 9, w: [48], note: 'on the street', build(S) {
    S.town(); const me = S.char('leo', 0, -8, 0).do([[0, 'shock']]).expr('shock'); S.poof(0, me, .9); S.car(-3, 6, '#1e88e5', 0);
    S.cam.move({ from: [-6, 3, 4], to: [-4, 3.6, 1], look: me, lens: 24 }).whip(0, -1);
  } },
  { id: 10, w: [53], note: 'achoo poof again', build(S) {
    S.town(); const me = S.char('leo', 0, -8, 0); sneeze(S, me, .3); S.poof(.6, me, .9); S.show(me.root, [[0, true], [.65, false]]);
    S.cam.push({ from: [0, 4.6, -1], look: me, lens: 36, amt: .2 }).crash(.3, 1.3);
  } },
  { id: 11, w: [55], note: 'birthday party', build(S) {
    S.room({ wall: '#ffd6e8', bed: false }); S.box(6, 2.6, 3, '#ffffff', [0, 0, -2]); S.box(2, 1.2, 2, '#f48fb1', [0, 2.6, -2]); S.sign('HAPPY BIRTHDAY', { pos: [0, 8, -8.5], w: 10, h: 1.8, style: 'banner' });
    const me = S.char('leo', 0, 2, 0).do('shock').expr('shock'); S.poof(0, me, .8);
    const kids = S.crowd(5, { x: 0, z: -5.5, w: 14, d: 3, pose: 'shock', expr: 'shock', seed: 4 }); S.confetti(.25, [0, 9, -2], 140, 8); S.sfx(.3, 'cheer', .7);
    S.cam.move({ from: [0, 6, 14], to: [0, 5, 11], look: [0, 3.5, -1], lens: 22 });
  } },
  { id: 12, w: [62], note: 'THEN I NOTICED', build(S) {
    S.skyScene(); S.sky('sunset'); const me = S.char('leo', 0, 0, 0).do('think').expr([[0, 'think'], [S.w(64), 'smug']]); S.sfx(S.w(64), 'ding');
    S.cam.push({ from: [0, 4.8, 6.5], look: me, lens: 38, amt: .2 });
  } },
  { id: 13, w: [66], note: 'closer to home: map', build(S) {
    S.town(); const me = S.char('leo', 0, -10, 0).do('run'); me.move([[0, 0, -10], [S.dur, 0, 4]]); S.house(0, 22, { color: '#cfe6ff', roof: '#2e5c8a' }); S.sign('HOME', { pos: [0, 9, 26.2], w: 4, h: 1.4, style: 'poster' });
    S.cam.move({ from: [14, 22, -16], to: [10, 18, 2], look: [0, 1, -2], lookTo: [0, 1, 12], lens: 20 }); S.sfx(0, 'whoosh');
  } },
  { id: 14, w: [73], note: 'sniffed the cat on purpose', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); const me = S.char('leo', 0, 1, 0).do([[0, 'hold']]).expr([[0, 'smug'], [S.w(79), 'squint']]); cat(S, 0, 2.8, 2.8, Math.PI, .5);
    S.cam.push({ from: [2.5, 4.5, 8], look: me, lens: 34, amt: .25 });
  } },
  { id: 15, w: [80], note: 'POOF home', build(S) {
    S.classroom({ board: 'MATH|2 + 2 = ?', desks: false }); const me = S.char('leo', 0, 1, 0).expr('scream').do('recoil'); S.poof(.05, me, .9); S.show(me.root, [[0, true], [.1, false]]); S.sfx(.05, 'teleport');
    S.cam.move({ from: [0, 5, 7], look: me, lens: 30 }).crash(0, 1.4);
  } },
  { id: 16, w: [81], note: 'my own bed', build(S) {
    S.room({ wall: '#cfe3f2' }); const me = S.char('leo', -7, -3, 0).do('lie').expr('happy'); me.lift([[0, 1.7]]); S.poof(0, [-7, 3, -3], .8);
    S.cam.move({ from: [-1, 9, 6], to: [-3, 7.5, 3], look: [-7, 2, -3], lens: 24 });
  } },
  { id: 17, w: [84], note: 'best day ever', build(S) {
    S.room({ wall: '#cfe3f2' }); const me = S.char('leo', 0, 0, 0).do('cheer').expr('laugh'); S.confetti(0, [0, 9, 0], 100, 5); S.sfx(0, 'sparkle');
    S.cam.push({ from: [0, 4, 10], look: me, lens: 28, amt: .2 });
  } },
  { id: 18, w: [87], note: 'BUTTON: mom got a cat', build(S) {
    S.room({ wall: '#cfe3f2' }); const me = S.char('leo', 1.5, 0, -.4).do([[0, 'cheer'], [S.w(89), 'shock']]).expr([[0, 'laugh'], [S.w(89), 'shock']]);
    const mom = S.char({ name: 'mom', skin: '#f1d7b5', hair: 'bob', hair_color: '#8a3b1c', shirt: '#43a047', pants: '#3949ab', face: 'girl' }, -2.5, 2, .6).do('hold').expr('happy');
    cat(S, -2.5, 3, 3.3, .6, .45); S.sfx(S.w(92), 'sting'); S.sfx(S.w(92) + .2, 'sneeze');
    S.cam.move({ from: [-.5, 5, 17], to: [-.5, 4.6, 15], look: [-.5, 3.5, 0], lens: 20 }).crash(S.w(92), 1.4);
  } },
];
