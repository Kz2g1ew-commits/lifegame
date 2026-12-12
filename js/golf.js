'use strict';
// ================= 푸른언덕 CC 골프 미니게임 & 대회 (golf.js) =================
// Loaded after work.js: adds 'golf' skill, MINI.golf 3-hole swing minigame, and Amateur/Pro tournaments!

SKILLS.push(['golf', '골프']);
SKILL_NAME.golf = '골프';

const GOLF_HOLES = [
  { num: 1, par: 3, dist: 165, hazard: [85, 118, 'water'] },
  { num: 2, par: 4, dist: 295, hazard: [185, 225, 'sand'] },
  { num: 3, par: 5, dist: 420, hazard: [250, 305, 'water'] },
];

MINI.golf = {
  title: '골프 라운딩',
  how: '3홀 라운딩! ① 파워 게이지를 목표에 맞춰 멈추고 ② 임팩트 존(초록 칸)에서 정확히 스윙한다.',
  rough: '대충 치기 · 연습만 (상금 없음)',
  key: U => (U.st === 'power' ? '파워 결정' : U.st === 'impact' ? '임팩트!' : '계속'),
  info: U => {
    const gSk = Math.floor(typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0));
    return `골프 ${gSk} · 근력 ${statOf('str')} (비거리) · 민첩 ${statOf('dex')} (임팩트) · 지능 ${statOf('int')} (바람 보정)${U.pro ? ' · 프로 난이도' : ''}`;
  },
  setupHole(U, idx) {
    const H0 = GOLF_HOLES[idx];
    const windAmp = U.pro ? 18 : 10;
    const wind = Math.round((Math.random() * 2 - 1) * windAmp);
    Object.assign(U, {
      holeI: idx, H0, ballX: 0, strokes: 0, wind,
      st: 'power', t: 0, pwr: 0, pDir: 1, imp: 0, iDir: 1,
      fly: null, say: `${H0.num}번 홀 (PAR ${H0.par} · ${H0.dist}m) · 바람 ${wind > 0 ? '+' : ''}${wind}m`,
    });
  },
  init(U) {
    U.el = 0; U.pop = null; U.acc = 0; U.totalStrokes = 0; U.holeScores = [];
    MINI.golf.setupHole(U, 0);
  },
  step(U, dt, hit) {
    U.t += dt; U.el += dt;
    const gSk = typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0);
    const maxDrive = 215 + (statOf('str') - 6) * 7 + gSk * 0.65;
    const rem = Math.max(0, U.H0.dist - U.ballX);

    if (U.st === 'power') {
      const spd = U.pro ? 1.55 : 1.22;
      U.pwr += U.pDir * spd * dt;
      if (U.pwr >= 1 || U.pwr <= 0) { U.pwr = clamp(U.pwr, 0, 1); U.pDir *= -1; }
      if (hit) {
        U.lockedPwr = Math.max(0.18, U.pwr);
        U.st = 'impact'; U.imp = -1; U.iDir = 1; U.t = 0;
        U.say = '초록 임팩트 존에서 스윙!';
      }
    } else if (U.st === 'impact') {
      const spd = (U.pro ? 2.55 : 2.05) * clamp(1 - (statOf('dex') - 6) * 0.015, 0.72, 1.15);
      U.imp += U.iDir * spd * dt;
      if (U.imp >= 1 || U.imp <= -1) { U.imp = clamp(U.imp, -1, 1); U.iDir *= -1; }
      if (hit) {
        const halfWin = (U.pro ? 0.14 : 0.19) * (1 + (statOf('dex') - 6) * 0.025 + gSk * 0.004) * judgeMul('golf');
        const err = Math.abs(U.imp);
        let qMul = 1, txt = 'NICE SHOT!', col = UIC.good;
        if (err <= halfWin * 0.45) { qMul = 1.03; txt = 'PERFECT!'; col = UIC.good; U.shakeT = now; }
        else if (err <= halfWin) { qMul = 0.98; txt = 'GOOD'; col = '#a8d4ff'; }
        else if (err <= halfWin * 1.9) { qMul = 0.80; txt = 'SLICE'; col = '#f0be58'; }
        else { qMul = 0.56; txt = 'DUFF!'; col = UIC.bad; }

        const windEff = U.wind * clamp(1 - (statOf('int') - 6) * 0.04, 0.35, 1.0);
        const carry = Math.max(20, Math.round(maxDrive * U.lockedPwr * qMul + windEff));
        const dest = clamp(U.ballX + carry, 0, U.H0.dist + 35);
        U.strokes++;
        U.pop = { txt, col, t: U.el };
        U.fly = { x0: U.ballX, x1: dest, t: 0, dur: 0.78, peak: Math.min(76, 24 + carry * 0.18) };
        U.st = 'fly'; U.t = 0;
        U.say = `비거리 ${carry}m!`;
      }
    } else if (U.st === 'fly') {
      U.fly.t += dt;
      if (U.fly.t >= U.fly.dur) {
        let nx = U.fly.x1;
        const [hz0, hz1, hzKind] = U.H0.hazard;
        let msg = '';
        if (nx >= hz0 && nx <= hz1) {
          if (hzKind === 'water') { U.strokes++; nx = hz0 - 12; msg = '해저드 입수! 벌타 +1'; }
          else { msg = '벙커 착지…'; }
        }
        U.ballX = nx;
        const left = Math.abs(U.H0.dist - U.ballX);
        if (left <= 7) {
          // Direct hole-out / chip-in!
          U.st = 'holeEnd'; U.t = 0;
          U.holeScores.push(U.strokes); U.totalStrokes += U.strokes;
          const diff = U.strokes - U.H0.par;
          U.say = `⛳ 컵 인! ${U.strokes}타 (${diff <= -2 ? '이글!' : diff === -1 ? '버디!' : diff === 0 ? '파' : `+${diff}`})`;
        } else if (left <= 24 || U.strokes >= U.H0.par + 2) {
          // On the green: clean auto-putt (1 putt within 14m, 2 putts farther)
          const putts = left <= 14 ? 1 : 2;
          U.strokes += putts;
          U.ballX = U.H0.dist;
          U.st = 'holeEnd'; U.t = 0;
          U.holeScores.push(U.strokes); U.totalStrokes += U.strokes;
          const diff = U.strokes - U.H0.par;
          U.say = `그린 안착 → ${putts}퍼트 마무리 · ${U.strokes}타 (${diff <= -2 ? '이글!' : diff === -1 ? '버디!' : diff === 0 ? '파' : `+${diff}`})`;
        } else {
          U.st = 'power'; U.pwr = 0; U.pDir = 1; U.t = 0;
          U.say = `${msg ? msg + ' · ' : ''}남은 거리 ${Math.round(left)}m`;
        }
        U.fly = null;
      }
    } else if (U.st === 'holeEnd') {
      if (U.t >= 1.15 || (U.t >= 0.35 && hit)) {
        if (U.holeI + 1 < GOLF_HOLES.length) {
          MINI.golf.setupHole(U, U.holeI + 1);
        } else {
          // 12 is total Par; map score into acc 0..1 cleanly
          U.acc = clamp(1 - (U.totalStrokes - 9) * 0.14, 0.25, 1);
          return true;
        }
      }
    }
    return false;
  },
  draw(c, U, x, y, w, h) {
    const H0 = U.H0;
    const gSk = typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0);
    const maxDrive = 215 + (statOf('str') - 6) * 7 + gSk * 0.65;

    // Sky & rolling fairway hills
    const fy = y + 114;
    R(c, x, y, w, 128, vg(c, y, y + 128, [[0, '#3a5882'], [0.65, '#6890b8'], [1, '#9ab8cc']]));
    // Distant hills
    c.fillStyle = '#386248';
    c.beginPath(); c.moveTo(x, fy);
    c.quadraticCurveTo(x + w * 0.28, fy - 34, x + w * 0.55, fy - 12);
    c.quadraticCurveTo(x + w * 0.80, fy - 38, x + w, fy - 8);
    c.lineTo(x + w, fy + 16); c.lineTo(x, fy + 16); c.closePath(); c.fill();
    // Fairway turf
    R(c, x, fy, w, 30, '#448248');

    const mapX = m => x + 28 + clamp(m / (H0.dist + 35), 0, 1) * (w - 56);
    // Hazard (water or sand bunker)
    const [hz0, hz1, hzKind] = H0.hazard;
    R(c, mapX(hz0), fy + 2, mapX(hz1) - mapX(hz0), 14, hzKind === 'water' ? '#3678b0' : '#d8c28c');
    // Putting green + cup + flagstick
    const gx0 = mapX(H0.dist - 22), gx1 = mapX(H0.dist + 20), pinX = mapX(H0.dist);
    RR(c, gx0, fy, gx1 - gx0, 16, 4, '#62b45a');
    E(c, pinX, fy + 8, 4, 2.2, '#141a20');
    R(c, pinX - 0.8, fy - 30, 1.6, 38, '#eef2f8');
    PG(c, [pinX + 1, fy - 30, pinX + 18, fy - 24, pinX + 1, fy - 18], '#e0483e');

    // Ball position (static or flying parabolic arc)
    let bx = mapX(U.ballX), by = fy + 6;
    if (U.fly) {
      const f = clamp(U.fly.t / U.fly.dur, 0, 1);
      bx = mapX(U.fly.x0 + (U.fly.x1 - U.fly.x0) * f);
      by = fy + 6 - Math.sin(f * Math.PI) * U.fly.peak;
    }
    E(c, bx, by, 4.5, 4.5, '#ffffff');
    E(c, bx, fy + 8, 5, 1.8, 'rgba(0,0,0,0.25)');

    // Hole header & wind pill
    T(c, `${H0.num}/3홀 · PAR ${H0.par} · ${U.strokes}타째`, x + 12, y + 16, 12.5, '#eef5ff', 700, 'left');
    const windStr = U.wind === 0 ? '바람 없음' : U.wind > 0 ? `뒷바람 → +${U.wind}m` : `맞바람 ← ${U.wind}m`;
    T(c, windStr, x + w - 12, y + 16, 12, '#ffe898', 700, 'right');

    // Swing gauges at bottom
    const gx = x + 28, gw = w - 56, gy1 = y + h - 54, gy2 = y + h - 24;
    // 1) Power gauge with ideal target tick!
    const rem = Math.max(0, H0.dist - U.ballX);
    const idealPwr = clamp((rem - U.wind * 0.6) / maxDrive, 0.15, 1);
    T(c, '파워', gx, gy1 - 10, 11, UIC.dim, 600, 'left');
    RR(c, gx + 42, gy1 - 17, gw - 42, 14, 7, 'rgba(255,255,255,0.12)');
    const pwW = gw - 42;
    R(c, gx + 42 + pwW * idealPwr - 2, gy1 - 20, 4, 20, '#6ec898');
    RR(c, gx + 42, gy1 - 17, Math.max(6, pwW * (U.st === 'power' ? U.pwr : (U.lockedPwr || 0))), 14, 7, '#7ab0e0');

    // 2) Impact accuracy gauge
    const halfWin = (U.pro ? 0.14 : 0.19) * (1 + (statOf('dex') - 6) * 0.025 + gSk * 0.004) * judgeMul('golf');
    T(c, '임팩트', gx, gy2 - 10, 11, UIC.dim, 600, 'left');
    RR(c, gx + 42, gy2 - 17, pwW, 14, 7, 'rgba(255,255,255,0.12)');
    R(c, gx + 42 + pwW * (0.5 - halfWin / 2), gy2 - 17, pwW * halfWin, 14, 'rgba(110,200,152,0.55)');
    R(c, gx + 42 + pwW * (0.5 - halfWin * 0.22), gy2 - 17, pwW * halfWin * 0.44, 14, 'rgba(110,200,152,0.85)');
    if (U.st === 'impact') {
      const mx = gx + 42 + pwW * ((U.imp + 1) / 2);
      R(c, mx - 2.5, gy2 - 21, 5, 22, '#f0be58');
    }
    miniPop(c, U, x + w / 2, y + 62);
  },
  end(c, U, x, y, w) {
    const tot = U.totalStrokes || 12, diff = tot - 12;
    const gx = x + w - 82;
    T(c, `${tot}타`, gx, y + 116, 44, diff <= -2 ? UIC.good : diff <= 0 ? UIC.accent : UIC.bad, 800);
    T(c, diff === 0 ? 'EVEN PAR' : diff < 0 ? `${diff} UNDER` : `+${diff} OVER`, gx, y + 154, 13, diff <= 0 ? UIC.good : UIC.dim, 700);
    T(c, `홀별: ${(U.holeScores || []).join(' · ')}`, gx, y + 178, 12, UIC.text, 500);
  },
};

