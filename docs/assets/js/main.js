console.log('=== main.js', window.location.pathname);

function updateBoilerplate(e) {
  console.log('=== e', e.value);
  const boilerPlate = e.value;
  const [uiString, serverString, stateString] = boilerPlate.split('-');
  uiImg.src = `/assets/img/brands/ui/${uiString}.png`;
  serverImg.src = `/assets/img/brands/server/${serverString}.png`;
  stateImg.src = `/assets/img/brands/state/${stateString}.png`;
  codeBox.innerHTML = `npx elegant ${e.value}`;
  demoLink.href = `./demos/${e.value}`;
  storybookLink.href = `./demos/storybooks/${e.value}`;
}

if (window.location.pathname === '/') {
  var textArray = [
    "Context Engineered",
    "SDLC Harnessed",
    "UI UX Oriented",
    "Framework Agnostic",
    "Atomic Design Ready",
    "Modular",
    "Scalable",
    "Fully Test Covered",
    "Development Savvy",
    "Storybook Enabled",
    "Performance Oriented",
    "PWA Ready",
    "Microfrontend Ready",
  ];
  var text = textArray[0];

  var chars = text.split("");
  var container = document.getElementById("container");

  var i = 0;
  var x = 1;

  setInterval(function () {
    if (container) {
      if (i < chars.length) {
        container.innerHTML += chars[i++];
      } else if (i < chars.length + 10) {
        i++;
      } else if (i < chars.length + 20) {
        container.classList.add("type-clear");
        i++;
      } else if (i < chars.length + 25) {
        container.innerHTML = "&nbsp;";
        i++;
      } else {
        container.innerHTML = "&nbsp;";
        if (x >= textArray.length) {
          x = 0;
        }
        text = textArray[x++];
        chars = text.split("");
        container.classList.remove("type-clear");
        i = 0;
      }
    }
  }, 100);

  // Demo Selection component
  var demos = [
    'chota-react-saga',
    'chota-angular-ngrx',
    'chota-react-redux',
    'chota-react-rtk',
    'chota-react-zustand',
    'chota-vue-pinia',
    'chota-wc-saga',
    'stencil-wc-saga',
  ];

  const buildOption = (label, value) => `<option value="${value}">${label}</option>`;
  const buildOptions = (options) => options.map(option => buildOption(option, option)).toString();
  const buildselectBoilerplate = () => {
    const optionHtml = buildOptions(demos);
    selectBoilerplate.innerHTML = optionHtml;
  };

  buildselectBoilerplate();
}

