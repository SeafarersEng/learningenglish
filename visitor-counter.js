/* =====================================
   MEPT MASTER HUB
   VISITOR COUNTER + SCROLL ANIMATION
===================================== */

(function () {
  'use strict';

  /* ---------- Utility: easeOutQuart ---------- */
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  /* ---------- Utility: format with commas ---------- */
  function formatNumber(n) {
    return Math.floor(n).toLocaleString('en-US');
  }

  /* ---------- Respect reduced motion ---------- */
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ---------- Count-up animation ---------- */
  function animateCount(el) {
    const target = parseInt(el.dataset.count || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = prefersReducedMotion ? 0 : 1800;
    const start = performance.now();

    if (duration === 0) {
      el.textContent = formatNumber(target) + suffix;
      return;
    }

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = easeOutQuart(progress);
      const current = target * eased;

      el.textContent = formatNumber(current) + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = formatNumber(target) + suffix;
      }
    }

    requestAnimationFrame(tick);
  }

  /* ---------- Reveal visitor section on scroll ---------- */
  const section = document.querySelector('.visitors-section');
  const numbers = document.querySelectorAll('.visitor-number');

  if (section && numbers.length) {
    let played = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !played) {
            played = true;
            section.classList.add('revealed');
            numbers.forEach((n) => animateCount(n));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(section);
  }

  /* ---------- Pill count (matches Total Visits) ---------- */
  const totalVisitsEl = document.getElementById('totalVisits');
  const pillCountEl = document.getElementById('pillCount');

  if (totalVisitsEl && pillCountEl) {
    // Watch the totalVisits element and mirror its number into the pill
    const targetTotal = parseInt(totalVisitsEl.dataset.count || '0', 10);

    // Animate pill separately but synchronised with same duration
    if (!prefersReducedMotion) {
      const start = performance.now();
      const duration = 1800;

      function tickPill(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = easeOutQuart(progress);
        pillCountEl.textContent = formatNumber(targetTotal * eased);

        if (progress < 1) {
          requestAnimationFrame(tickPill);
        } else {
          pillCountEl.textContent = formatNumber(targetTotal);
        }
      }

      // Start when section becomes visible
      if (section) {
        const pillObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                requestAnimationFrame(tickPill);
                pillObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.2 }
        );
        pillObserver.observe(section);
      }
    } else {
      pillCountEl.textContent = formatNumber(targetTotal);
    }
  }

  /* ---------- "You are visitor #..." number ---------- */
  const visitorNumberEl = document.getElementById('visitorNumber');

  if (visitorNumberEl) {
    const STORAGE_KEY = 'mept_visitor_id';
    const TOTAL_KEY = 'mept_total_visits';

    let totalVisits = parseInt(localStorage.getItem(TOTAL_KEY) || '128450', 10);
    let myId = localStorage.getItem(STORAGE_KEY);

    // First time → increment + assign an id
    if (!myId) {
      totalVisits += 1;
      myId = String(totalVisits);
      localStorage.setItem(TOTAL_KEY, totalVisits);
      localStorage.setItem(STORAGE_KEY, myId);
    }

    visitorNumberEl.textContent = '#' + formatNumber(parseInt(myId, 10));

    // Keep totalVisits dataset in sync with stored value
    if (totalVisitsEl) {
      totalVisitsEl.dataset.count = String(totalVisits);
    }
  }

  /* ---------- Fallback: if reduced motion, reveal instantly ---------- */
  if (prefersReducedMotion && section) {
    section.classList.add('revealed');
  }

})();