function golfTourUsedToday() {
  const day = G.day || 1;
  return G.golfTourDay === day ? (G.golfTourToday || 0) : 0;
}
function startGolf(mode) {
  const h = G.minutes / 60;
  if (h < 6 || h >= 19) return dialog('푸른언덕 CC', ['골프장 라운딩은 오전 6시부터 오후 7시까지만 가능합니다.']);
  if (G.sta < 22) return say('체력이 모자라 3홀 라운딩을 돌기 힘들다.', 2.5);
  const pro = mode === 'pro', tour = mode === 'amateur' || pro;
  if (tour && golfTourUsedToday() >= 1) return dialog('푸른언덕 CC', ['공식 오픈 골프 대회는 하루 1회만 참가할 수 있습니다. (연습 라운딩은 언제든 가능합니다!)']);
  const gSk = typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0);
  if (pro && gSk < 35) return dialog('푸른언덕 CC', ['초아 프로 오픈은 골프 숙련 35 이상 선수만 출전할 수 있습니다.', `현재 골프 숙련: ${Math.floor(gSk)} (연습 라운딩이나 아마추어 대회로 실력을 쌓아 오세요!)`]);
  if (tour) {
    const day = G.day || 1;
    G.golfTourToday = (G.golfTourDay === day ? (G.golfTourToday || 0) : 0) + 1;
    G.golfTourDay = day;
  }

  const title = pro ? '초아 프로 오픈 (3홀 · PAR 12)' : tour ? '아마추어 골프 대회 (3홀 · PAR 12)' : '푸른언덕 CC 연습 라운딩';
  startMini('golf', title, null, (g, U) => {
    fade(() => {
      G.minutes += 90;
      G.sta = clamp(G.sta - 20, 0, staMaxOf());
      G.skill.golf = G.skill.golf || 0;
      const ups = [['golf', gainSkill('golf', g === 'rough' ? 1.5 : pro ? 5.5 : 4.0)], ['dex', train('dex', 0.4)], ['int', train('int', 0.3)]];
      if (!tour || g === 'rough') {
        const cm = relax(14);
        return say(`푸른언덕 CC 연습 라운딩 완료!${calmMsg(cm)}${upText(ups)}`, 4);
      }
      const tot = U.totalStrokes || 14;
      let rank = '순위권 밖', prize = 0;
      if (pro) {
        if (tot <= 9) { rank = '🏆 프로 오픈 우승!'; prize = 1800000; }
        else if (tot <= 11) { rank = '🥈 준우승!'; prize = 850000; }
        else if (tot <= 13) { rank = '🥉 3위 입상!'; prize = 380000; }
      } else {
        if (tot <= 10) { rank = '🏆 아마추어 대회 우승!'; prize = 650000; }
        else if (tot <= 12) { rank = '🥈 준우승!'; prize = 280000; }
        else if (tot <= 14) { rank = '🥉 3위 입상!'; prize = 140000; }
      }
      if (prize > 0) {
        G.money += prize;
        addStress(-15);
        dialog('푸른언덕 CC 대회본부', [
          `${rank} 최종 성적 ${tot}타 (PAR 12)!`,
          `축하합니다! 대회 상금 ${fmtMoney(prize)}이 계좌로 입금됐습니다.${upText(ups)}`,
        ]);
      } else {
        dialog('푸른언덕 CC 대회본부', [
          `최종 성적 ${tot}타로 아쉽게 입상권에는 들지 못했습니다.`,
          `좋은 경험이 됐을 겁니다.${upText(ups)}`,
        ]);
      }
    });
  }, 1, { pro });
}

