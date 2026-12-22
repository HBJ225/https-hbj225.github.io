/* ============================================================
   喵喵叠叠乐 · 猫咪俄罗斯方块  —  js/game.js
   纯原生 JavaScript（零依赖），Canvas 2D + SVG + Web Animations API
   模块划分：
     1. 常量与工具           2. 方块矩阵与状态机
     3. 画布布局与精灵       4. 掉落 / 沙堆找平 / 消行
     5. 特效（波纹 / 弹跳 / 爱心 / 粒子）
     6. 小猫眨眼与跟随       7. 事件绑定与主循环
   ============================================================ */
(function () {
  'use strict';

  /* ============================================================
     1. 常量与工具
     ============================================================ */
  var $ = function (sel) { return document.querySelector(sel); };

  var BEST_KEY = 'kitty-blocks-best-v1';
  var FALL_SPEED = 3.6;            // 活动方块整体下落速度（格 / 秒）
  var MAX_DPR = 2;
  var FONT_CUTE = '"YouYuan","幼圆","Yuanti SC","PingFang SC","Microsoft YaHei",sans-serif';

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /**
   * 圆角矩形路径（不依赖 CanvasRenderingContext2D.roundRect，老浏览器也能跑）
   */
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  /* ============================================================
     2. 方块矩阵与状态机（标准 7 种俄罗斯方块，SRS 式旋转）
     ============================================================ */
  var PIECES = {
    I: [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0]
    ],
    O: [
      [1, 1],
      [1, 1]
    ],
    T: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    J: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ]
  };

  // 软糖配色：main 主色 / light 高光色 / dark 阴影色
  var PALETTE = {
    I: { main: '#5bc8ff', light: '#b7ecff', dark: '#248fe0' },
    O: { main: '#ffd166', light: '#fff0b2', dark: '#e9a52c' },
    T: { main: '#bb8cff', light: '#e4ccff', dark: '#8e5cf0' },
    S: { main: '#5fe3b0', light: '#b8ffe0', dark: '#22b783' },
    Z: { main: '#ff7f9e', light: '#ffc2d1', dark: '#e34a72' },
    J: { main: '#7f97ff', light: '#c1cdff', dark: '#4e63e8' },
    L: { main: '#ffa85c', light: '#ffd4ab', dark: '#e8792a' }
  };
  var TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  function rotateCW(m) {
    var rows = m.length, cols = m[0].length;
    var out = [];
    for (var c = 0; c < cols; c++) {
      var line = [];
      for (var r = rows - 1; r >= 0; r--) line.push(m[r][c]);
      out.push(line);
    }
    return out;
  }
  function trimMatrix(m) {
    var rows = m.length, cols = m[0].length;
    var top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    var has = function (r, c) { return m[r][c] === 1; };
    while (top < rows && !m[top].some(hasRow)) top++;
    while (bottom >= 0 && !m[bottom].some(hasRow)) bottom--;
    function hasRow(v) { return v === 1; }
    while (left < cols && !m.some(function (row) { return row[left] === 1; })) left++;
    while (right >= 0 && !m.some(function (row) { return row[right] === 1; })) right--;
    var out = [];
    for (var r = top; r <= bottom; r++) {
      var line = [];
      for (var c = left; c <= right; c++) line.push(m[r][c]);
      out.push(line);
    }
    return out;
  }

  // 每种方块所有不重复的旋转形态（已裁剪空白边框）
  var STATES = {};
  TYPES.forEach(function (t) {
    var list = [], seen = {}, cur = PIECES[t];
    for (var i = 0; i < 4; i++) {
      var m = trimMatrix(cur);
      var key = m.map(function (row) { return row.join(''); }).join('|');
      if (!seen[key]) { seen[key] = true; list.push(m); }
      cur = rotateCW(cur);
    }
    STATES[t] = list;
  });

  /* ============================================================
     3. DOM 引用、几何、画布与精灵
     ============================================================ */
  var canvas = $('#game');
  var ctx = canvas.getContext('2d');

  var el = {
    stars: $('#stars'),
    lines: $('#linesCount'),
    best: $('#bestCount'),
    linesStat: $('#linesStat'),
    btn: $('#restartBtn'),
    intro: $('#intro'),
    bubble: $('#catBubble'),
    stage: $('#catStage'),
    squash: $('#catSquash'),
    svg: $('#catSvg'),
    lean: $('#catLean'),
    head: $('#catHead'),
    tail: $('#catTail'),
    pupilL: $('#pupilL'),
    pupilR: $('#pupilR'),
    eyeL: $('#eyeOpenL'),
    eyeR: $('#eyeOpenR'),
    closedL: $('#closedL'),
    closedR: $('#closedR'),
    floatLayer: $('#floatLayer'),
    rippleLayer: $('#rippleLayer'),
    live: $('#live')
  };

  // 当前视口与棋盘几何（layout() 里更新）
  var vw = 0, vh = 0, dpr = 1;
  var cols = 0, rows = 0, cell = 0, top = 0;

  // 游戏状态
  var state = {
    grid: [],         // 已锁定的方块 grid[r][c] = {type, at}
    pieces: [],       // 正在下落的方块 {type, mat, r, c, fall, at}
    queued: [],       // 空中方块已达上限时，暂存待投放的点击位置 x（稍后自动补发）
    flashes: [],      // 消行闪光 {row, t, dur}，row<0 表示全屏闪光
    sparkles: [],     // 消除时飞溅的小星星
    lines: 0,
    best: 0,
    freeze: 0,        // 消行瞬间的短暂停顿（游戏感）
    time: 0,
    hoverCol: -1,
    happy: 0,
    hadFirst: false
  };

  // 指针与小猫视线
  var ptr = { x: 0, y: 0, active: false, type: 'mouse' };
  var aim = { x: 0, y: 0 };
  var anim = { blinkT: -1, blinkDur: 0.17, blinkS: 1, closed: false, nextBlinkAt: 1.9 };

  var sprites = {};   // 每种方块的离屏画布缓存
  var catGeom = { cx: 0, cy: 0, eyeY: 0, top: 0, left: 0, w: 0, h: 0 };
  var resizeScheduled = false;

  (function initBest() {
    try {
      var b = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
      state.best = isFinite(b) && b > 0 ? b : 0;
    } catch (err) { state.best = 0; }
  })();

  /* ---------- 夜空里的随机星星 ---------- */
  (function makeStars() {
    var html = '';
    for (var i = 0; i < 46; i++) {
      var size = (1 + Math.random() * 2.1).toFixed(1);
      var x = (Math.random() * 100).toFixed(1);
      var y = (Math.random() * 72).toFixed(1);
      var d = (2.2 + Math.random() * 3.4).toFixed(1);
      var dl = (Math.random() * 5).toFixed(1);
      var o = (0.35 + Math.random() * 0.55).toFixed(2);
      html += '<i class="star" style="left:' + x + '%;top:' + y + '%;width:' + size + 'px;height:' + size + 'px;--d:' + d + 's;--dl:-' + dl + 's;--o:' + o + '"></i>';
    }
    if (el.stars) el.stars.innerHTML = html;
  })();

  /* ---------- 单块软糖方块的绘制（离屏精灵用） ---------- */
  function paintTile(g, type, size) {
    var pal = PALETTE[type];
    var pad = size * 0.055;
    var x = pad, y = pad, w = size - pad * 2, h = size - pad * 2;
    var r = size * 0.2;

    // 渐变底色 + 柔和投影
    g.save();
    g.shadowColor = 'rgba(6,4,24,.38)';
    g.shadowBlur = size * 0.09;
    g.shadowOffsetY = size * 0.045;
    var bg = g.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, pal.light);
    bg.addColorStop(0.28, pal.main);
    bg.addColorStop(1, pal.dark);
    rr(g, x, y, w, h, r);
    g.fillStyle = bg;
    g.fill();
    g.restore();

    // 内侧描边
    rr(g, x + 1, y + 1, w - 2, h - 2, Math.max(1, r - 1));
    g.strokeStyle = 'rgba(255,255,255,.38)';
    g.lineWidth = Math.max(1.2, size * 0.03);
    g.stroke();

    // 高光与底部暗面（裁剪在方块内部，形成果冻质感）
    g.save();
    rr(g, x, y, w, h, r);
    g.clip();
    var hg = g.createLinearGradient(0, y, 0, y + h * 0.6);
    hg.addColorStop(0, 'rgba(255,255,255,.68)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    g.beginPath();
    g.ellipse(x + w * 0.42, y + h * 0.12, w * 0.36, h * 0.25, -0.12, 0, Math.PI * 2);
    g.fillStyle = hg;
    g.fill();
    g.beginPath();
    g.ellipse(x + w * 0.7, y + h * 1.02, w * 0.5, h * 0.22, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(20,10,50,.16)';
    g.fill();
    g.restore();

    // 左上角小亮点
    g.beginPath();
    g.arc(x + w * 0.28, y + h * 0.24, Math.max(1.6, size * 0.04), 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.78)';
    g.fill();
  }

  function rebuildSprites() {
    sprites = {};
    var px = Math.max(1, Math.ceil(cell * dpr));
    for (var i = 0; i < TYPES.length; i++) {
      var t = TYPES[i];
      var c = document.createElement('canvas');
      c.width = px;
      c.height = px;
      var g = c.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintTile(g, t, cell);
      sprites[t] = c;
    }
  }

  function measureCat() {
    var r = el.stage.getBoundingClientRect();
    catGeom.cx = r.left + r.width / 2;
    catGeom.cy = r.top + r.height / 2;
    catGeom.eyeY = r.top + r.height * (164 / 420);
    catGeom.top = r.top;
    catGeom.left = r.left;
    catGeom.w = r.width;
    catGeom.h = r.height;
  }

  /* ---------- 布局：根据视口重新计算列数、格子大小、行数 ---------- */
  function layout() {
    var prevCols = cols, prevRows = rows, prevCell = cell;
    vw = Math.max(280, window.innerWidth || document.documentElement.clientWidth || 390);
    vh = Math.max(320, window.innerHeight || document.documentElement.clientHeight || 664);
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    // 格子边长约 78px；横屏时让列数随宽高比增多，保证底部留出放小猫的空间
    var desired = vw / 78;
    var aspect = vw / vh;
    if (aspect > 1.25) desired = Math.max(desired, aspect * 8.6);
    cols = clamp(Math.round(desired), 10, 20);
    cell = vw / cols;
    rows = Math.max(5, Math.floor(vh / cell));
    top = vh - rows * cell;
    boardGeomChanged(prevCols, prevRows, prevCell);

    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';

    rebuildSprites();
    measureCat();
    if (ptr.type !== 'touch' && ptr.active) updateHoverCol();
    else state.hoverCol = -1;
  }

  function boardGeomChanged(prevCols, prevRows, prevCell) {
    var old = state.grid && state.grid.length ? state.grid : null;
    var ng = [];
    for (var r = 0; r < rows; r++) {
      var line = [];
      for (var c = 0; c < cols; c++) line.push(null);
      ng.push(line);
    }
    if (old && prevCols) {
      if (prevCols === cols) {
        // 列数不变：保持底部对齐，把原有方块迁移到新网格（高度变化时）
        for (var or = 0; or < prevRows; or++) {
          var nb = prevRows - 1 - or;
          var nr = rows - 1 - nb;
          if (nr < 0 || nr >= rows) continue;
          for (var oc = 0; oc < cols; oc++) {
            if (old[or] && old[or][oc]) ng[nr][oc] = old[or][oc];
          }
        }
      } else {
        // 列数变化：按比例映射列号，放不下的行丢弃，并取消空中的方块
        for (var r2 = 0; r2 < prevRows; r2++) {
          var nb2 = prevRows - 1 - r2;
          var nr2 = rows - 1 - nb2;
          if (nr2 < 0 || nr2 >= rows) continue;
          for (var c2 = 0; c2 < prevCols; c2++) {
            var v = old[r2] && old[r2][c2];
            if (!v) continue;
            var nc = Math.min(cols - 1, Math.floor((c2 + 0.5) * cols / prevCols));
            ng[nr2][nc] = v;
          }
        }
        state.pieces.length = 0;
      }
    }
    state.grid = ng;
    // 迁移后如果出现满行或悬空，静默整理（不弹特效，避免刷新页面时莫名其妙冒字）
    if (old && prevCols) {
      settleGrid();
      if (findFullRows().length) processFullRows(true);
    }
  }

  /* ============================================================
     4. 方块规则：下落 → 锁定 → 软糖找平（sand settle）→ 消行
     ============================================================ */
  function canPlace(mat, r, c) {
    for (var i = 0; i < mat.length; i++) {
      var row = mat[i];
      for (var j = 0; j < row.length; j++) {
        if (!row[j]) continue;
        var cc = c + j, rrr = r + i;
        if (cc < 0 || cc >= cols || rrr >= rows) return false;
        if (rrr >= 0 && state.grid[rrr][cc]) return false;
      }
    }
    return true;
  }

  /**
   * 软糖找平：让堆叠像沙堆一样稳定下来。
   *  1) 正下方的格子为空 → 直接下落一格；
   *  2) 正下方被占，但左斜下或右斜下有空位 → 随机（或两处皆空时任意）滑向空位；
   *  3) 三处都不可走 → 这块稳定。
   * 反复扫描直到没有格子可以移动为止。这是“随机点击也能把整行填满并消除”的关键。
   */
  function settleGrid() {
    var g = state.grid;
    var changed = true, guard = 0;
    while (changed && guard++ < 5000) {
      changed = false;
      for (var r = rows - 2; r >= 0; r--) {
        for (var c = 0; c < cols; c++) {
          var v = g[r][c];
          if (!v) continue;
          if (!g[r + 1][c]) { g[r + 1][c] = v; g[r][c] = null; changed = true; continue; }
          var leftFree = c > 0 && !g[r + 1][c - 1];
          var rightFree = c < cols - 1 && !g[r + 1][c + 1];
          if (!leftFree && !rightFree) continue;
          var nc;
          if (leftFree && rightFree) nc = Math.random() < 0.5 ? c - 1 : c + 1;
          else nc = leftFree ? c - 1 : c + 1;
          g[r + 1][nc] = v; g[r][c] = null; changed = true;
        }
      }
    }
  }

  function findFullRows() {
    var full = [];
    for (var r = 0; r < rows; r++) {
      var row = state.grid[r], ok = true;
      for (var c = 0; c < cols; c++) { if (!row[c]) { ok = false; break; } }
      if (ok) full.push(r);
    }
    return full;
  }

  function filledCells() {
    var n = 0;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (state.grid[r][c]) n++;
    return n;
  }

  /**
   * 在鼠标/手指的横向位置生成一个随机方块（随机形状 + 随机旋转形态）
   */
  function spawnAtX(x) {
    if (!cols || !cell) return null;
    var type = pick(TYPES);
    var variants = STATES[type];
    var mat = pick(variants);
    var w = mat[0].length;
    var c = Math.round(x / cell - w / 2);
    c = clamp(c, 0, Math.max(0, cols - w));
    if (!canPlace(mat, 0, c)) {
      emergencyClear();
      c = clamp(Math.round(x / cell - w / 2), 0, Math.max(0, cols - w));
    }
    var p = { type: type, mat: mat, r: 0, c: c, fall: 0, at: state.time };
    state.pieces.push(p);
    return p;
  }

  /**
   * 兜底“魔法清屏”：当方块已经堆到最顶、新方块没地方出生时触发。
   * 清空棋盘与空中的方块（已消除的行数分数不清零），避免游戏卡死。
   */
  function emergencyClear() {
    state.pieces.length = 0;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var v = state.grid[r][c];
        if (!v) continue;
        spawnSparkle(c, r, v.type);
        if (Math.random() < 0.4) spawnSparkle(c, r, v.type);
        state.grid[r][c] = null;
      }
    }
    state.flashes.push({ row: -1, t: 0, dur: 0.55 });
    state.happy = 1;
    spawnPop('✨ 魔法清屏！', vw / 2, top + rows * cell * 0.45, true);
    spawnHearts(10, true);
    catBounce(1.3);
    showBubble('哎呀太满啦～魔法清屏！');
    announce('方块太满，已触发魔法清屏');
  }

  function lockPiece(p) {
    for (var i = 0; i < p.mat.length; i++) {
      for (var j = 0; j < p.mat[i].length; j++) {
        if (!p.mat[i][j]) continue;
        var r = p.r + i, c = p.c + j;
        if (r >= 0 && r < rows && c >= 0 && c < cols) state.grid[r][c] = { type: p.type, at: state.time };
      }
    }
  }

  /**
   * 找出并消除所有满行，返回消除的行数。
   * silent=true 用于布局迁移时的静默整理（不弹特效、不播放气泡）。
   */
  function processFullRows(silent) {
    var full = findFullRows();
    if (!full.length) return 0;
    var n = full.length;
    for (var k = 0; k < full.length; k++) {
      var r = full[k];
      state.flashes.push({ row: r, t: 0, dur: 0.52 });
      for (var c = 0; c < cols; c++) {
        var v = state.grid[r][c];
        if (!v) continue;
        spawnSparkle(c, r, v.type);
        if (Math.random() < 0.5) spawnSparkle(c, r, v.type);
      }
    }
    // 从下往上删，删掉一行后在顶部补一行空行
    for (var i = full.length - 1; i >= 0; i--) {
      state.grid.splice(full[i], 1);
      state.grid.unshift(new Array(cols).fill(null));
    }
    // 消行后上方的方块再次滑落找平，形成连消
    settleGrid();
    state.lines += n;
    updateHUD(true);
    if (silent) return n;

    state.freeze = Math.max(state.freeze, 0.26);
    state.happy = 1;
    var midRow = full[Math.floor(full.length / 2)];
    var py = Math.max(116, top + (midRow + 0.5) * cell - cell * 0.15);
    // 飘字不要被小猫和气泡淹没：最高只飘到猫头/气泡上方，留出呼吸感
    py = Math.min(py, catGeom.top - 92);
    var text;
    if (n >= 4) text = '✨ 四行齐消！+' + n;
    else if (n >= 2) text = '✨ ' + n + ' 连消！+' + n + ' 行';
    else text = '✨ 消除 1 行！';
    spawnPop(text, vw / 2, py, n >= 2);
    spawnHearts(n >= 2 ? 10 : 6, n >= 2);
    catBounce(n >= 2 ? 1.4 : 1.1);
    if (n >= 3) showBubble(pick(['哇！太厉害啦！', '喵呜～天才小猫！']));
    else showBubble(pick(['满行消除！太棒了！', '喵！真厉害～', '好耶！又消一行！']));
    announce('消除 ' + n + ' 行，当前已消除 ' + state.lines + ' 行');
    return n;
  }

  /* ---------- 分数牌：已消除 / 最佳 ---------- */
  function updateHUD(bump) {
    el.lines.textContent = String(state.lines);
    if (state.lines > state.best) {
      state.best = state.lines;
      try { localStorage.setItem(BEST_KEY, String(state.best)); } catch (err) { /* 无痕模式等 */ }
    }
    el.best.textContent = String(state.best);
    if (bump) {
      if (el.lines.animate) {
        el.lines.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.55)', offset: 0.35 },
          { transform: 'scale(1)' }
        ], { duration: 520, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      }
      if (el.linesStat.animate) {
        el.linesStat.animate([
          { boxShadow: '0 12px 32px rgba(8,5,30,.28), inset 0 1px 0 rgba(255,255,255,.12)' },
          { boxShadow: '0 0 0 2px rgba(255,209,102,.6), 0 12px 40px rgba(255,190,90,.55), inset 0 1px 0 rgba(255,255,255,.25)' },
          { boxShadow: '0 12px 32px rgba(8,5,30,.28), inset 0 1px 0 rgba(255,255,255,.12)' }
        ], { duration: 820, easing: 'ease-out' });
      }
    }
  }

  /* ============================================================
     5. 特效：点击波纹 / 小猫弹跳 / 气泡 / 爱心 / 星星 / 飘字
     ============================================================ */
  var BUBBLES = ['接住啦！', '喵！好准～', '再接一块！', '嘿嘿，堆起来咯', '喵呜～厉害呀'];
  var bubbleIdx = 0;

  function showBubble(text) {
    el.bubble.textContent = text;
    el.bubble.classList.add('show');
    el.bubble.classList.remove('pop');
    void el.bubble.offsetWidth; // 强制重排以重启动画
    el.bubble.classList.add('pop');
  }

  function announce(text) {
    if (el.live) el.live.textContent = text;
  }

  function hideIntro() {
    if (state.hadFirst) return;
    state.hadFirst = true;
    el.intro.classList.add('hide');
  }

  /** 点击位置的扩散波纹（Web Animations API，颜色取下落方块的高光色） */
  function ripple(x, y, color) {
    var r = document.createElement('span');
    r.className = 'ripple';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    r.style.setProperty('--rc', color || '#ffd7e6');
    el.rippleLayer.appendChild(r);
    if (!r.animate) { r.remove(); return; }
    var a = r.animate([
      { transform: 'scale(.32)', opacity: 0.98 },
      { transform: 'scale(1)', opacity: 0.96, offset: 0.26 },
      { transform: 'scale(6.4)', opacity: 0.9, offset: 0.62 },
      { transform: 'scale(7.2)', opacity: 0 }
    ], { duration: 700, easing: 'cubic-bezier(.16,.8,.3,1)' });
    a.onfinish = function () { r.remove(); };
    a.oncancel = function () { r.remove(); };
    setTimeout(function () { if (r.parentNode) r.remove(); }, 1400);
  }

  /** 小猫被点击时的按压回弹（WAAPI）：先压扁再弹起，同时露一下小舌头“喵” */
  function catBounce(k) {
    k = k || 1;
    if (!el.squash.animate) return;
    try {
      if (el.squash.getAnimations) el.squash.getAnimations().forEach(function (a) { a.cancel(); });
    } catch (err) { /* ignore */ }
    var strong = k > 1.05;
    var keys = strong ? [
      { transform: 'translateY(0) scale(1,1)' },
      { transform: 'translateY(12px) scale(1.12,.84)', offset: 0.14 },
      { transform: 'translateY(-34px) scale(.93,1.08)', offset: 0.46 },
      { transform: 'translateY(6px) scale(1.06,.93)', offset: 0.72 },
      { transform: 'translateY(-4px) scale(.99,1.02)', offset: 0.88 },
      { transform: 'translateY(0) scale(1,1)' }
    ] : [
      { transform: 'translateY(0) scale(1,1)' },
      { transform: 'translateY(10px) scale(1.1,.85)', offset: 0.16 },
      { transform: 'translateY(-24px) scale(.94,1.07)', offset: 0.47 },
      { transform: 'translateY(4px) scale(1.045,.95)', offset: 0.74 },
      { transform: 'translateY(0) scale(1,1)' }
    ];
    // 主弹跳作用在 .cat-squash 包裹层上（origin 在脚底），让整只猫一起跳
    el.squash.animate(keys, { duration: strong ? 640 : 490, easing: 'cubic-bezier(.3,.9,.3,1)' });
    // 小舌头短暂出现
    el.svg.classList.add('meow');
    clearTimeout(catBounce._t);
    catBounce._t = setTimeout(function () { el.svg.classList.remove('meow'); }, 330);
  }

  function spawnSparkle(c, r, type) {
    state.sparkles.push({
      x: (c + Math.random()) * cell,
      y: top + (r + Math.random()) * cell,
      vx: (Math.random() - 0.5) * cell * 4.5,
      vy: -(Math.random() * cell * 3.2 + cell * 1.1),
      life: 0,
      max: 0.5 + Math.random() * 0.5,
      size: Math.max(1.6, cell * (0.055 + Math.random() * 0.075)),
      color: Math.random() < 0.35 ? '#ffffff' : PALETTE[type].light
    });
  }

  function spawnPop(text, x, y, big) {
    var d = document.createElement('div');
    d.className = 'clear-pop' + (big ? ' pop-big' : '');
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    el.floatLayer.appendChild(d);
    if (!d.animate) { setTimeout(function () { d.remove(); }, 900); return; }
    // 注意：easing 必须逐段设置。若写在 options 上，WAAPI 会先整体快进时间轴，
    // 导致 offset 0.22~0.62 的“完全不透明”区间被压缩，飘字还没看清就开始淡出。
    var a = d.animate([
      { transform: 'translate(-50%,-30%) scale(.4)', opacity: 0, easing: 'cubic-bezier(.2,.9,.3,1)' },
      { transform: 'translate(-50%,-62%) scale(1.16)', opacity: 1, offset: 0.22 },
      { transform: 'translate(-50%,-72%) scale(1)', opacity: 1, offset: 0.62 },
      { transform: 'translate(-50%,-178%) scale(.96)', opacity: 0 }
    ], { duration: 1150 });
    a.onfinish = function () { d.remove(); };
    a.oncancel = function () { d.remove(); };
    setTimeout(function () { if (d.parentNode) d.remove(); }, 1800);
  }

  function spawnHearts(n) {
    for (var i = 0; i < n; i++) {
      var d = document.createElement('span');
      d.className = 'heart-fly';
      var chars = ['♥', '♡', '✦', '♥'];
      d.textContent = chars[Math.floor(Math.random() * chars.length)];
      d.style.left = (catGeom.cx + (Math.random() - 0.5) * catGeom.w * 0.95) + 'px';
      d.style.top = (catGeom.top + catGeom.h * (0.08 + Math.random() * 0.3)) + 'px';
      d.style.color = ['#ff9db8', '#ffd166', '#ffc2d8', '#b794ff'][i % 4];
      d.style.fontSize = (15 + Math.random() * 13).toFixed(0) + 'px';
      el.floatLayer.appendChild(d);
      if (!d.animate) { d.remove(); continue; }
      var dx = (Math.random() - 0.5) * 150;
      var dur = 820 + Math.random() * 520;
      var a = d.animate([
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 0, easing: 'ease-out' },
        { transform: 'translate(calc(-50% + ' + (dx * 0.3).toFixed(1) + 'px),-120%) scale(1.12) rotate(' + (dx * 0.06).toFixed(1) + 'deg)', opacity: 1, offset: 0.25 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px),-380%) scale(.85) rotate(' + (dx * 0.18).toFixed(1) + 'deg)', opacity: 0 }
      ], { duration: dur });
      a.onfinish = function () { d.remove(); };
      a.oncancel = function () { d.remove(); };
    }
  }

  /** 一次“点击/按键投放”的完整反馈 */
  function maxActive() { return vw < 640 ? 9 : 12; }

  /** 把排队中的点击按顺序补发（空中同时存在的方块保持在上限以内，画面更清爽） */
  function releaseQueued() {
    while (state.queued.length && state.pieces.length < maxActive()) {
      spawnAtX(state.queued.shift());
    }
  }

  function doDrop(x, y) {
    hideIntro();
    if (state.pieces.length >= maxActive()) {
      // 手速很快时：先记下位置，等有空中的方块落地再自动补发，反馈照常给
      if (state.queued.length < 40) state.queued.push(x);
      ripple(x, y, '#ffd7e6');
      catBounce(0.9);
      state.happy = Math.min(1, state.happy + 0.2);
      return;
    }
    var p = spawnAtX(x);
    if (!p) return;
    ripple(x, y, PALETTE[p.type].light);
    catBounce(1);
    state.happy = Math.min(1, state.happy + 0.3);
    bubbleIdx = (bubbleIdx + 1) % BUBBLES.length;
    showBubble(BUBBLES[bubbleIdx]);
    announce('掉下一块，已消除 ' + state.lines + ' 行');
  }

  function resetGame(silent) {
    state.pieces.length = 0;
    state.queued.length = 0;
    state.flashes.length = 0;
    state.sparkles.length = 0;
    state.freeze = 0;
    state.lines = 0;
    state.happy = 0;
    var ng = [];
    for (var r = 0; r < rows; r++) {
      var line = [];
      for (var c = 0; c < cols; c++) line.push(null);
      ng.push(line);
    }
    state.grid = ng;
    updateHUD(false);
    if (el.floatLayer) el.floatLayer.innerHTML = '';
    if (!silent) {
      showBubble('清空啦～再来一局！');
      catBounce(0.8);
      announce('已清空所有方块，重新开始');
      setTongue(360);
    }
  }

  var tongueTimer = null;
  function setTongue(ms) {
    el.svg.classList.add('meow');
    clearTimeout(tongueTimer);
    tongueTimer = setTimeout(function () { el.svg.classList.remove('meow'); }, ms);
  }

  /* ============================================================
     6. 小猫：眨眼 + 瞳孔/头/身体跟随指针
     ============================================================ */
  function updateBlink(dt) {
    if (anim.blinkT >= 0) {
      anim.blinkT += dt;
      var p = anim.blinkT / anim.blinkDur;
      if (p >= 1) {
        anim.blinkT = -1;
        anim.blinkS = 1;
        anim.closed = false;
      } else {
        var sy;
        if (p < 0.4) sy = 1 - (p / 0.4) * 0.95;
        else if (p < 0.55) sy = 0.05;
        else sy = 0.05 + ((p - 0.55) / 0.45) * 0.95;
        anim.blinkS = sy;
        anim.closed = p > 0.1 && p < 0.92;
      }
    } else {
      anim.blinkS = 1;
      anim.closed = false;
      if (state.time >= anim.nextBlinkAt) {
        anim.blinkT = 0;
        anim.blinkDur = 0.15 + Math.random() * 0.05;
        if (anim.nextBlinkAt > state.time - 0.45) {
          // 这是“连眨第二下”，结束后恢复正常间隔
          anim.nextBlinkAt = state.time + 1.8 + Math.random() * 3.2;
        } else if (Math.random() < 0.24) {
          // 准备连眨两下
          anim.nextBlinkAt = state.time + anim.blinkDur + 0.105;
        } else {
          anim.nextBlinkAt = state.time + 1.8 + Math.random() * 3.2;
        }
      }
    }
  }

  function updateCat(dt) {
    var t = state.time;
    var tx, ty;
    if (ptr.active) {
      tx = (ptr.x - catGeom.cx) / Math.max(220, vw * 0.33);
      ty = (ptr.y - catGeom.eyeY) / Math.max(220, vh * 0.33);
    } else {
      // 鼠标移出窗口时，小猫自己左右张望
      tx = Math.sin(t * 0.7) * 0.3;
      ty = Math.cos(t * 0.5) * 0.2;
    }
    tx = clamp(tx, -1, 1);
    ty = clamp(ty, -1, 1);
    var k = Math.min(1, dt * 7.5);
    aim.x += (tx - aim.x) * k;
    aim.y += (ty - aim.y) * k;
    var hx = aim.x, hy = aim.y;
    var breathe = Math.sin(t * 1.3) * 1.4;

    // 身体：轻微向指针一侧倾斜、平移
    el.lean.setAttribute('transform', 'translate(' + (hx * 5.5).toFixed(2) + ' ' + (hy * 3).toFixed(2) + ') rotate(' + (hx * 2.7).toFixed(2) + ' 210 386)');
    // 尾巴：平时慢悠悠摆，点击/消行时加速摇摆
    var wag = Math.sin(t * 1.9) * 5 + Math.sin(t * 0.7) * 2 - hx * 7 + Math.sin(t * 22) * (state.happy * 7);
    el.tail.setAttribute('transform', 'rotate(' + wag.toFixed(2) + ' 300 356)');
    // 头部：朝指针方向平移 + 轻微歪头 + 呼吸起伏
    el.head.setAttribute('transform', 'translate(' + (hx * 18).toFixed(2) + ' ' + (hy * 12 + breathe).toFixed(2) + ') rotate(' + (hx * 6.4).toFixed(2) + ' 210 235)');
    // 瞳孔：在眼白内放大偏移（最大约 ±12 / ±8.5 个 SVG 单位）
    var px = (hx * 12 + Math.sin(t * 0.9) * 0.7).toFixed(2);
    var py = (hy * 8.5 + Math.cos(t * 0.8) * 0.5).toFixed(2);
    el.pupilL.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
    el.pupilR.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
    // 眨眼：睁眼组纵向压扁，闭眼弧线接管
    var sy = Math.max(0.04, anim.blinkS).toFixed(3);
    el.eyeL.setAttribute('transform', 'translate(157 164) scale(1 ' + sy + ') translate(-157 -164)');
    el.eyeR.setAttribute('transform', 'translate(263 164) scale(1 ' + sy + ') translate(-263 -164)');
    el.closedL.style.opacity = anim.closed ? '1' : '0';
    el.closedR.style.opacity = anim.closed ? '1' : '0';
  }

  /* ============================================================
     7. 更新与渲染主循环
     ============================================================ */
  function updateHoverCol() {
    if (!cols || !cell) { state.hoverCol = -1; return; }
    if (ptr.x < 0 || ptr.x > vw) { state.hoverCol = -1; return; }
    state.hoverCol = clamp(Math.floor(ptr.x / cell), 0, cols - 1);
  }

  function update(dt) {
    state.time += dt;
    updateBlink(dt);
    state.happy = Math.max(0, state.happy - dt * 1.15);

    // 闪光 / 星星粒子寿命
    var i;
    for (i = state.flashes.length - 1; i >= 0; i--) {
      state.flashes[i].t += dt;
      if (state.flashes[i].t >= state.flashes[i].dur) state.flashes.splice(i, 1);
    }
    for (i = state.sparkles.length - 1; i >= 0; i--) {
      var s = state.sparkles[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += cell * 6 * dt;
      if (s.life >= s.max) state.sparkles.splice(i, 1);
    }

    if (state.freeze > 0) {
      state.freeze = Math.max(0, state.freeze - dt);
      return;
    }

    // 活动方块整体匀速下落；不能继续下移则锁定
    for (i = state.pieces.length - 1; i >= 0; i--) {
      var p = state.pieces[i];
      p.fall += FALL_SPEED * dt;
      var guard = 0;
      while (p.fall >= 1 && guard++ < 40) {
        if (canPlace(p.mat, p.r + 1, p.c)) { p.r += 1; p.fall -= 1; }
        else { p.fall = 0; break; }
      }
      if (!canPlace(p.mat, p.r + 1, p.c)) {
        state.pieces.splice(i, 1);
        lockPiece(p);
        settleGrid();
        var cleared = processFullRows(false);
        if (cleared > 0 && state.freeze > 0) break; // 消行停顿：其余空中方块下一帧继续
      }
    }
    if (state.freeze <= 0) releaseQueued();
  }

  function renderBoard() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    // 淡淡的格子线，提示这里是可以堆叠的棋盘
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,255,255,.05)';
    ctx.beginPath();
    for (var c1 = 1; c1 < cols; c1++) { var x1 = c1 * cell; ctx.moveTo(x1, top + 1); ctx.lineTo(x1, vh); }
    for (var r1 = 0; r1 <= rows; r1++) { var y1 = top + r1 * cell; ctx.moveTo(0, y1); ctx.lineTo(vw, y1); }
    ctx.stroke();
    ctx.restore();

    // 鼠标悬停的落点光柱
    var hc = state.hoverCol;
    if (hc >= 0 && hc < cols && ptr.type !== 'touch') {
      var bx = hc * cell;
      var bg = ctx.createLinearGradient(0, top, 0, vh);
      bg.addColorStop(0, 'rgba(255,214,234,.25)');
      bg.addColorStop(0.55, 'rgba(255,214,234,.085)');
      bg.addColorStop(1, 'rgba(255,214,234,.025)');
      ctx.fillStyle = bg;
      ctx.fillRect(bx + 2, top, cell - 4, vh - top);
      ctx.save();
      ctx.shadowColor = 'rgba(255,170,210,.95)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(255,236,245,.95)';
      var bw = cell * 0.24, bh = Math.max(4, cell * 0.085);
      rr(ctx, bx + cell / 2 - bw / 2, top + 3, bw, bh, bh / 2);
      ctx.fill();
      ctx.restore();
    }

    // 已锁定的方块
    for (var r = 0; r < rows; r++) {
      var row = state.grid[r];
      if (!row) continue;
      for (var c = 0; c < cols; c++) {
        var v = row[c];
        if (!v) continue;
        var spr = sprites[v.type];
        if (!spr) continue;
        var age = state.time - v.at;
        if (age >= 0 && age < 0.3) {
          // 刚落地的瞬间轻轻“Q 弹”一下
          var kk = 1 - age / 0.3;
          var sc = 1 + Math.sin(kk * Math.PI) * 0.085;
          var sz = cell * sc, off = (sz - cell) / 2;
          ctx.drawImage(spr, c * cell - off, top + r * cell - off, sz, sz);
        } else {
          ctx.drawImage(spr, c * cell, top + r * cell, cell, cell);
        }
      }
    }

    // 正在下落的方块（带同色系外发光，方便一眼找到）
    for (var pi = 0; pi < state.pieces.length; pi++) {
      var p = state.pieces[pi];
      var spr2 = sprites[p.type];
      if (!spr2) continue;
      ctx.save();
      ctx.shadowColor = PALETTE[p.type].main;
      ctx.shadowBlur = cell * 0.5;
      for (var i = 0; i < p.mat.length; i++) {
        for (var j = 0; j < p.mat[i].length; j++) {
          if (!p.mat[i][j]) continue;
          var x = (p.c + j) * cell;
          var y = top + (p.r + i + p.fall) * cell;
          ctx.drawImage(spr2, x, y, cell, cell);
        }
      }
      ctx.restore();
    }

    // 消行闪光：整行扫过的白金光带
    for (var fi = 0; fi < state.flashes.length; fi++) {
      var f = state.flashes[fi];
      var progress = Math.min(1, f.t / f.dur);
      var a = Math.sin(progress * Math.PI);
      if (f.row < 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,236,214,' + (a * 0.17).toFixed(3) + ')';
        ctx.fillRect(0, 0, vw, vh);
        ctx.restore();
        continue;
      }
      var fy = top + f.row * cell;
      var fg = ctx.createLinearGradient(0, 0, vw, 0);
      fg.addColorStop(0, 'rgba(255,255,255,0)');
      fg.addColorStop(0.16, 'rgba(255,246,225,' + (a * 0.46).toFixed(3) + ')');
      fg.addColorStop(0.5, 'rgba(255,255,255,' + (a * 0.78).toFixed(3) + ')');
      fg.addColorStop(0.84, 'rgba(255,246,225,' + (a * 0.46).toFixed(3) + ')');
      fg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.fillStyle = fg;
      ctx.fillRect(0, fy - 1, vw, cell + 2);
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fillRect(0, fy + cell * 0.28, vw, cell * 0.44);
      ctx.restore();
    }

    // 小星星粒子
    for (var si = 0; si < state.sparkles.length; si++) {
      var sp = state.sparkles[si];
      var pp = Math.min(1, sp.life / sp.max);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - pp);
      ctx.fillStyle = sp.color;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = cell * 0.35;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (1 - pp * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  var lastTs = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!(dt > 0)) dt = 0;
    if (dt > 0.05) dt = 0.05;
    update(dt);
    updateCat(dt);
    renderBoard();
    requestAnimationFrame(frame);
  }

  /* ============================================================
     8. 事件绑定
     ============================================================ */
  function onPointerMove(e) {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.active = true;
    ptr.type = e.pointerType || 'mouse';
    if (ptr.type === 'touch') state.hoverCol = -1;
    else updateHoverCol();
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });

  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var t = e.target;
    // 按钮自己处理 click（清空重玩）；其余区域一律视为“投放”
    if (t && t.closest && t.closest('button')) return;
    if (t && t.closest && t.closest('a')) return;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.active = true;
    ptr.type = e.pointerType || 'mouse';
    if (ptr.type !== 'touch') updateHoverCol();
    else state.hoverCol = -1;
    doDrop(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'touch') {
      // 触摸抬手后保留最后的视线方向，但不再显示光柱
      state.hoverCol = -1;
    }
  }, { passive: true });

  window.addEventListener('pointercancel', function () { state.hoverCol = -1; }, { passive: true });

  // 鼠标移出窗口：小猫开始自己东张西望
  window.addEventListener('mouseout', function (e) {
    if (!e.relatedTarget) { ptr.active = false; state.hoverCol = -1; }
  });
  window.addEventListener('blur', function () { ptr.active = false; state.hoverCol = -1; });

  // 阻止移动端下拉刷新 / 页面跟随手指滚动
  window.addEventListener('touchmove', function (e) {
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  // 键盘：空格随机再投一块，R 清空重玩
  window.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    var onButton = t && t.closest && t.closest('button');
    if (e.code === 'Space' || e.key === ' ') {
      if (onButton) return;            // 聚焦在按钮上时交给按钮的默认行为
      e.preventDefault();
      if (e.repeat) return;
      var x = cell * (1 + Math.random() * Math.max(1, cols - 2));
      var y = top + rows * cell * 0.55;
      doDrop(x, y);
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      if (e.repeat) return;
      resetGame(false);
    }
  });

  el.btn.addEventListener('click', function (e) {
    resetGame(false);
    if (e.detail > 0) el.btn.blur();   // 鼠标点完立即把焦点还给页面，方便继续用空格投放
  });

  // 避免按钮上的 pointerdown 冒泡成投放，也避免长按出现右键菜单/选中
  el.btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('contextmenu', function (e) {
    if (e.target && e.target.closest && e.target.closest('button')) e.preventDefault();
  });

  window.addEventListener('resize', function () {
    if (resizeScheduled) return;
    resizeScheduled = true;
    requestAnimationFrame(function () {
      resizeScheduled = false;
      layout();
      requestAnimationFrame(measureCat);
    });
  });

  window.addEventListener('orientationchange', function () {
    setTimeout(function () { layout(); requestAnimationFrame(measureCat); }, 260);
  });

  document.addEventListener('visibilitychange', function () { lastTs = 0; });

  /* ============================================================
     9. 启动
     ============================================================ */
  layout();
  updateHUD(false);
  measureCat();
  // 等布局稳定后再量一次（字体/滚动条可能影响）
  requestAnimationFrame(function () { measureCat(); });
  setTimeout(function () { measureCat(); }, 200);

  setTimeout(function () {
    el.bubble.classList.add('show');
  }, 650);

  requestAnimationFrame(frame);

  // 调试/自动化测试用只读快照（不影响游戏）
  window.__kitty = {
    snapshot: function () {
      return {
        lines: state.lines, best: state.best, pieces: state.pieces.length, pending: state.queued.length,
        cols: cols, rows: rows, cell: cell, top: top, vw: vw, vh: vh,
        filled: filledCells(), freeze: state.freeze, time: state.time,
        bubble: el.bubble.textContent, introHidden: el.intro.classList.contains('hide'),
        meow: el.svg.classList.contains('meow'), ripples: el.rippleLayer.childElementCount,
        flashCount: state.flashes.length, sparkCount: state.sparkles.length,
        hoverCol: state.hoverCol,
        active: state.pieces.map(function (p) { return { type: p.type, c: p.c, r: p.r, w: p.mat[0].length }; }),
        aim: { x: Number(aim.x.toFixed(3)), y: Number(aim.y.toFixed(3)) },
        blinkS: Number(anim.blinkS.toFixed(3)),
        catGeom: { cx: catGeom.cx, top: catGeom.top, w: catGeom.w, h: catGeom.h }
      };
    }
  };
})();
