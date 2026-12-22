/* ==========================================================================
   黄炳杰 · 个人简历网站  |  main.js
   --------------------------------------------------------------------------
   目录：
   00. 工具函数与全局状态
   01. Toast 轻提示
   02. 主题切换（浅色 / 深色，localStorage 记忆）
   03. 导航：滚动进度条 / 毛玻璃 / 汉堡菜单 / 当前栏目高亮 / 回到顶部
   04. 首页：打字机角色轮播
   05. 滚动显现、数字滚动、技能条、雷达图
   06. 背景粒子连线画布（Canvas 2D）
   07. 光标光晕与头像 3D 倾斜
   08. 项目筛选与详情弹窗（数据驱动）
   09. 联系方式一键复制
   10. 联系表单校验与本地存储
   11. 其他：打印、年份
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 00. 工具函数与全局状态 ---------- */
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var root = document.documentElement;
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* 忽略 */ }
  var finePointer = false;
  try { finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { /* 忽略 */ }
  var supportsIO = 'IntersectionObserver' in window;

  /* ---------- 01. Toast 轻提示 ---------- */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ---------- 02. 主题切换 ---------- */
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeBtn = $('#themeToggle');

  function readTheme() {
    try { return window.localStorage.getItem('hbj-theme'); } catch (e) { return null; }
  }
  function saveTheme(theme) {
    try { window.localStorage.setItem('hbj-theme', theme); } catch (e) { /* 隐私模式下忽略 */ }
  }
  function applyTheme(theme, announce) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
      themeBtn.setAttribute('title', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#060f1d' : '#0b63ce');
    if (announce) toast(theme === 'dark' ? '已切换到深色模式' : '已切换到浅色模式');
  }
  var savedTheme = readTheme();
  var prefersDark = false;
  try { prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { /* 忽略 */ }
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (prefersDark ? 'dark' : 'light'), false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      saveTheme(next);
    });
  }

  /* ---------- 03. 导航与滚动 ---------- */
  var navbar = $('#navbar');
  var progressBar = $('#progressBar');
  var backTop = $('#backTop');
  var scrollTicking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var p = Math.max(0, Math.min(100, (y / max) * 100));
    if (progressBar) progressBar.style.width = p.toFixed(2) + '%';
    if (navbar) navbar.classList.toggle('scrolled', y > 10);
    if (backTop) backTop.classList.toggle('show', y > 560);
    scrollTicking = false;
  }
  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (backTop) {
    backTop.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
    });
  }

  var hamburger = $('#hamburger');
  var navLinks = $('#navLinks');
  function setMenu(open) {
    if (!navLinks || !hamburger) return;
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hamburger.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  }
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!navLinks.classList.contains('open'));
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* 当前栏目高亮（滚动侦测） */
  var sections = $$('main section[id]');
  var navAnchors = navLinks ? $$('a', navLinks) : [];
  if (supportsIO && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = '#' + en.target.id;
        navAnchors.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 04. 首页一句话简介（静态文字） ---------- */
  var typedEl = $('#typed');
  if (typedEl) typedEl.textContent = '大数据 2025 级本科生 · 平时写前端，也做数据可视化';

  /* ---------- 05. 滚动显现 / 数字 / 技能条 / 雷达图 ---------- */
  var revealEls = $$('[data-reveal]');
  if (supportsIO) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in-view');
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* 统计数字滚动 */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var duration = 1500;
    var start = null;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }
  var stats = $$('.stat');
  if (supportsIO) {
    var statIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var num = $('[data-count]', en.target);
        if (num) animateCount(num);
        statIO.unobserve(en.target);
      });
    }, { threshold: 0.4 });
    stats.forEach(function (s) { statIO.observe(s); });
  } else {
    stats.forEach(function (s) { var n = $('[data-count]', s); if (n) n.textContent = n.getAttribute('data-count'); });
  }

  /* 技能条 */
  function fillSkills() {
    $$('.skill-bar i').forEach(function (bar, i) {
      var level = bar.getAttribute('data-level') || '0';
      if (reduceMotion) { bar.style.width = level + '%'; return; }
      window.setTimeout(function () { bar.style.width = level + '%'; }, 100 + i * 80);
    });
  }
  var skillWrap = $('.skill-cards');
  if (skillWrap) {
    if (supportsIO) {
      var skillIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { fillSkills(); skillIO.disconnect(); }
        });
      }, { threshold: 0.18 });
      skillIO.observe(skillWrap);
    } else {
      fillSkills();
    }
  }

  /* 雷达图：用 JS 动态生成 SVG（网格、轴线、标签、能力多边形） */
  var RADAR = [
    { label: '前端开发', value: 92 },
    { label: '数据处理', value: 82 },
    { label: '数据可视化', value: 86 },
    { label: 'UI 设计', value: 72 },
    { label: '工程协作', value: 80 }
  ];
  var radarSvg = $('#radarChart');
  function buildRadar() {
    if (!radarSvg) return;
    var NS = 'http://www.w3.org/2000/svg';
    var cx = 210, cy = 198, R = 122, n = RADAR.length;
    var angles = RADAR.map(function (_, i) { return (-Math.PI / 2) + i * 2 * Math.PI / n; });
    function pt(i, r) { return [cx + Math.cos(angles[i]) * r, cy + Math.sin(angles[i]) * r]; }
    function polyPoints(rAt) {
      return angles.map(function (_, i) { var p = pt(i, rAt(i)); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    }
    var markup = '';
    /* 背景同心环 */
    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      markup += '<polygon points="' + polyPoints(function () { return R * k; }) + '" fill="' + (k === 1 ? 'var(--card-2)' : 'none') + '" stroke="var(--border-strong)" stroke-width="' + (k === 1 ? 1.4 : 1) + '"' + (k === 1 ? '' : ' stroke-dasharray="3 5"') + ' opacity="' + (k === 1 ? 0.95 : 0.55) + '"/>';
    });
    /* 轴线 */
    angles.forEach(function (_, i) {
      var p = pt(i, R);
      markup += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="var(--border-strong)" stroke-width="1" opacity="0.7"/>';
    });
    /* 维度名称 + 数值 */
    RADAR.forEach(function (d, i) {
      var p = pt(i, R + 30);
      var c = Math.cos(angles[i]);
      var s = Math.sin(angles[i]);
      var anchor = Math.abs(c) < 0.25 ? 'middle' : (c > 0 ? 'start' : 'end');
      var yOff = s < -0.5 ? -4 : (s > 0.5 ? 12 : 0);
      var lx = p[0].toFixed(1);
      var ly = (p[1] + yOff).toFixed(1);
      markup += '<text x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '">' + d.label + '</text>';
      markup += '<text class="val" x="' + lx + '" y="' + (p[1] + yOff + 16).toFixed(1) + '" text-anchor="' + anchor + '">' + d.value + '%</text>';
    });
    radarSvg.innerHTML = markup;

    var defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = '<linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b63ce" stop-opacity="0.42"/><stop offset="100%" stop-color="#0aa7a0" stop-opacity="0.24"/></linearGradient>';
    radarSvg.appendChild(defs);

    var poly = document.createElementNS(NS, 'polygon');
    poly.setAttribute('points', polyPoints(function (i) { return R * RADAR[i].value / 100; }));
    poly.setAttribute('class', 'radar-poly');
    poly.setAttribute('fill', 'url(#radarFill)');
    poly.setAttribute('stroke', 'var(--primary)');
    poly.setAttribute('stroke-width', '2.4');
    poly.setAttribute('stroke-linejoin', 'round');
    radarSvg.appendChild(poly);

    var dots = document.createElementNS(NS, 'g');
    dots.setAttribute('class', 'radar-poly');
    RADAR.forEach(function (d, i) {
      var p = pt(i, R * d.value / 100);
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', p[0].toFixed(1));
      c.setAttribute('cy', p[1].toFixed(1));
      c.setAttribute('r', '4.4');
      c.setAttribute('fill', 'var(--card)');
      c.setAttribute('stroke', 'var(--primary)');
      c.setAttribute('stroke-width', '2.6');
      dots.appendChild(c);
    });
    radarSvg.appendChild(dots);

    if (supportsIO && !reduceMotion) {
      var radarIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { radarSvg.classList.add('in-view'); radarIO.disconnect(); }
        });
      }, { threshold: 0.3 });
      radarIO.observe(radarSvg);
    } else {
      radarSvg.classList.add('in-view');
    }
  }
  buildRadar();

  /* ---------- 06. 背景粒子连线画布 ---------- */
  var canvas = $('#bgCanvas');
  function initCanvas() {
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = 0, h = 0, dpr = 1;
    var dots = [];
    var rafId = 0;
    var pointer = { x: -9999, y: -9999 };

    function palette() {
      var dark = root.getAttribute('data-theme') === 'dark';
      return dark ? ['78,161,255', '45,212,191'] : ['11,99,206', '10,167,160'];
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(26, Math.min(70, Math.round(w * h / 26000)));
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: Math.random() * 1.7 + 0.9,
          c: Math.random() > 0.5 ? 0 : 1
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var colors = palette();
      var linkDist = 118;
      var i, j, a, b, dx, dy, dist;
      for (i = 0; i < dots.length; i++) {
        a = dots[i];
        a.x += a.vx;
        a.y += a.vy;
        /* 鼠标附近轻微加速，产生“被扰动”的感觉 */
        dx = a.x - pointer.x; dy = a.y - pointer.y;
        var pd = Math.sqrt(dx * dx + dy * dy);
        if (pd < 130 && pd > 0.01) { a.x += (dx / pd) * 0.5; a.y += (dy / pd) * 0.5; }
        if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20;
        if (a.y < -20) a.y = h + 20; else if (a.y > h + 20) a.y = -20;
      }
      /* 连线 */
      for (i = 0; i < dots.length; i++) {
        a = dots[i];
        for (j = i + 1; j < dots.length; j++) {
          b = dots[j];
          dx = a.x - b.x; dy = a.y - b.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDist) {
            ctx.strokeStyle = 'rgba(' + colors[0] + ',' + ((1 - dist / linkDist) * 0.16).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      /* 圆点 */
      for (i = 0; i < dots.length; i++) {
        a = dots[i];
        ctx.fillStyle = 'rgba(' + colors[a.c] + ',0.5)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    }
    resize();
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    });
    window.addEventListener('mousemove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    document.addEventListener('mouseleave', function () { pointer.x = -9999; pointer.y = -9999; });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { window.cancelAnimationFrame(rafId); }
      else { window.cancelAnimationFrame(rafId); rafId = window.requestAnimationFrame(draw); }
    });
    rafId = window.requestAnimationFrame(draw);
  }
  initCanvas();

  /* ---------- 07. 光标光晕与头像倾斜 ---------- */
  var glow = $('#cursorGlow');
  if (glow && finePointer && !reduceMotion) {
    var gtx = 0, gty = 0, gx = 0, gy = 0, glowOn = false, glowRaf = 0;
    function glowLoop() {
      if (!glowOn) return;
      gx += (gtx - gx) * 0.12;
      gy += (gty - gy) * 0.12;
      glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
      glowRaf = window.requestAnimationFrame(glowLoop);
    }
    window.addEventListener('mousemove', function (e) {
      gtx = e.clientX; gty = e.clientY;
      if (!glowOn) {
        glowOn = true;
        gx = gtx; gy = gty;
        glow.classList.add('on');
        glowRaf = window.requestAnimationFrame(glowLoop);
      }
    }, { passive: true });
    document.addEventListener('mouseleave', function () {
      glowOn = false;
      glow.classList.remove('on');
      window.cancelAnimationFrame(glowRaf);
    });
  }

  var avatarCard = $('.avatar-card');
  if (avatarCard && finePointer && !reduceMotion) {
    var rect = null;
    avatarCard.addEventListener('mouseenter', function () {
      rect = avatarCard.getBoundingClientRect();
      avatarCard.style.transition = 'transform .12s linear';
    });
    avatarCard.addEventListener('mousemove', function (e) {
      if (!rect) rect = avatarCard.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      avatarCard.style.transform = 'perspective(900px) rotateY(' + (px * 10).toFixed(2) + 'deg) rotateX(' + (-py * 10).toFixed(2) + 'deg)';
    });
    avatarCard.addEventListener('mouseleave', function () {
      rect = null;
      avatarCard.style.transition = 'transform .5s ease';
      avatarCard.style.transform = '';
    });
  }

  /* ---------- 08. 项目筛选与详情弹窗 ---------- */
  var PROJECTS = {
    lingxi: {
      num: '01',
      title: '灵犀智眸 · 便携式海珍品养殖辅助平台',
      cat: '人工智能 · 智慧渔业',
      cover: 'cov-ocean',
      meta: [
        { k: '项目类型', v: '团队项目 · 智慧渔业' },
        { k: '我的角色', v: '硬件集成 / 交互开发' },
        { k: '项目负责人', v: '李路' }
      ],
      overview: '「灵犀智眸」是一个给海珍品养殖用的便携式辅助平台。水下视觉巡检装置负责采集和识别海珍品，配套的电子设备界面用来查看巡检画面和养殖数据。项目负责人是李路，我作为团队成员参与，主要做硬件集成和界面交互。',
      work: [
        '硬件集成：参与「一种便携式海珍品养殖水下视觉巡检装置」的研发，负责硬件部分的集成和调试。装置已提交实用新型专利申请，我是第二发明人。',
        '交互开发：参与「电子设备的海珍品养殖辅助平台图形用户界面」的设计，负责交互部分。界面已提交外观设计专利申请，我是第二设计人。',
        '另外还参与了作品展示材料、答辩 PPT 的整理和比赛现场的演示。'
      ],
      honors: [
        '第七届辽宁省「中软国际—卓越杯」AI 挑战赛 一等奖（智慧工业与制造类）· 2026.06',
        '第八届大学生智能技术应用大赛 一等奖（中国医药教育协会主办）· 2026.10',
        '中国国际大学生创新大赛（2026）大连海洋大学校赛 银奖 · 高教主赛道',
        '实用新型专利《一种便携式海珍品养殖水下视觉巡检装置》已提交申请（第二发明人）· 2026.12',
        '外观设计专利《电子设备的海珍品养殖辅助平台图形用户界面》已提交申请（第二设计人）· 2026.12'
      ],
      tech: ['YOLO-BYTE', 'YOLOv11', '水下视觉', '目标检测与跟踪', '硬件集成', '图形用户界面']
    },
    zhizhen: {
      num: '02',
      title: '智瞳渔检 · 鱼病智能诊断平台',
      cat: '人工智能 · 智慧渔业',
      cover: 'cov-blog',
      meta: [
        { k: '项目类型', v: '学科竞赛项目' },
        { k: '我的角色', v: '项目成员' },
        { k: '相关成果', v: '辽宁省 AI 挑战赛二等奖' }
      ],
      overview: '「智瞳渔检」是一个鱼病辅助诊断平台。核心是用 YOLOv11n-pose 做鱼体关键点姿态估计，再根据鱼体的姿态和行为特征，供巡检人员判断鱼的健康状况、尽早发现病鱼。团队成员有马健容、郭承熹、刘洪宇、李路，指导教师是吴俊峰。',
      work: [
        '参与平台部分功能的研发，主要接触了 YOLOv11n-pose 鱼体姿态识别和鱼病辅助诊断相关的工作；',
        '和队友一起整理了平台功能说明和比赛展示材料。'
      ],
      honors: [
        '第七届辽宁省「中软国际—卓越杯」AI 挑战赛 二等奖（智慧工业与制造类）· 2026.06'
      ],
      tech: ['YOLOv11n-pose', '关键点检测', '姿态估计', '鱼病诊断', '智慧渔业']
    },
    wind: {
      num: '03',
      title: '风电机组叶片故障声学诊断',
      cat: '数学建模 · 故障诊断',
      cover: 'cov-deep',
      meta: [
        { k: '项目类型', v: '学科竞赛 · 数学建模' },
        { k: '我的角色', v: '团队成员' },
        { k: '指导教师', v: '李奇蔚' }
      ],
      overview: '这是 2026 统计建模大赛的校赛题目。我们以风电机组叶片的声学信号为对象，提取并筛选特征，建立可解释随机森林（xRFM）模型来识别叶片故障类型。队友是李博文、杨云鹏，指导教师是李奇蔚。',
      work: [
        '负责一部分声学信号的特征提取和整理；',
        '参与建立 xRFM 故障分类模型，完成结果分析和论文撰写；',
        '团队获得 2026 统计建模大赛校赛本科生组二等奖。'
      ],
      honors: [
        '2026 统计建模大赛校赛 本科生组二等奖（指导教师：李奇蔚）· 2026.05'
      ],
      tech: ['xRFM 可解释随机森林', '声学信号', '特征工程', '故障诊断', '统计建模']
    },
    gui: {
      num: '04',
      title: '海珍品养殖辅助平台 · 图形用户界面',
      cat: '交互设计 · 外观设计',
      cover: 'cov-market',
      meta: [
        { k: '项目类型', v: '外观设计专利（申请中）' },
        { k: '我的角色', v: '第二设计人 · 交互开发' },
        { k: '第一申请人', v: '大连海洋大学' }
      ],
      overview: '这是给「灵犀智眸」配套的电子设备界面设计。界面上主要展示水下巡检画面和养殖环境数据，并放置养殖辅助操作的入口。我负责交互部分，这个界面已经提交外观设计专利申请。',
      work: [
        '参与界面布局和视觉设计，把巡检画面、养殖环境数据放到屏幕上；',
        '负责交互逻辑的实现，主要是查看画面、切换数据和常用操作的流程；',
        '外观设计专利申请已提交，我是第二设计人（2026.12.15）。'
      ],
      honors: [
        '外观设计专利《电子设备的海珍品养殖辅助平台图形用户界面》申请中（第二设计人）· 2026.12'
      ],
      tech: ['图形用户界面（GUI）', '交互设计', '数据可视化', '外观设计']
    }
  };

  var modal = $('#modal');
  var lastFocus = null;

  function buildModalHtml(p) {
    var html = '<div class="modal-meta">';
    p.meta.forEach(function (m) {
      html += '<div class="meta-item"><small>' + m.k + '</small><strong>' + m.v + '</strong></div>';
    });
    html += '</div>';
    html += '<h4>项目是做什么的</h4><p>' + p.overview + '</p>';
    html += '<h4>' + (p.workTitle || '我做了哪些事') + '</h4><ul>';
    p.work.forEach(function (f) { html += '<li>' + f + '</li>'; });
    html += '</ul>';
    html += '<h4>做出来的成果</h4><ul>';
    p.honors.forEach(function (c) { html += '<li>' + c + '</li>'; });
    html += '</ul>';
    html += '<h4>用到的技术</h4><div class="modal-tech">';
    p.tech.forEach(function (t) { html += '<span>' + t + '</span>'; });
    html += '</div>';
    return html;
  }

  function getFocusable(container) {
    return $$('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])', container).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openProject(key) {
    var p = PROJECTS[key];
    if (!p || !modal) return;
    lastFocus = document.activeElement;
    var cover = $('#modalCover');
    var cat = $('#modalCat');
    var title = $('#modalTitle');
    var body = $('#modalBody');
    if (cover) {
      ['cov-ocean', 'cov-market', 'cov-blog', 'cov-deep'].forEach(function (c) { cover.classList.remove(c); });
      cover.classList.add(p.cover);
    }
    if (cat) cat.textContent = p.cat;
    if (title) title.textContent = p.title;
    if (body) body.innerHTML = buildModalHtml(p);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    var panel = $('.modal-panel', modal);
    if (panel) panel.scrollTop = 0;
    window.setTimeout(function () {
      var closeBtn = $('.modal-close', modal);
      if (closeBtn) closeBtn.focus();
    }, 80);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  if (modal) {
    $$('.project-card[data-project]').forEach(function (card) {
      function open() { openProject(card.getAttribute('data-project')); }
      card.addEventListener('click', open);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          open();
        }
      });
    });
    modal.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-close]')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        var panel = $('.modal-panel', modal);
        if (!panel) return;
        var f = getFocusable(panel);
        if (!f.length) { e.preventDefault(); return; }
        var first = f[0];
        var last = f[f.length - 1];
        var active = document.activeElement;
        if (e.shiftKey && (active === first || !panel.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 项目分类筛选 */
  var filterBtns = $$('.filter-btn');
  var projectCards = $$('.project-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      projectCards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.remove('enter');
        if (show) {
          card.classList.remove('hide');
          void card.offsetWidth;
          card.classList.add('enter');
        } else {
          card.classList.add('hide');
        }
      });
    });
  });

  /* ---------- 09. 一键复制 ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      if (!text) return;
      function done(ok) { toast(ok ? '已复制：' + text : '复制失败，请手动选择文本复制'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });

  /* ---------- 10. 联系表单 ---------- */
  var form = $('#contactForm');
  if (form) {
    var fields = {
      name: { input: $('#cname'), err: $('#err-name') },
      email: { input: $('#cemail'), err: $('#err-email') },
      subject: { input: $('#csubject'), err: null },
      message: { input: $('#cmessage'), err: $('#err-message') }
    };
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setErr(key, msg) {
      var f = fields[key];
      if (!f || !f.input) return;
      var wrap = f.input.closest('.field');
      if (!wrap) return;
      if (msg) {
        wrap.classList.add('error');
        f.input.setAttribute('aria-invalid', 'true');
        if (f.err) f.err.textContent = msg;
      } else {
        wrap.classList.remove('error');
        f.input.removeAttribute('aria-invalid');
        if (f.err) f.err.textContent = '';
      }
    }
    function validateField(key) {
      var f = fields[key];
      if (!f || !f.input) return true;
      var v = String(f.input.value || '').trim();
      var msg = '';
      if (key === 'name') {
        if (!v) msg = '请输入你的称呼';
        else if (v.length < 2) msg = '称呼至少需要 2 个字符';
        else if (v.length > 20) msg = '称呼不能超过 20 个字符';
      } else if (key === 'email') {
        if (!v) msg = '请输入你的邮箱';
        else if (!EMAIL_RE.test(v)) msg = '邮箱格式不正确，例如 name@example.com';
      } else if (key === 'subject') {
        if (v.length > 50) msg = '主题不能超过 50 个字符';
      } else if (key === 'message') {
        if (!v) msg = '请输入留言内容';
        else if (v.length < 10) msg = '留言至少 10 个字符，方便我了解你的来意';
        else if (v.length > 500) msg = '留言不能超过 500 个字符';
      }
      setErr(key, msg);
      return !msg;
    }
    Object.keys(fields).forEach(function (key) {
      var f = fields[key];
      if (!f.input) return;
      f.input.addEventListener('input', function () {
        var wrap = f.input.closest('.field');
        if (wrap && wrap.classList.contains('error')) validateField(key);
      });
      f.input.addEventListener('blur', function () {
        if (String(f.input.value || '').trim()) validateField(key);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['name', 'email', 'message'].forEach(function (k) {
        if (!validateField(k)) ok = false;
      });
      if (!validateField('subject')) ok = false;
      if (!ok) {
        var firstBad = $('.field.error input, .field.error textarea', form);
        if (firstBad) firstBad.focus();
        toast('请先修正表单中标红的项目');
        return;
      }
      var sendBtn = $('#sendBtn');
      var original = sendBtn ? sendBtn.innerHTML : '';
      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.innerHTML = '发送中…';
      }
      window.setTimeout(function () {
        var record = {
          name: String(fields.name.input.value || '').trim(),
          email: String(fields.email.input.value || '').trim(),
          subject: String((fields.subject.input && fields.subject.input.value) || '').trim(),
          message: String(fields.message.input.value || '').trim(),
          time: new Date().toISOString()
        };
        try {
          var list = JSON.parse(window.localStorage.getItem('hbj-messages') || '[]');
          if (!Array.isArray(list)) list = [];
          list.push(record);
          window.localStorage.setItem('hbj-messages', JSON.stringify(list.slice(-20)));
        } catch (err) { /* 存储失败不影响演示 */ }
        form.reset();
        ['name', 'email', 'subject', 'message'].forEach(function (k) { setErr(k, ''); });
        if (sendBtn) {
          sendBtn.disabled = false;
          sendBtn.innerHTML = original;
        }
        toast('留言已提交（静态演示：内容已保存在本机浏览器）');
      }, 900);
    });
  }

  /* ---------- 11. 其他：打印、年份 ---------- */
  var printBtn = $('#printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