// Wire into 푸른언덕 CC (clubhouse) on highway!
PLACE_ACT.build.clubhouse = () => ['푸른언덕 CC 이용하기', () => {
  const gSk = Math.floor(typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0));
  const tourLeft = Math.max(0, 1 - golfTourUsedToday());
  const canPlay = G.sta >= 22 && (G.minutes / 60 >= 6 && G.minutes / 60 < 19);
  choose(`푸른언덕 CC · 내 골프 숙련 ${gSk} (대회 잔여 ${tourLeft}/1회)`, [
    { label: '연습 라운딩 (3홀)', sub: '90분 · 골프 숙련 대폭 상승 + 스트레스 크게 해소 (06~19시 · 횟수 무제한)', price: canPlay ? 30000 : 0, run: () => startGolf('practice') },
    { label: '아마추어 오픈 골프 대회', sub: `일 1회 · 3홀 PAR 12 · 3위 ₩14만 / 준우승 ₩28만 / 우승 ₩65만`, price: canPlay && tourLeft > 0 ? 80000 : 0, run: () => startGolf('amateur') },
    { label: '🏆 초아 프로 오픈 대회', sub: `일 1회 · 골프 숙련 35+ · 3위 ₩38만 / 준우승 ₩85만 / 우승 ₩180만`, price: canPlay && tourLeft > 0 && gSk >= 35 ? 250000 : 0, run: () => startGolf('pro') },
    { label: '클럽하우스 안내 듣기', sub: '프런트 직원', price: 0, run: () => dialog('푸른언덕 CC', ['초아동 인근 최고급 코스, 푸른언덕 CC입니다.', '근력이 높을수록 비거리가 늘고, 민첩이 높을수록 임팩트 존이 넓어지며, 지능이 높을수록 바람 계산에 강해집니다.', '연습 라운딩으로 감을 익힌 뒤 오픈 대회 상금에 도전해 보세요!']) },
  ]);
}];
