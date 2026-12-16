/* 센니 노트 — 📚 서재 (나무 책장) */
(function () {
  'use strict';

  var STORE = 'senni-note.books.v1';
  var VIEW_KEY = 'senni-note.view.v1';
  var NOTE_STORE = 'senni-note.notes.v1';

  var CATS = [
    { id: 'money',  name: '경제·재테크',   emoji: '💰', ink: '#2F5B4E', soft: '#E6EFE9',
      shades: ['#2F5B4E', '#356655', '#274C41', '#3C6E5B'] },
    { id: 'novel',  name: '소설·에세이',   emoji: '📖', ink: '#7A3B45', soft: '#F7E7E9',
      shades: ['#7A3B45', '#8A4750', '#6C333C', '#94555C'] },
    { id: 'create', name: '창작·브랜딩',   emoji: '✨', ink: '#3C4A6E', soft: '#E8ECF6',
      shades: ['#3C4A6E', '#46567E', '#323E5B', '#4F6088'] },
    { id: 'mind',   name: '심리·육아·임신', emoji: '🌱', ink: '#8A4C2F', soft: '#FAEBE0',
      shades: ['#9A5B3B', '#A96A47', '#8A4C2F', '#B27450'] }
  ];
  var CATMAP = {};
  CATS.forEach(function (c) { CATMAP[c.id] = c; });

  var STATUS = {
    reading: { label: '읽는 중', icon: '🔖' },
    done:    { label: '완독',    icon: '✅' }
  };
  var FILTERS = [
    { id: 'all',     label: '전체' },
    { id: 'reading', label: '읽는 중' },
    { id: 'done',    label: '완독' }
  ];

  /* ── 저장 ── */
  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  var books = load(STORE, []);
  if (!Array.isArray(books)) books = [];

  var filter = 'all';
  var currentId = null;
  var editQuoteId = null;   // 'new' | quote id
  var armedDelete = false;
  var armedQuote = null;
  var formCat = 'money';
  var formStatus = 'reading';

  /* ── 유틸 ── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
  function uid(prefix) {
    return (prefix || 'bk') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    return h;
  }
  function bookOf(id) {
    for (var i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
    return null;
  }
  function catOf(b) { return CATMAP[b && b.cat] || CATS[0]; }
  function quotesOf(b) { return (b && Array.isArray(b.quotes)) ? b.quotes : []; }
  function statusOf(b) { return STATUS[b && b.status] ? b.status : 'reading'; }

  /* ── DOM ── */
  var $ = function (id) { return document.getElementById(id); };
  var libView = $('libraryView');
  var chipsEl = $('libChips');
  var shelfEl = $('libShelf');
  var footEl = $('libFoot');
  var noteTab = $('vsNotes');
  var libTab = $('vsLibrary');
  var noteCountEl = $('vsNoteCount');

  /* ── 머리: 노트 권수 ── */
  function noteCount() {
    var builtin = (window.SENNI_NOTES || []).length;
    var mine = load(NOTE_STORE, []);
    return builtin + (Array.isArray(mine) ? mine.length : 0);
  }
  if (noteCountEl) noteCountEl.textContent = noteCount();

  /* ── 화면 전환 ── */
  function setView(v, silent) {
    var lib = v === 'library';
    document.body.classList.toggle('view-library', lib);
    document.body.classList.toggle('view-notes', !lib);
    noteTab.setAttribute('aria-selected', String(!lib));
    libTab.setAttribute('aria-selected', String(lib));
    libView.hidden = !lib;
    if (lib) renderLib();
    try { localStorage.setItem(VIEW_KEY, v); } catch (e) {}
    if (!silent) {
      window.scrollTo(0, 0);
      if (lib) $('topbar').classList.remove('scrolled');
    }
  }
  noteTab.addEventListener('click', function () {
    if (document.body.classList.contains('view-notes')) return;
    setView('notes');
  });
  libTab.addEventListener('click', function () {
    if (document.body.classList.contains('view-library')) return;
    setView('library');
  });

  /* ── 책장 그리기 ── */
  function spineHTML(b) {
    var c = catOf(b);
    var st = statusOf(b);
    var seed = hash(b.id + b.title);
    var title = String(b.title || '');
    var author = String(b.author || '');
    var h = 18 + title.length * 11.2 + (author ? author.length * 7.8 + 7 : 0) + 4 + (seed % 3) * 3;
    h = Math.max(104, Math.min(148, Math.round(h)));
    var shade = c.shades[seed % c.shades.length];
    var label = title + (b.author ? ' · ' + b.author : '') + ' · ' + STATUS[st].label;
    return '<button class="spine is-' + st + '" type="button" data-book="' + esc(b.id) + '" ' +
      'style="--h:' + h + 'px;--spine:' + shade + '" aria-label="' + esc(label) + '">' +
      '<span class="bk-in">' +
        '<span class="bk-t">' + esc(title) + '</span>' +
        (b.author ? '<span class="bk-a">' + esc(b.author) + '</span>' : '') +
      '</span>' +
    '</button>';
  }

  function emptyText(catId) {
    var mine = books.filter(function (b) { return b.cat === catId; });
    if (!mine.length) return '첫 책을 꽂아보세요';
    if (filter === 'reading') return '이 칸엔 읽는 중인 책이 없어요';
    if (filter === 'done') return '이 칸엔 완독한 책이 없어요';
    return '아직 책이 없어요';
  }

  function renderLib() {
    // 필터 칩
    var counts = { all: books.length, reading: 0, done: 0 };
    books.forEach(function (b) { counts[statusOf(b)]++; });
    chipsEl.innerHTML = FILTERS.map(function (f) {
      return '<button class="lib-chip" type="button" data-filter="' + f.id + '" aria-pressed="' + (filter === f.id) + '">' +
        esc(f.label) + ' <span class="n">' + counts[f.id] + '권</span></button>';
    }).join('');

    // 책장 4칸
    shelfEl.innerHTML = CATS.map(function (c) {
      var total = books.filter(function (b) { return b.cat === c.id; }).length;
      var list = books.filter(function (b) {
        return b.cat === c.id && (filter === 'all' || statusOf(b) === filter);
      });
      list.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
      return '<section class="shelf" data-cat="' + c.id + '" aria-label="' + esc(c.name) + ' 칸">' +
        '<div class="shelf-tag"><span class="e" aria-hidden="true">' + c.emoji + '</span>' +
          esc(c.name) + '<span class="c">' + total + '권</span></div>' +
        '<div class="spines">' +
          (list.length
            ? list.map(spineHTML).join('')
            : '<span class="shelf-empty">' + esc(emptyText(c.id)) + '</span>') +
        '</div>' +
      '</section>';
    }).join('');

    footEl.innerHTML = '책 <b>' + books.length + '권</b> · 기억하고 싶은 문장 ' +
      books.reduce(function (n, b) { return n + quotesOf(b).length; }, 0) + '개 · 이 기기에만 저장돼요';
  }

  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.lib-chip');
    if (!b) return;
    filter = b.dataset.filter;
    renderLib();
  });

  shelfEl.addEventListener('click', function (e) {
    var b = e.target.closest('.spine');
    if (!b) return;
    openBook(b.dataset.book);
  });

  /* ── 시트 열고 닫기 ── */
  var bkScrim = $('bkScrim');
  var bkDetail = $('bkDetail');
  var bkForm = $('bkForm');
  var lastFocus = null;

  function showBk(sheet) {
    clearTimeout(sheet._hideTimer);
    lastFocus = document.activeElement;
    if (sheet !== bkDetail && !bkDetail.hidden) hideBk(bkDetail, true);
    if (sheet !== bkForm && !bkForm.hidden) hideBk(bkForm, true);
    sheet.hidden = false;
    bkScrim.hidden = false;
    document.body.classList.add('locked');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        sheet.classList.add('show');
        bkScrim.classList.add('show');
      });
    });
  }
  function hideBk(sheet, silent) {
    if (!sheet || sheet.hidden) return;
    sheet.classList.remove('show');
    clearTimeout(sheet._hideTimer);
    sheet._hideTimer = setTimeout(function () { sheet.hidden = true; }, 280);
    if (silent) return;
    bkScrim.classList.remove('show');
    setTimeout(function () { bkScrim.hidden = true; }, 240);
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function closeBk() {
    hideBk(bkDetail);
    hideBk(bkForm);
  }

  bkScrim.addEventListener('click', closeBk);
  $('bkClose').addEventListener('click', closeBk);
  $('bkFormClose').addEventListener('click', closeBk);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!bkDetail.hidden || !bkForm.hidden) closeBk();
  });

  /* ── 책 상세 ── */
  function openBook(id) {
    if (!bookOf(id)) return;
    currentId = id;
    editQuoteId = null;
    armedDelete = false;
    armedQuote = null;
    renderDetail();
    showBk(bkDetail);
  }

  function renderDetail() {
    var b = bookOf(currentId);
    if (!b) return;
    var c = catOf(b);
    var st = statusOf(b);
    var chip = $('bkChip');
    chip.style.setProperty('--chip-bg', c.soft);
    chip.style.setProperty('--chip-ink', c.ink);
    chip.innerHTML = '<span aria-hidden="true">' + c.emoji + '</span>' + esc(c.name);

    var qs = quotesOf(b);
    var html = '';

    html += '<h2 class="book-title" id="bkTitle">' + esc(b.title) + '</h2>';
    html += '<p class="book-author">' + (b.author ? esc(b.author) : '저자 미상') +
      '<span class="dot-sep">·</span>' + STATUS[st].label +
      (qs.length ? '<span class="dot-sep">·</span>문장 ' + qs.length + '개' : '') + '</p>';

    html += '<div class="bk-status" role="group" aria-label="읽기 상태">' +
      ['reading', 'done'].map(function (k) {
        return '<button class="st-' + k + '" type="button" data-bk-status="' + k + '" aria-pressed="' + (st === k) + '">' +
          '<span class="e" aria-hidden="true">' + STATUS[k].icon + '</span>' + STATUS[k].label + '</button>';
      }).join('') + '</div>';

    html += '<div class="bk-sec-head"><b>기억하고 싶은 문장</b>' +
      (editQuoteId === 'new'
        ? ''
        : '<button class="bk-add" type="button" data-bk="add-quote"><span aria-hidden="true">＋</span> 문장 남기기</button>') +
      '</div>';

    if (editQuoteId === 'new') {
      html += '<div class="quote-edit">' +
        '<textarea id="bkQuoteEdit" placeholder="마음에 남은 문장을 그대로 적어 두세요."></textarea>' +
        '<div class="qe-actions">' +
          '<button class="btn" type="button" data-bk="cancel-quote">취소</button>' +
          '<button class="btn btn-primary" type="button" data-bk="save-quote">저장</button>' +
        '</div></div>';
    }

    if (!qs.length && editQuoteId !== 'new') {
      html += '<p class="quote-empty">밀줄 긋고 싶은 문장이 있으면 여기에 남겨 보세요.<br>' +
        '책장에서 책등을 눌러 언제든 꺼내 볼 수 있어요.</p>';
    }

    qs.forEach(function (q) {
      if (editQuoteId === q.id) {
        html += '<div class="quote-edit">' +
          '<textarea id="bkQuoteEdit" placeholder="문장을 고쳐 주세요.">' + esc(q.text) + '</textarea>' +
          '<div class="qe-actions">' +
            '<button class="btn" type="button" data-bk="cancel-quote">취소</button>' +
            '<button class="btn btn-primary" type="button" data-bk="save-quote" data-q="' + esc(q.id) + '">저장</button>' +
          '</div></div>';
        return;
      }
      html += '<figure class="quote">' +
        '<blockquote>' + nl(q.text) + '</blockquote>' +
        '<div class="quote-act">' +
          '<button type="button" data-bk="edit-quote" data-q="' + esc(q.id) + '">고치기</button>' +
          '<button type="button" data-bk="del-quote" data-q="' + esc(q.id) + '"' +
            (armedQuote === q.id ? ' data-armed="1"' : '') + '>' +
            (armedQuote === q.id ? '정말 지울까요?' : '지우기') + '</button>' +
        '</div>' +
      '</figure>';
    });

    html += '<div class="bk-danger">' +
      (armedDelete
        ? '<div class="bk-confirm"><span class="grow">이 책을 책장에서 뺄까요?</span>' +
          '<button class="btn" type="button" data-bk="cancel-del">취소</button>' +
          '<button class="btn btn-danger" type="button" data-bk="confirm-del">빼기</button></div>'
        : '<button class="btn btn-ghost-danger" type="button" data-bk="del">이 책 책장에서 빼기</button>') +
      '</div>';

    $('bkBody').innerHTML = html;
    $('bkBody').scrollTop = 0;

    if (editQuoteId) {
      var ta = $('bkQuoteEdit');
      if (ta) setTimeout(function () { ta.focus(); }, 260);
    }
  }

  $('bkBody').addEventListener('click', function (e) {
    var b = bookOf(currentId);
    if (!b) return;

    var stBtn = e.target.closest('[data-bk-status]');
    if (stBtn) {
      var next = stBtn.dataset.bkStatus;
      if (!STATUS[next] || statusOf(b) === next) return;
      b.status = next;
      save(STORE, books);
      renderDetail();
      renderLib();
      toast(next === 'done' ? '완독으로 바꿨어요 🎉' : '다시 읽는 중으로 바꿨어요');
      return;
    }

    var btn = e.target.closest('[data-bk]');
    if (!btn) return;
    var act = btn.dataset.bk;

    if (act === 'add-quote') {
      editQuoteId = 'new';
      armedQuote = null;
      renderDetail();
      return;
    }
    if (act === 'edit-quote') {
      editQuoteId = btn.dataset.q;
      armedQuote = null;
      renderDetail();
      return;
    }
    if (act === 'cancel-quote') {
      editQuoteId = null;
      renderDetail();
      return;
    }
    if (act === 'save-quote') {
      var ta = $('bkQuoteEdit');
      var text = ta ? ta.value.replace(/\r\n/g, '\n').trim() : '';
      if (!text) { toast('문장을 적어 주세요', true); if (ta) ta.focus(); return; }
      if (!Array.isArray(b.quotes)) b.quotes = [];
      var editing = btn.dataset.q || (editQuoteId !== 'new' ? editQuoteId : null);
      if (editing) {
        b.quotes.forEach(function (q) { if (q.id === editing) q.text = text; });
      } else {
        b.quotes.push({ id: uid('q'), text: text, at: Date.now() });
      }
      save(STORE, books);
      editQuoteId = null;
      renderDetail();
      renderLib();
      toast('문장을 남겼어요');
      return;
    }
    if (act === 'del-quote') {
      var qid = btn.dataset.q;
      if (armedQuote !== qid) {
        armedQuote = qid;
        renderDetail();
        return;
      }
      b.quotes = quotesOf(b).filter(function (q) { return q.id !== qid; });
      save(STORE, books);
      armedQuote = null;
      renderDetail();
      renderLib();
      toast('문장을 지웠어요');
      return;
    }
    if (act === 'del') {
      armedDelete = true;
      renderDetail();
      return;
    }
    if (act === 'cancel-del') {
      armedDelete = false;
      renderDetail();
      return;
    }
    if (act === 'confirm-del') {
      var title = b.title;
      books = books.filter(function (x) { return x.id !== currentId; });
      save(STORE, books);
      currentId = null;
      armedDelete = false;
      closeBk();
      renderLib();
      toast('“' + title + '” 책을 뺐어요');
    }
  });

  /* ── 책 기록하기 ── */
  var formEl = $('bookForm');

  function renderFormPicks() {
    $('bfCat').innerHTML = CATS.map(function (c) {
      return '<button type="button" role="radio" aria-checked="' + (formCat === c.id) + '" ' +
        'data-fcat="' + c.id + '" style="--c:' + c.ink + '">' +
        '<span aria-hidden="true">' + c.emoji + '</span>' + esc(c.name) + '</button>';
    }).join('');
    $('bfStatus').innerHTML = ['reading', 'done'].map(function (k) {
      return '<button type="button" role="radio" aria-checked="' + (formStatus === k) + '" data-fstatus="' + k + '">' +
        '<span aria-hidden="true">' + STATUS[k].icon + '</span>' + STATUS[k].label + '</button>';
    }).join('');
  }

  $('bfCat').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fcat]');
    if (!b) return;
    formCat = b.dataset.fcat;
    renderFormPicks();
  });
  $('bfStatus').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fstatus]');
    if (!b) return;
    formStatus = b.dataset.fstatus;
    renderFormPicks();
  });

  function openForm() {
    formEl.reset();
    formCat = 'money';
    formStatus = 'reading';
    $('bfTitle').classList.remove('invalid');
    renderFormPicks();
    showBk(bkForm);
    setTimeout(function () { $('bfTitle').focus(); }, 300);
  }
  $('fabBook').addEventListener('click', openForm);

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var titleEl = $('bfTitle');
    var title = titleEl.value.trim();
    if (!title) {
      titleEl.classList.add('invalid');
      titleEl.focus();
      toast('책 제목을 적어 주세요', true);
      return;
    }
    var quoteText = $('bfQuote').value.replace(/\r\n/g, '\n').trim();
    var book = {
      id: uid('bk'),
      title: title,
      author: $('bfAuthor').value.trim(),
      cat: formCat,
      status: formStatus,
      quotes: quoteText ? [{ id: uid('q'), text: quoteText, at: Date.now() }] : [],
      createdAt: Date.now()
    };
    books.push(book);
    var ok = save(STORE, books);
    filter = 'all';
    closeBk();
    renderLib();
    toast(ok ? '책장에 꽂았어요 📚' : '저장 공간이 부족해요', !ok);
    setTimeout(function () {
      var shelf = shelfEl.querySelector('.shelf[data-cat="' + book.cat + '"]');
      if (shelf) shelf.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 300);
  });

  /* ── 토스트 (노트 토스트 재사용) ── */
  var toastTimer = null;
  function toast(msg, isError) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ── 시작 ── */
  renderLib();
  var saved = 'notes';
  try { saved = localStorage.getItem(VIEW_KEY) || 'notes'; } catch (e) {}
  setView(saved === 'library' ? 'library' : 'notes', true);

  window.SENNI_LIBRARY = { open: openBook, render: renderLib };
})();
