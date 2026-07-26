(function () {
  'use strict';

  const state = {
    current: 0,
    answers: [],
    result: null,
    metrics: [0, 0, 0],
    activePage: 0,
    transitioning: false
  };

  const els = {
    home: document.getElementById('homeScreen'),
    quiz: document.getElementById('quizScreen'),
    result: document.getElementById('resultScreen'),
    start: document.getElementById('startButton'),
    back: document.getElementById('backButton'),
    current: document.getElementById('currentQuestion'),
    total: document.getElementById('totalQuestions'),
    progress: document.getElementById('progressBar'),
    chapter: document.getElementById('questionChapter'),
    index: document.getElementById('questionIndex'),
    title: document.getElementById('questionTitle'),
    options: document.getElementById('optionsList'),
    wrap: document.getElementById('questionWrap'),
    answered: document.getElementById('answeredCount'),
    pages: document.getElementById('resultPages'),
    dots: document.getElementById('resultDots'),
    next: document.getElementById('resultNext'),
    toast: document.getElementById('toast')
  };

  function switchScreen(target) {
    [els.home, els.quiz, els.result].forEach((screen) => {
      const active = screen === target;
      screen.classList.toggle('is-active', active);
      screen.setAttribute('aria-hidden', String(!active));
    });
    window.scrollTo(0, 0);
  }

  function startQuiz() {
    state.current = 0;
    state.answers = [];
    state.result = null;
    switchScreen(els.quiz);
    renderQuestion('forward');
  }

  function renderQuestion(direction) {
    const question = LOVE_QUESTIONS[state.current];
    const number = String(state.current + 1).padStart(2, '0');
    els.current.textContent = number;
    els.total.textContent = String(LOVE_QUESTIONS.length).padStart(2, '0');
    els.progress.style.width = `${((state.current + 1) / LOVE_QUESTIONS.length) * 100}%`;
    els.chapter.textContent = question.chapter;
    els.index.textContent = `QUESTION ${number}`;
    els.title.textContent = question.text;
    els.answered.textContent = `${state.answers.length} ANSWERED`;
    els.back.classList.toggle('is-hidden', state.current === 0);

    els.options.innerHTML = '';
    question.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.className = 'option-button';
      button.type = 'button';
      button.dataset.index = String(index);
      button.innerHTML = `<span class="option-letter">${String.fromCharCode(65 + index)}</span><span>${option.text}</span><i></i>`;
      button.addEventListener('click', () => chooseAnswer(index, button));
      els.options.appendChild(button);
    });

    els.wrap.classList.remove('enter-forward', 'enter-back');
    void els.wrap.offsetWidth;
    els.wrap.classList.add(direction === 'back' ? 'enter-back' : 'enter-forward');
  }

  function chooseAnswer(index, button) {
    if (state.transitioning) return;
    state.transitioning = true;
    Array.from(els.options.children).forEach((item) => item.disabled = true);
    button.classList.add('is-selected');
    state.answers[state.current] = index;

    window.setTimeout(() => {
      if (state.current < LOVE_QUESTIONS.length - 1) {
        state.current += 1;
        renderQuestion('forward');
        state.transitioning = false;
      } else {
        buildResult();
        state.transitioning = false;
      }
    }, 380);
  }

  function goBack() {
    if (state.current === 0 || state.transitioning) return;
    state.current -= 1;
    state.answers = state.answers.slice(0, state.current);
    renderQuestion('back');
  }

  function calculateResult() {
    const scores = Object.keys(LOVE_RESULTS).reduce((acc, key) => ({ ...acc, [key]: 0 }), {});
    const metricTotals = [0, 0, 0];

    state.answers.forEach((answerIndex, questionIndex) => {
      const option = LOVE_QUESTIONS[questionIndex].options[answerIndex];
      Object.entries(option.scores).forEach(([key, value]) => scores[key] += value);
      option.metrics.forEach((value, index) => metricTotals[index] += value);
    });

    // 不同人格在题目中的权重机会并不完全相同，按理论最高分归一化后再比较，
    // 避免某一类型仅因出现次数更多而被过度判定。
    const maxScores = Object.keys(LOVE_RESULTS).reduce((acc, key) => {
      acc[key] = LOVE_QUESTIONS.reduce((total, question) => {
        const maxInQuestion = Math.max(...question.options.map((option) => option.scores[key] || 0));
        return total + maxInQuestion;
      }, 0);
      return acc;
    }, {});
    const winner = Object.keys(scores).sort((a, b) => (scores[b] / maxScores[b]) - (scores[a] / maxScores[a]))[0];
    const result = LOVE_RESULTS[winner];
    const answerMetrics = metricTotals.map((total) => Math.round(total / LOVE_QUESTIONS.length));
    state.metrics = answerMetrics.map((value, index) => Math.round(value * 0.72 + result.metrics[index] * 0.28));
    state.result = result;
    return result;
  }

  function pageHeader(index, label) {
    return `<header class="report-header"><span>LOVE PERSONALITY</span><span>${String(index).padStart(2, '0')} / 08</span></header><p class="report-kicker">${label}</p>`;
  }

  function createMetric(label, value) {
    return `<div class="metric-row"><div class="metric-label"><span>${label}</span><b>${value}%</b></div><div class="metric-track"><i data-width="${value}"></i></div></div>`;
  }

  function renderReport(result) {
    const metrics = state.metrics;
    els.pages.innerHTML = `
      <article class="report-page report-cover" data-page="0" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(1, 'PRIVATE LOVE ARCHIVE')}
        <div class="cover-orbit"><span>${result.symbol}</span></div>
        <div class="cover-copy">
          <p>你的恋爱人格报告</p>
          <h2 id="resultTitle">LOVE<br>PROFILE</h2>
          <div class="cover-rule"></div>
          <small>基于15次选择生成的私人情感档案</small>
        </div>
        <footer class="report-footer"><span>CONFIDENTIAL</span><span>${result.code}</span></footer>
      </article>

      <article class="report-page personality-page" data-page="1" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(2, 'YOUR LOVE ARCHETYPE')}
        <div class="personality-symbol">${result.symbol}</div>
        <div class="personality-copy">
          <p>你的恋爱人格是</p>
          <h2>${result.name}</h2>
          <span>${result.english}</span>
        </div>
        <div class="keyword-stamps">${result.keywords.map((word, i) => `<span><b>0${i + 1}</b>${word}</span>`).join('')}</div>
        <footer class="report-footer"><span>ARCHETYPE</span><span>${result.code}</span></footer>
      </article>

      <article class="report-page quote-page" data-page="2" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(3, 'A NOTE ABOUT YOU')}
        <span class="giant-quote">“</span>
        <blockquote>${result.tagline}</blockquote>
        <p>${result.quote}</p>
        <div class="signature">With tenderness</div>
        <footer class="report-footer"><span>INNER LETTER</span><span>03</span></footer>
      </article>

      <article class="report-page data-page" data-page="3" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(4, 'YOUR LOVE INDEX')}
        <div class="page-title-group"><p>你在爱里的能量分布</p><h2>LOVE INDEX</h2></div>
        <div class="metrics">
          ${createMetric('主动表达', metrics[0])}
          ${createMetric('情绪感知', metrics[1])}
          ${createMetric('独立程度', metrics[2])}
        </div>
        <div class="data-note"><span>KEYWORDS</span><div>${result.keywords.map((word) => `<b>${word}</b>`).join('')}</div></div>
        <footer class="report-footer"><span>PERSONAL DATA</span><span>04</span></footer>
      </article>

      <article class="report-page text-page love-style-page" data-page="4" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(5, 'HOW YOU LOVE')}
        <div class="text-section-number">05</div>
        <div class="page-title-group"><p>你的爱人方式</p><h2>你用自己的方式，<br>认真地爱。</h2></div>
        <p class="lead-text">${result.loveStyle}</p>
        <div class="insight-box"><span>你在爱里的优势</span><p>${result.strengths}</p></div>
        <footer class="report-footer"><span>LOVE LANGUAGE</span><span>05</span></footer>
      </article>

      <article class="report-page text-page charm-page" data-page="5" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(6, 'YOUR HIDDEN CHARM')}
        <div class="charm-mark">✦</div>
        <div class="page-title-group"><p>你的隐藏魅力</p><h2>被你爱的人，<br>会记住这种感觉。</h2></div>
        <p class="lead-text">${result.hiddenCharm}</p>
        <div class="insight-box"><span>适合你的相处模式</span><p>${result.matchMode}</p></div>
        <footer class="report-footer"><span>HIDDEN GIFT</span><span>06</span></footer>
      </article>

      <article class="report-page text-page reminder-page" data-page="6" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(7, 'A GENTLE REMINDER')}
        <div class="page-title-group"><p>关系中的提醒</p><h2>爱自己，<br>也在爱里照见自己。</h2></div>
        <div class="reminder-quote">${result.reminder}</div>
        <div class="insight-box"><span>你容易遇到的问题</span><p>${result.challenges}</p></div>
        <footer class="report-footer"><span>SOFT REMINDER</span><span>07</span></footer>
      </article>

      <article class="report-page final-page" data-page="7" style="--accent:${result.color};--soft:${result.soft}">
        ${pageHeader(8, 'THE NEXT CHAPTER')}
        <div class="final-flower">${result.symbol}</div>
        <div class="page-title-group"><p>你的成长方向</p><h2>${result.growth}</h2></div>
        <div class="share-line"><span>我的恋爱人格分享语</span><p>“${result.shareLine}”</p></div>
        <div class="final-actions">
          <button class="save-button" type="button" id="saveReport"><img src="assets/icons/download.svg" alt="" aria-hidden="true"><span>保存分享卡</span></button>
          <button class="restart-button" type="button" id="restartTest">重新测试</button>
        </div>
        <footer class="report-footer"><span>END, AND BEGIN</span><span>08</span></footer>
      </article>`;

    els.dots.innerHTML = Array.from({ length: 8 }, (_, index) => `<button type="button" data-page="${index}" aria-label="查看报告第${index + 1}页"></button>`).join('');
    setActivePage(0);
    document.getElementById('saveReport').addEventListener('click', saveShareCard);
    document.getElementById('restartTest').addEventListener('click', startQuiz);
    Array.from(els.dots.children).forEach((dot) => dot.addEventListener('click', () => scrollToPage(Number(dot.dataset.page))));
  }

  function buildResult() {
    const result = calculateResult();
    renderReport(result);
    switchScreen(els.result);
    els.pages.scrollTop = 0;
    window.setTimeout(() => animateVisiblePage(), 240);
  }

  function setActivePage(index) {
    state.activePage = index;
    Array.from(els.dots.children).forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
    const isLast = index === 7;
    els.next.classList.toggle('is-hidden', isLast);
    els.next.querySelector('span').textContent = index === 0 ? '开启档案' : '继续阅读';
  }

  function scrollToPage(index) {
    const page = els.pages.querySelector(`[data-page="${index}"]`);
    if (page) page.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function animateVisiblePage() {
    const active = els.pages.querySelector(`[data-page="${state.activePage}"]`);
    if (!active) return;
    active.classList.add('is-visible');
    active.querySelectorAll('.metric-track i').forEach((bar) => {
      window.setTimeout(() => { bar.style.width = `${bar.dataset.width}%`; }, 180);
    });
  }

  function observeReportPages() {
    let scrollTimer;
    els.pages.addEventListener('scroll', () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        const pageHeight = els.pages.clientHeight;
        const index = Math.max(0, Math.min(7, Math.round(els.pages.scrollTop / pageHeight)));
        if (index !== state.activePage) {
          setActivePage(index);
          animateVisiblePage();
        }
      }, 60);
    }, { passive: true });
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const chars = Array.from(text);
    const lines = [];
    let line = '';
    chars.forEach((char) => {
      const test = line + char;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = char;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function saveShareCard() {
    if (!state.result) return;
    const r = state.result;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1440);
    gradient.addColorStop(0, '#f8f4ee');
    gradient.addColorStop(1, r.soft);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1440);

    ctx.strokeStyle = 'rgba(50,45,45,.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, 972, 1332);

    ctx.fillStyle = '#3f3a3a';
    ctx.font = '500 22px Arial, sans-serif';
    ctx.fillText('LOVE PERSONALITY', 92, 118);
    ctx.textAlign = 'right';
    ctx.fillText(r.code, 988, 118);
    ctx.textAlign = 'center';

    ctx.fillStyle = r.color;
    ctx.font = '120px Georgia, serif';
    ctx.fillText(r.symbol, 540, 336);
    ctx.fillStyle = '#3f3a3a';
    ctx.font = '500 28px Arial, sans-serif';
    ctx.fillText('我的恋爱人格', 540, 428);
    ctx.font = '700 82px "Microsoft YaHei", sans-serif';
    ctx.fillText(r.name, 540, 538);
    ctx.fillStyle = r.color;
    ctx.font = '500 24px Arial, sans-serif';
    ctx.fillText(r.english, 540, 590);

    ctx.fillStyle = 'rgba(255,255,255,.56)';
    roundedRect(ctx, 120, 680, 840, 240, 12);
    ctx.fill();
    ctx.fillStyle = '#403b3b';
    ctx.font = '500 40px "Microsoft YaHei", sans-serif';
    const quoteLines = wrapCanvasText(ctx, r.tagline, 720);
    quoteLines.slice(0, 3).forEach((line, index) => ctx.fillText(line, 540, 765 + index * 62));

    const metricLabels = ['主动表达', '情绪感知', '独立程度'];
    metricLabels.forEach((label, index) => {
      const x = 180 + index * 360;
      ctx.fillStyle = r.color;
      ctx.font = '700 52px Arial, sans-serif';
      ctx.fillText(`${state.metrics[index]}%`, x, 1040);
      ctx.fillStyle = '#5d5757';
      ctx.font = '500 24px "Microsoft YaHei", sans-serif';
      ctx.fillText(label, x, 1085);
    });

    ctx.fillStyle = '#3f3a3a';
    ctx.font = '500 34px "Microsoft YaHei", sans-serif';
    ctx.fillText(`“${r.shareLine}”`, 540, 1215);
    ctx.fillStyle = '#746e6e';
    ctx.font = '400 20px Arial, sans-serif';
    ctx.fillText('15 QUESTIONS · A PRIVATE RECORD OF HOW YOU LOVE', 540, 1320);

    const link = document.createElement('a');
    link.download = `你的恋爱人格-${r.name}.png`;
    link.href = canvas.toDataURL('image/png', 0.94);
    link.click();
    showToast('分享卡已生成，去相册看看吧');
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.setTimeout(() => els.toast.classList.remove('is-visible'), 2600);
  }

  els.start.addEventListener('click', startQuiz);
  els.back.addEventListener('click', goBack);
  els.next.addEventListener('click', () => scrollToPage(Math.min(7, state.activePage + 1)));
  document.addEventListener('keydown', (event) => {
    if (!els.quiz.classList.contains('is-active')) return;
    const index = Number(event.key) - 1;
    if (index >= 0 && index <= 3) els.options.children[index]?.click();
  });
  observeReportPages();
})();
