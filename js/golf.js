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

function golfShotContext(U) {
  const H0 = U.H0;
  const gSk = typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0);
  const maxDrive = 215 + (statOf('str') - 6) * 7 + gSk * 0.65;
  const delta = H0.dist - U.ballX;
  const aimDir = delta >= 0 ? 1 : -1;
  const remDist = Math.abs(delta);
  let clubName, clubMax;
  if (remDist > 135) { clubName = '드라이버'; clubMax = maxDrive; }
  else if (remDist > 62) { clubName = '아이언'; clubMax = Math.min(maxDrive, 155); }
  else { clubName = '웨지'; clubMax = 72; }
  const sandMul = U.inBunker ? 0.85 : 1.0;
  const windFactor = clamp(1 - (statOf('int') - 6) * 0.04, 0.35, 1.0);
  const signedWindEff = U.wind * aimDir * windFactor;
  const minPwr = 0.08;
  const idealPwr = clamp((remDist - signedWindEff) / Math.max(1, clubMax * sandMul), minPwr, 1);
  return { gSk, maxDrive, aimDir, remDist, clubName, clubMax, sandMul, signedWindEff, minPwr, idealPwr };
}

MINI.golf = {
  title: '골프 라운딩',
  how: '3홀 라운딩! ① 파워를 초록 목표선에 맞춰 멈추고 ② 임팩트 존에서 스윙! 그린을 넘겨도 뒤로 어프로치 가능.',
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
      holeI: idx, H0, ballX: 0, strokes: 0, wind, inBunker: false,
      st: 'power', t: 0, pwr: 0, pDir: 1, imp: 0, iDir: 1,
      fly: null, say: `${H0.num}번 홀 (PAR ${H0.par} · ${H0.dist}m) · 바람 ${wind > 0 ? '→+' : wind < 0 ? '←' : ''}${wind}m`,
    });
  },
  init(U) {
    U.el = 0; U.pop = null; U.acc = 0; U.totalStrokes = 0; U.holeScores = [];
    MINI.golf.setupHole(U, 0);
  },
  step(U, dt, hit) {
    U.t += dt; U.el += dt;
    const ctx = golfShotContext(U);
    const maxRange = U.H0.dist + 60;

    if (U.st === 'power') {
      const spd = U.pro ? 1.50 : 1.18;
      U.pwr += U.pDir * spd * dt;
      if (U.pwr >= 1 || U.pwr <= 0) { U.pwr = clamp(U.pwr, 0, 1); U.pDir *= -1; }
      if (hit) {
        U.lockedPwr = Math.max(ctx.minPwr, U.pwr);
        U.st = 'impact'; U.imp = -1; U.iDir = 1; U.t = 0;
        U.say = `${ctx.clubName}${ctx.aimDir < 0 ? ' (← 뒤로)' : ''} · 초록 임팩트 존에서 스윙!`;
      }
    } else if (U.st === 'impact') {
      const spd = (U.pro ? 2.55 : 2.05) * clamp(1 - (statOf('dex') - 6) * 0.015, 0.72, 1.15);
      U.imp += U.iDir * spd * dt;
      if (U.imp >= 1 || U.imp <= -1) { U.imp = clamp(U.imp, -1, 1); U.iDir *= -1; }
      if (hit) {
        const halfWin = (U.pro ? 0.14 : 0.19) * (1 + (statOf('dex') - 6) * 0.025 + ctx.gSk * 0.004) * judgeMul('golf');
        const err = Math.abs(U.imp);
        let qMul = 1, txt = 'NICE SHOT!', col = UIC.good;
        if (err <= halfWin * 0.45) { qMul = 1.02; txt = 'PERFECT!'; col = UIC.good; U.shakeT = now; }
        else if (err <= halfWin) { qMul = 0.98; txt = 'GOOD'; col = '#a8d4ff'; }
        else if (err <= halfWin * 1.9) { qMul = 0.80; txt = 'SLICE'; col = '#f0be58'; }
        else { qMul = 0.56; txt = 'DUFF!'; col = UIC.bad; }

        const minCarry = ctx.clubName === '웨지' ? 4 : 16;
        const carry = Math.max(minCarry, Math.round(ctx.clubMax * U.lockedPwr * qMul * ctx.sandMul + ctx.signedWindEff));
        const dest = clamp(U.ballX + ctx.aimDir * carry, 0, maxRange);
        U.strokes++;
        U.inBunker = false;
        U.pop = { txt, col, t: U.el };
        U.fly = { x0: U.ballX, x1: dest, t: 0, dur: clamp(0.45 + carry * 0.0024, 0.48, 0.82), peak: Math.min(76, 18 + carry * 0.22) };
        U.st = 'fly'; U.t = 0;
        U.say = `${ctx.clubName} ${ctx.aimDir < 0 ? '← ' : '→ '}비거리 ${carry}m!`;
      }
    } else if (U.st === 'fly') {
      U.fly.t += dt;
      if (U.fly.t >= U.fly.dur) {
        let nx = U.fly.x1;
        const [hz0, hz1, hzKind] = U.H0.hazard;
        let msg = '';
        if (nx >= hz0 && nx <= hz1) {
          if (hzKind === 'water') {
            U.strokes++;
            nx = U.fly.x0 < hz0 ? Math.max(0, hz0 - 12) : Math.min(maxRange, hz1 + 12);
            msg = '해저드 입수! 벌타 +1';
          } else {
            U.inBunker = true;
            msg = '벙커 착지 (비거리 85%)';
          }
        }
        U.ballX = nx;
        const left = Math.abs(U.H0.dist - U.ballX);
        if (left <= 7) {
          U.st = 'holeEnd'; U.t = 0;
          U.holeScores.push(U.strokes); U.totalStrokes += U.strokes;
          const diff = U.strokes - U.H0.par;
          U.say = `⛳ 컵 인! ${U.strokes}타 (${diff <= -2 ? '이글!' : diff === -1 ? '버디!' : diff === 0 ? '파' : `+${diff}`})`;
        } else if (left <= 24 || U.strokes >= U.H0.par + 2) {
          const putts = left <= 14 ? 1 : 2;
          U.strokes += putts;
          U.ballX = U.H0.dist;
          U.st = 'holeEnd'; U.t = 0;
          U.holeScores.push(U.strokes); U.totalStrokes += U.strokes;
          const diff = U.strokes - U.H0.par;
          U.say = `그린 안착 → ${putts}퍼트 · ${U.strokes}타 (${diff <= -2 ? '이글!' : diff === -1 ? '버디!' : diff === 0 ? '파' : `+${diff}`})`;
        } else {
          U.st = 'power'; U.pwr = 0; U.pDir = 1; U.t = 0;
          const overTag = U.ballX > U.H0.dist ? '그린 오버! ← 뒤로 어프로치 · ' : '';
          U.say = `${msg ? msg + ' · ' : overTag}남은 ${Math.round(left)}m`;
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
    const ctx = golfShotContext(U);
    const maxRange = H0.dist + 60;

    // Sky & rolling fairway hills
    const fy = y + 104;
    R(c, x, y, w, 120, vg(c, y, y + 120, [[0, '#3a5882'], [0.65, '#6890b8'], [1, '#9ab8cc']]));
    // Distant hills
    c.fillStyle = '#386248';
    c.beginPath(); c.moveTo(x, fy);
    c.quadraticCurveTo(x + w * 0.28, fy - 32, x + w * 0.55, fy - 10);
    c.quadraticCurveTo(x + w * 0.80, fy - 36, x + w, fy - 8);
    c.lineTo(x + w, fy + 16); c.lineTo(x, fy + 16); c.closePath(); c.fill();
    // Fairway turf & deep rough behind green
    R(c, x, fy, w, 26, '#448248');

    const mapX = m => x + 28 + clamp(m / maxRange, 0, 1) * (w - 56);
    R(c, mapX(H0.dist + 22), fy, x + w - mapX(H0.dist + 22), 26, '#376a3c');
    // Hazard (water or sand bunker)
    const [hz0, hz1, hzKind] = H0.hazard;
    R(c, mapX(hz0), fy + 2, mapX(hz1) - mapX(hz0), 13, hzKind === 'water' ? '#3678b0' : '#d8c28c');
    // Putting green + cup + flagstick
    const gx0 = mapX(H0.dist - 22), gx1 = mapX(H0.dist + 22), pinX = mapX(H0.dist);
    RR(c, gx0, fy, gx1 - gx0, 15, 4, '#62b45a');
    E(c, pinX, fy + 7.5, 4, 2.2, '#141a20');
    R(c, pinX - 0.8, fy - 30, 1.6, 37, '#eef2f8');
    PG(c, [pinX + 1, fy - 30, pinX + 18, fy - 24, pinX + 1, fy - 18], '#e0483e');

    // Ball position (static or flying parabolic arc)
    let bx = mapX(U.ballX), by = fy + 6;
    if (U.fly) {
      const f = clamp(U.fly.t / U.fly.dur, 0, 1);
      bx = mapX(U.fly.x0 + (U.fly.x1 - U.fly.x0) * f);
      by = fy + 6 - Math.sin(f * Math.PI) * U.fly.peak;
    }
    E(c, bx, fy + 7.5, 5, 1.8, 'rgba(0,0,0,0.25)');
    E(c, bx, by, 4.5, 4.5, '#ffffff');

    // Clear aim-direction arrow next to ball while aiming (gold ← when chipping back from past the green!)
    if ((U.st === 'power' || U.st === 'impact') && U.phase !== 'end') {
      const ad = ctx.aimDir;
      const ax0 = bx + ad * 9, ax1 = bx + ad * 27, ay = fy - 6;
      const aCol = ad < 0 ? '#f0be58' : '#e8f4ff';
      c.strokeStyle = aCol; c.lineWidth = 2; c.beginPath(); c.moveTo(ax0, ay); c.lineTo(ax1, ay); c.stroke();
      PG(c, [ax1 + ad * 5, ay, ax1 - ad * 2, ay - 4, ax1 - ad * 2, ay + 4], aCol);
      if (ad < 0) T(c, '← 뒤로', Math.min(x + w - 28, bx), fy - 18, 10, '#f0be58', 800);
    }

    // Hole header, active club badge & relative wind pill
    const clubTag = `${ctx.clubName}${ctx.aimDir < 0 ? ' ←' : ' →'}${U.inBunker ? ' · 벙커' : ''}`;
    T(c, `${H0.num}/3홀 · PAR ${H0.par} · ${U.strokes}타 · ${clubTag}`, x + 12, y + 16, 12, '#eef5ff', 700, 'left');
    if (U.phase !== 'end') {
      const relWind = U.wind * ctx.aimDir;
      const windArrow = U.wind > 0 ? '→' : '←';
      const windStr = U.wind === 0 ? '바람 없음' : relWind > 0 ? `${windArrow} 뒷바람 +${Math.abs(U.wind)}m` : `${windArrow} 맞바람 -${Math.abs(U.wind)}m`;
      T(c, windStr, x + w - 12, y + 16, 11.5, '#ffe898', 700, 'right');
    }

    // Swing gauges at bottom (hide right edge cleanly if end screen takes right panel)
    const gx = x + 28, gw = U.phase === 'end' ? w - 188 : w - 56, gy1 = y + h - 46, gy2 = y + h - 18;
    const pwW = gw - 46;
    if (U.phase !== 'end') {
      T(c, `${ctx.clubName} 최대 ${Math.round(ctx.clubMax * ctx.sandMul)}m · 남은 거리 ${Math.round(ctx.remDist)}m`, gx + 46 + pwW, gy1 - 28, 10.5, '#c4d4e8', 600, 'right');
    }
    // 1) Power gauge with exact shared idealPwr target tick!
    T(c, '파워', gx, gy1 - 10, 11, UIC.dim, 600, 'left');
    RR(c, gx + 46, gy1 - 17, pwW, 14, 7, 'rgba(255,255,255,0.12)');
    R(c, gx + 46 + pwW * ctx.idealPwr - 2, gy1 - 20, 4, 20, '#6ec898');
    RR(c, gx + 46, gy1 - 17, Math.max(6, pwW * (U.st === 'power' ? U.pwr : (U.lockedPwr || 0))), 14, 7, ctx.aimDir < 0 ? '#e8b85c' : '#7ab0e0');

    // 2) Impact accuracy gauge
    const halfWin = (U.pro ? 0.14 : 0.19) * (1 + (statOf('dex') - 6) * 0.025 + ctx.gSk * 0.004) * judgeMul('golf');
    T(c, '임팩트', gx, gy2 - 10, 11, UIC.dim, 600, 'left');
    RR(c, gx + 46, gy2 - 17, pwW, 14, 7, 'rgba(255,255,255,0.12)');
    R(c, gx + 46 + pwW * (0.5 - halfWin / 2), gy2 - 17, pwW * halfWin, 14, 'rgba(110,200,152,0.55)');
    R(c, gx + 46 + pwW * (0.5 - halfWin * 0.22), gy2 - 17, pwW * halfWin * 0.44, 14, 'rgba(110,200,152,0.85)');
    if (U.st === 'impact') {
      const mx = gx + 46 + pwW * ((U.imp + 1) / 2);
      R(c, mx - 2.5, gy2 - 21, 5, 22, '#f0be58');
    }
    miniPop(c, U, x + w / 2, y + 60);
  },
  end(c, U, x, y, w) {
    const tot = U.totalStrokes || 12, diff = tot - 12;
    const cx = x + w - 170, cy = y + 74, cw = 148, ch = 138;
    RR(c, cx, cy, cw, ch, 8, 'rgba(14,18,28,0.92)');
    c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1, 8); c.stroke();
    const gx = cx + cw / 2;
    T(c, `${tot}타`, gx, cy + 44, 42, diff <= -2 ? UIC.good : diff <= 0 ? UIC.accent : UIC.bad, 800);
    T(c, diff === 0 ? 'EVEN PAR' : diff < 0 ? `${diff} UNDER` : `+${diff} OVER`, gx, cy + 84, 13, diff <= 0 ? UIC.good : UIC.dim, 700);
    T(c, `홀별: ${(U.holeScores || []).join(' · ')}`, gx, cy + 112, 12, UIC.text, 500);
  },
};

function golfTourUsedToday() {
  const day = G.day || 1;
  return G.golfTourDay === day ? (G.golfTourToday || 0) : 0;
}
function startGolf(mode, paidFee = 0) {
  const refund = () => { if (paidFee > 0) G.money += paidFee; };
  const h = G.minutes / 60;
  if (h < 6 || h >= 19) { refund(); return dialog('푸른언덕 CC', ['골프장 라운딩은 오전 6시부터 오후 7시까지만 가능합니다.']); }
  if (G.sta < 22) { refund(); return say('체력이 모자라 3홀 라운딩을 돌기 힘들다.', 2.5); }
  const pro = mode === 'pro', tour = mode === 'amateur' || pro;
  if (tour && golfTourUsedToday() >= 1) { refund(); return dialog('푸른언덕 CC', ['공식 오픈 골프 대회는 하루 1회만 참가할 수 있습니다. (연습 라운딩은 언제든 가능합니다!)']); }
  const gSk = typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0);
  if (pro && gSk < 35) { refund(); return dialog('푸른언덕 CC', ['초아 프로 오픈은 골프 숙련 35 이상 선수만 출전할 수 있습니다.', `현재 골프 숙련: ${Math.floor(gSk)} (연습 라운딩이나 아마추어 대회로 실력을 쌓아 오세요!)`]); }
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
  }, 1, {
    pro,
    noRough: tour,
    startLabel: pro ? '프로 오픈 출전 (3홀)' : '아마추어 대회 출전 (3홀)',
    onCancel: () => {
      refund();
      if (tour && G.golfTourToday > 0) G.golfTourToday--;
      say(paidFee > 0 ? `라운딩을 취소했다. 참가비 ${fmtMoney(paidFee)} 환불.` : '라운딩을 취소했다.', 2.5);
    },
  });
}