// Code tabs: one tab per label paragraph in a .code-tabs block, holding every
// code block up to the next label (Angular often needs two). kramdown leaves an
// empty <p> at each end of the block, so only paragraphs with text are labels.
// Without JavaScript the block stays a plain list of labelled examples.
document.querySelectorAll('.code-tabs').forEach((block, blockIndex) => {
  const groups = [];
  [...block.children].forEach((node) => {
    const label = node.textContent.trim();
    if (node.localName !== 'p') {
      if (groups.length) groups[groups.length - 1].nodes.push(node);
    } else if (label) {
      groups.push({ label, nodes: [] });
    }
  });
  if (groups.length < 2) return;

  const list = document.createElement('div');
  list.className = 'code-tabs__list';
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Framework');

  const tabs = groups.map(({ label }, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'code-tabs__tab';
    tab.id = `code-tab-${blockIndex}-${i}`;
    tab.textContent = label;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `code-panel-${blockIndex}-${i}`);
    list.appendChild(tab);
    return tab;
  });
  const panels = groups.map(({ nodes }, i) => {
    const panel = document.createElement('div');
    panel.className = 'code-tabs__panel';
    panel.id = `code-panel-${blockIndex}-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabs[i].id);
    panel.append(...nodes);
    return panel;
  });

  const select = (index) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  };
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  list.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length;
    select(next);
    tabs[next].focus();
  });

  block.replaceChildren(list, ...panels);
  select(0);
});

// A long path in the text breaks after a slash, and a very long file name before
// its first dot, never in the middle of a word.
document.querySelectorAll('p code, li code, td code').forEach((code) => {
  if (code.children.length || code.textContent.length < 16 || code.closest('pre')) return;
  const parts = code.textContent.match(/[^/]*\/|[^/]+$/g).flatMap((part) => {
    const dot = part.indexOf('.');
    return part.length > 20 && dot > 0 && /^[\w.-]+$/.test(part) ? [part.slice(0, dot), part.slice(dot)] : [part];
  });
  code.replaceChildren(...parts.flatMap((part, i) => (i ? [document.createElement('wbr'), part] : [part])));
});

// A short name in a sentence stays in one piece. Browsers break at a hyphen,
// which turns `var(--color-primary)` into two chips.
document.querySelectorAll('p code, li code').forEach((code) => {
  // On the narrowest phones a quiz option has room for fewer characters.
  const room = window.innerWidth < 360 ? 18 : 24;
  if (code.textContent.length <= room && !code.closest('pre')) code.style.whiteSpace = 'nowrap';
});

// The same in a table, where a cell is narrower. `?show=...` broke after the `?`.
document.querySelectorAll('td code').forEach((code) => {
  if (/^\S{1,20}$/.test(code.textContent) && !code.textContent.includes('/')) code.style.whiteSpace = 'nowrap';
});

// Mobile menu: the hamburger opens and closes the nav column on phones.
// Escape, a click outside the nav, or following a link all close it.
(() => {
  const nav = document.querySelector('.site-nav');
  const toggle = nav && nav.querySelector('[data-nav-toggle]');
  const menu = nav && nav.querySelector('[data-nav-menu]');
  if (!nav || !toggle || !menu) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => {
    setOpen(!nav.classList.contains('is-open'));
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target)) setOpen(false);
  });
})();

// Nav dropdowns (the "Learn" menu): click toggles open/closed via [data-open];
// hover and keyboard focus open it on desktop (CSS). An outside click or Escape
// closes any open one. On phones the same click expands it inline in the column.
(() => {
  const dropdowns = document.querySelectorAll('.site-nav [data-dropdown]');
  if (!dropdowns.length) return;

  const close = (dropdown) => {
    dropdown.removeAttribute('data-open');
    const toggle = dropdown.querySelector('[data-dropdown-toggle]');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  };
  const closeAll = (except) => dropdowns.forEach((d) => { if (d !== except) close(d); });

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector('[data-dropdown-toggle]');
    if (!toggle) return;
    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      const isOpen = dropdown.hasAttribute('data-open');
      closeAll(dropdown);
      if (isOpen) {
        close(dropdown);
      } else {
        dropdown.setAttribute('data-open', '');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-nav [data-dropdown]')) closeAll(null);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll(null);
  });
})();

// Scroll behaviour: non-home pages only — hide title, enlarge logo on scroll
if (window.location.pathname !== '/') {
  const siteNav = document.querySelector('.site-nav');
  let ticking = false;

  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 10) {
          siteNav.classList.add('scrolled');
        } else {
          siteNav.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

// Add copy buttons to code blocks
document.querySelectorAll('.highlight > .highlight').forEach((block) => {
  // Skip if already has a copy button
  if (block.querySelector('.copy-btn')) return;
  
  const copyBtn = document.createElement('button');
  copyBtn.className = 'copy-btn';
  copyBtn.textContent = 'Copy';
  
  copyBtn.addEventListener('click', () => {
    const code = block.querySelector('code');
    const text = code ? code.textContent : block.querySelector('pre').textContent;
    
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = 'Copied!';
      copyBtn.classList.add('copied');
      
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 2000);
    }).catch((err) => {
      console.error('Failed to copy:', err);
    });
  });
  
  block.appendChild(copyBtn);
});
// Skill alert: copy the `npx skills add ...` install command.
document.querySelectorAll('.skill-alert__copy').forEach((btn) => {
  const status = btn.parentElement.querySelector('.skill-alert__status');

  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(btn.dataset.copy).then(() => {
      btn.classList.add('copied');
      if (status) status.textContent = 'Copied';

      setTimeout(() => {
        btn.classList.remove('copied');
        if (status) status.textContent = '';
      }, 2000);
    }).catch((err) => {
      console.error('Failed to copy:', err);
    });
  });
});

// Term pages: once the h1 has scrolled up behind the site header, the skill row
// docks there and carries the title. skill-alert.scss limits this to desktop.
document.querySelectorAll('.skill-alert--sticky').forEach((row) => {
  const heading = document.querySelector('main h1');
  const header = document.querySelector('.page-header-fixed');
  if (!heading || !header || !('IntersectionObserver' in window)) return;

  row.querySelector('.skill-alert__title').textContent = heading.textContent.trim();

  // The huge bottom margin counts a heading still below the screen as visible,
  // so only one that has gone past the top docks the row.
  new IntersectionObserver(([entry]) => {
    row.style.top = `${header.offsetHeight}px`;
    row.classList.toggle('is-docked', !entry.isIntersecting);
  }, { rootMargin: `-${header.offsetHeight}px 0px 1000000px 0px` }).observe(heading);
});

// MCQ quiz: on submit, mark the chosen option, reveal the correct answer + explanation.
document.querySelectorAll('.quiz-mcq').forEach((form) => {
  const result = form.querySelector('.quiz-mcq__result');
  const verdict = form.querySelector('.quiz-mcq__verdict');
  const radios = form.querySelectorAll('input[type="radio"]');
  const answer = form.querySelectorAll('.quiz-mcq__correct-line, .quiz-mcq__explanation');
  const submitBtn = form.querySelector('.quiz-mcq__submit');
  const resetBtn = form.querySelector('.quiz-mcq__reset');
  const correct = (form.dataset.correct || '').trim().toUpperCase();

  const clearState = () => {
    form.classList.remove('quiz-mcq--correct', 'quiz-mcq--incorrect');
    form.removeAttribute('data-answered');
    radios.forEach((radio) => { radio.disabled = false; });
    form.querySelectorAll('.quiz-mcq__option').forEach((o) => o.removeAttribute('data-state'));
    if (result) result.hidden = true;
    if (resetBtn) resetBtn.hidden = true;
    if (submitBtn) submitBtn.hidden = false;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const chosen = form.querySelector('input[type="radio"]:checked');
    // The same box holds the reminder below, so the answer in it waits for a choice.
    answer.forEach((part) => { part.hidden = !chosen; });
    if (!chosen) {
      if (verdict) verdict.textContent = 'Please select an answer first.';
      if (result) result.hidden = false;
      return;
    }
    const picked = chosen.value.toUpperCase();
    const isRight = picked === correct;
    form.dataset.answered = 'true';
    // Locked until "Try again", or the marks no longer match the choice.
    radios.forEach((radio) => { radio.disabled = radio !== chosen; });
    form.classList.toggle('quiz-mcq--correct', isRight);
    form.classList.toggle('quiz-mcq--incorrect', !isRight);
    form.querySelectorAll('.quiz-mcq__option').forEach((label) => {
      const input = label.querySelector('input[type="radio"]');
      if (!input) return;
      const value = input.value.toUpperCase();
      if (value === picked) label.dataset.state = 'selected';
      if (!isRight && value === correct) label.dataset.state = 'answer';
    });
    if (verdict) verdict.textContent = isRight ? 'Correct!' : 'Not quite.';
    if (result) result.hidden = false;
    if (resetBtn) resetBtn.hidden = false;
  });

  // Choosing an option is what the reminder asked for, so it goes away.
  form.addEventListener('change', () => {
    if (result && !form.dataset.answered) result.hidden = true;
  });

  form.addEventListener('reset', () => {
    // allow the native reset to clear the radio selection first, then wipe state
    setTimeout(clearState, 0);
  });
});
