(() => {
  const ACCESS_CODE = '5544';
  const TOTAL_FORMATIONS = 15;

  const STORAGE_KEYS = {
    unlocked: 'brvm_unlocked',
    completedFormations: 'brvm_completed_formations',
    quizScores: 'brvm_quiz_scores'
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function safeParse(json, fallback) {
    try {
      const parsed = JSON.parse(json);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function getCompletedSet() {
    const arr = safeParse(localStorage.getItem(STORAGE_KEYS.completedFormations), []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function setCompletedSet(set) {
    localStorage.setItem(STORAGE_KEYS.completedFormations, JSON.stringify(Array.from(set)));
  }

  function getQuizScores() {
    const obj = safeParse(localStorage.getItem(STORAGE_KEYS.quizScores), {});
    return (obj && typeof obj === 'object') ? obj : {};
  }

  function setQuizScores(obj) {
    localStorage.setItem(STORAGE_KEYS.quizScores, JSON.stringify(obj));
  }

  function computeAverageScore(scoresObj) {
    const values = Object.values(scoresObj)
      .map((v) => Number(v))
      .filter((n) => Number.isFinite(n));

    if (values.length === 0) return 0;
    const sum = values.reduce((a, b) => a + b, 0);
    return Math.round(sum / values.length);
  }

  function formationsData() {
    return [
      { id: 1, title: "C’est quoi la BRVM ?", level: "Débutant", pdf: "BRVM_Formation1_CestQuoiLaBRVM.pdf" },
      { id: 2, title: "Les 8 pays de l’UEMOA", level: "Débutant", pdf: "BRVM_Formation2_Les8Pays.pdf" },
      { id: 3, title: "Acteurs & fonctionnement du marché", level: "Débutant", pdf: "BRVM_Formation2_Les8Pays.pdf" },
      { id: 4, title: "Comment acheter une action", level: "Intermédiaire", pdf: "BRVM_Formation4_CommentAcheterUneAction.pdf" },
      { id: 5, title: "Comprendre un dividende", level: "Débutant", pdf: "BRVM_Formation5_ComprendreUnDividende.pdf" },
      { id: 6, title: "Lire une cotation", level: "Intermédiaire", pdf: "BRVM_Formation6_LireUneCotation.pdf" },
      { id: 7, title: "Les indices BRVM", level: "Intermédiaire", pdf: "BRVM_Formation7_LesIndices.pdf" },
      { id: 8, title: "Analyse fondamentale", level: "Intermédiaire", pdf: "BRVM_Formation8_AnalyseFondamentale.pdf" },
      { id: 9, title: "Analyse technique", level: "Intermédiaire", pdf: "BRVM_Formation9_AnalyseTechnique.pdf" },
      { id: 10, title: "Gestion des risques", level: "Avancé", pdf: "BRVM_Formation10_GestionDesRisques.pdf" },
      { id: 11, title: "Introduction aux IPO", level: "Intermédiaire", pdf: "BRVM_Formation11_IntroductionIPO.pdf" },
      { id: 12, title: "Lire des rapports financiers", level: "Avancé", pdf: "BRVM_Formation12_RapportsFinanciers.pdf" },
      { id: 13, title: "Stratégies d’investissement BRVM", level: "Avancé", pdf: "Formation13_Strategies_Investissement_BRVM.pdf" },
      { id: 14, title: "Fiscalité des investissements (CI)", level: "Avancé", pdf: "Formation14_Fiscalite_Investissements_CI.pdf" },
      { id: 15, title: "Simulateur d’investissement", level: "Intermédiaire", pdf: "Formation15_Simulateur_Investissement_BRVM.pdf" }
    ];
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function formationCardHtml(item, completedSet, scoresObj) {
    const done = completedSet.has(item.id);
    const score = Number(scoresObj[item.id]);
    const scoreText = Number.isFinite(score) ? `${score}%` : '—';

    // Système de turnstile : vérifier si la formation précédente est terminée
    const isLocked = item.id > 1 && !completedSet.has(item.id - 1);
    const isCurrent = !isLocked && !done;

    let badge, buttonsHtml, cardClass = '';

    if (isLocked) {
      badge = `<span class="course-badge" style="background: var(--danger); border-color: var(--danger);"><i class="fa-solid fa-lock me-2"></i>Verrouillée</span>`;
      buttonsHtml = `
        <button class="btn btn-sm btn-outline-light rounded-pill" disabled>
          <i class="fa-solid fa-lock me-2"></i>
          Termine la formation ${item.id - 1} d'abord
        </button>
      `;
      cardClass = 'opacity-50';
    } else if (done) {
      badge = `<span class="course-badge"><i class="fa-solid fa-check me-2"></i>Terminée</span>`;
      buttonsHtml = `
        <a class="btn btn-sm btn-outline-info rounded-pill" href="${encodeURI(item.pdf)}" target="_blank" rel="noopener">
          <i class="fa-solid fa-file-pdf me-2"></i>
          Voir le PDF
        </a>
        <button class="btn btn-sm btn-outline-secondary rounded-pill" disabled>
          <i class="fa-solid fa-video me-2"></i>
          Vidéo (Indisponible)
        </button>
        <a class="btn btn-sm btn-outline-light rounded-pill" href="quiz1.html?id=${encodeURIComponent(item.id)}">
          <i class="fa-solid fa-redo me-2"></i>
          Refaire le Quiz
        </a>
        <a class="btn btn-sm btn-outline-light rounded-pill" href="formation1.html?id=${encodeURIComponent(item.id)}">
          <i class="fa-solid fa-book-open me-2"></i>
          Détails
        </a>
      `;
    } else {
      badge = `<span class="course-badge" style="background: rgba(42,168,255,.10); border-color: rgba(42,168,255,.22); color: rgba(42,168,255,.95)"><i class="fa-solid fa-circle-play me-2"></i>À faire</span>`;
      buttonsHtml = `
        <a class="btn btn-sm btn-outline-info rounded-pill" href="${encodeURI(item.pdf)}" target="_blank" rel="noopener">
          <i class="fa-solid fa-file-pdf me-2"></i>
          Voir le PDF
        </a>
        <button class="btn btn-sm btn-outline-secondary rounded-pill" disabled>
          <i class="fa-solid fa-video me-2"></i>
          Vidéo (Indisponible)
        </button>
        <a class="btn btn-sm btn-primary rounded-pill" href="quiz1.html?id=${encodeURIComponent(item.id)}">
          <i class="fa-solid fa-pen-to-square me-2"></i>
          Faire le Quiz
        </a>
        <a class="btn btn-sm btn-outline-light rounded-pill" href="formation1.html?id=${encodeURIComponent(item.id)}">
          <i class="fa-solid fa-book-open me-2"></i>
          Détails
        </a>
      `;
    }

    return `
      <div class="col-12 col-md-6 col-lg-4">
        <div class="course-card card p-3 h-100 reveal ${cardClass}">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div>
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="pill">#${item.id}</span>
                ${badge}
              </div>
              <div class="h5 fw-semibold mb-1">${escapeHtml(item.title)}</div>
              <div class="course-meta">Niveau : ${escapeHtml(item.level)} • Score : <span class="text-info">${scoreText}</span></div>
              ${isLocked ? '<div class="text-danger small mt-2"><i class="fa-solid fa-lock me-1"></i>Formation précédente requise</div>' : ''}
            </div>
            <div class="stat-icon" style="width:42px; height:42px; border-radius:14px;"><i class="fa-solid fa-chart-simple"></i></div>
          </div>

          <div class="mt-3 d-flex flex-wrap gap-2">
            ${buttonsHtml}
          </div>
        </div>
      </div>
    `;
  }

  // Système de turnstile - vérification d'accès
  function canAccessFormation(formationId) {
    if (formationId === 1) return true; // La première formation est toujours accessible
    
    const completed = getCompletedSet();
    return completed.has(formationId - 1);
  }

  function checkFormationAccess(formationId) {
    if (!canAccessFormation(formationId)) {
      const completed = getCompletedSet();
      const lastCompleted = Math.max(...Array.from(completed), 0);
      const nextFormation = lastCompleted + 1;
      
      alert(`Accès refusé !\n\nTu dois terminer la formation ${formationId - 1} avant de pouvoir accéder à la formation ${formationId}.\n\nProchaine formation disponible : #${nextFormation}`);
      
      // Rediriger vers la formation disponible
      location.href = `quiz1.html?id=${nextFormation}`;
      return false;
    }
    return true;
  }
    function renderFormationsGrid() {
    const grid = $('#formationsGrid');
    if (!grid) return;

    const completed = getCompletedSet();
    const scores = getQuizScores();

    const html = formationsData().map((item) => formationCardHtml(item, completed, scores)).join('');
    grid.innerHTML = html;
  }

  function renderDashboard() {
    const completed = getCompletedSet();
    const scores = getQuizScores();
    const avg = computeAverageScore(scores);

    const completedCount = completed.size;
    const goalPct = Math.round((completedCount / TOTAL_FORMATIONS) * 100);

    const c1 = $('#completedCount');
    const c2 = $('#avgScore');
    const c3 = $('#goalPct');

    if (c1) c1.textContent = String(completedCount);
    if (c2) c2.textContent = `${avg}%`;
    if (c3) c3.textContent = String(goalPct);

    // Rediriger vers les félicitations si toutes les formations sont terminées
    if (completedCount >= TOTAL_FORMATIONS) {
      // Vérifier si on n'est pas déjà sur la page de félicitations
      if (!location.pathname.includes('felicitations.html') && !location.pathname.includes('formation-expert')) {
        setTimeout(() => {
          if (confirm('🎉 FÉLICITATIONS !\n\nTu as terminé toutes les formations BRVM !\n\nVeux-tu accéder aux formations expertes ?')) {
            location.href = 'felicitations.html';
          }
        }, 1000);
      }
    }

    const hCompleted = $('#heroCompleted');
    const hAvg = $('#heroAvgScore');
    const hProgress = $('#heroProgress');

    if (hCompleted) hCompleted.textContent = String(completedCount);
    if (hAvg) hAvg.textContent = `${avg}%`;
    if (hProgress) hProgress.style.width = `${goalPct}%`;
  }

  function initRevealAnimations() {
    const items = $$('.reveal');
    if (items.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((el) => io.observe(el));
  }

  function showUnlockedApp() {
    const lock = $('#lockScreen');
    const app = $('#appRoot');

    if (lock) lock.classList.add('d-none');
    if (app) app.classList.remove('d-none');

    renderFormationsGrid();
    renderDashboard();
    initRevealAnimations();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function setupLockScreen() {
    const unlockBtn = $('#unlockBtn');
    const accessInput = $('#accessCode');
    const message = $('#lockMessage');
    const keypad = $('#keypad');

    function setMessage(type, text) {
      if (!message) return;
      const cls = type === 'danger' ? 'danger' : 'success';
      message.innerHTML = `<div class="alert-inline ${cls}">${escapeHtml(text)}</div>`;
    }

    function attemptUnlock() {
      const code = String(accessInput?.value ?? '').trim();
      if (code !== ACCESS_CODE) {
        setMessage('danger', 'Code incorrect');
        if (accessInput) {
          accessInput.value = '';
          accessInput.focus();
        }
        return;
      }

      localStorage.setItem(STORAGE_KEYS.unlocked, '1');
      setMessage('success', 'Accès autorisé');
      setTimeout(showUnlockedApp, 250);
    }

    unlockBtn?.addEventListener('click', attemptUnlock);
    accessInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') attemptUnlock();
    });

    keypad?.addEventListener('click', (e) => {
      const target = e.target?.closest?.('[data-key],[data-action]');
      if (!target) return;

      if (!accessInput) return;

      const key = target.getAttribute('data-key');
      const action = target.getAttribute('data-action');

      if (key !== null && key !== undefined) {
        if (accessInput.value.length < 10) {
          accessInput.value += String(key);
        }
        accessInput.focus();
        return;
      }

      if (action === 'clear') {
        accessInput.value = '';
        accessInput.focus();
        return;
      }

      if (action === 'backspace') {
        accessInput.value = accessInput.value.slice(0, -1);
        accessInput.focus();
      }
    });

    accessInput?.focus();

    const alreadyUnlocked = localStorage.getItem(STORAGE_KEYS.unlocked) === '1';
    if (alreadyUnlocked) {
      showUnlockedApp();
    }
  }

  function setupResetButton() {
    const btn = $('#resetProgressBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.completedFormations);
      localStorage.removeItem(STORAGE_KEYS.quizScores);

      renderFormationsGrid();
      renderDashboard();
      initRevealAnimations();
    });
  }

  function setupLogoutButton() {
    const btn = $('#logoutBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.unlocked);
      location.reload();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body?.dataset?.page;

    if (page === 'home') {
      setupLockScreen();
      setupResetButton();
      setupLogoutButton();
    }

    // Pages secondaires (formation/quiz) utilisent aussi cette data via window.BRVM11
    // pour éviter de dupliquer inutilement.
    window.BRVM11 = {
      formationsData,
      getCompletedSet,
      setCompletedSet,
      getQuizScores,
      setQuizScores,
      computeAverageScore,
      escapeHtml,
      TOTAL_FORMATIONS
    };
  });
})();