// Wire into 푸른언덕 CC (clubhouse) on highway!
PLACE_ACT.build.clubhouse = () => ['푸른언덕 CC 이용하기', () => {
  const gSk = Math.floor(typeof skillOf === 'function' ? skillOf('golf') : ((G.skill && G.skill.golf) || 0));
  const tourLeft = Math.max(0, 1 - golfTourUsedToday());
  const canPlay = G.sta >= 22 && (G.minutes / 60 >= 6 && G.minutes / 60 < 19);
  const pPrac = canPlay ? 30000 : 0;
  const pAma = canPlay && tourLeft > 0 ? 80000 : 0;
  const pPro = canPlay && tourLeft > 0 && gSk >= 35 ? 250000 : 0;
  choose(`푸른언덕 CC · 내 골프 숙련 ${gSk} (대회 잔여 ${tourLeft}/1회)`, [
    { label: '연습 라운딩 (3홀)', sub: '90분 · 골프 숙련 대폭 상승 + 스트레스 크게 해소 (06~19시 · 횟수 무제한)', price: pPrac, run: () => startGolf('practice', pPrac) },
    { label: '아마추어 오픈 골프 대회', sub: `일 1회 · 3홀 PAR 12 · 3위 ₩14만 / 준우승 ₩28만 / 우승 ₩65만`, price: pAma, run: () => startGolf('amateur', pAma) },
    { label: '🏆 초아 프로 오픈 대회', sub: `일 1회 · 골프 숙련 35+ · 3위 ₩38만 / 준우승 ₩85만 / 우승 ₩180만`, price: pPro, run: () => startGolf('pro', pPro) },
    { label: '클럽하우스 안내 듣기', sub: '프런트 직원', price: 0, run: () => dialog('푸른언덕 CC', ['초아동 인근 최고급 코스, 푸른언덕 CC입니다.', '근력이 높을수록 비거리가 늘고, 민첩이 높을수록 임팩트 존이 넓어지며, 지능이 높을수록 바람 계산에 강해집니다.', '그린을 넘겨도 웨지로 뒤로 어프로치할 수 있으니 침착하게 파 세이브를 노려 보세요!']) },
  ]);
}];
