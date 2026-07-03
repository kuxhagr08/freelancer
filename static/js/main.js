/**
 * KuxhWeb — Main JavaScript
 * All tools fully functional with smooth transitions.
 * Features: Page Loader, Scroll Progress, Custom Cursor, Navbar Scroll,
 *           Smooth Scroll, Reveal Animations, Counter, Cost Estimator,
 *           Portfolio Filter, 3D Tilt Card, Typing Effect, Toast System,
 *           Back to Top, Contact Form with real feedback.
 */

// =============================================
// UTILITY: TOAST NOTIFICATION SYSTEM
// =============================================
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

document.addEventListener('DOMContentLoaded', () => {

  // =============================================
  // 1. PAGE LOADER — Smooth fade out on load
  // =============================================
  const loader = document.getElementById('page-loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('hidden');
        showToast('Welcome to KuxhWeb! 🚀', 'success', 3000);
      }, 1900);
    });
    // Fallback in case load takes too long
    setTimeout(() => loader.classList.add('hidden'), 3500);
  }

  // =============================================
  // 2. SCROLL PROGRESS BAR — Top of page
  // =============================================
  const progressBar = document.createElement('div');
  progressBar.id = 'scroll-progress';
  document.body.prepend(progressBar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }, { passive: true });

  // =============================================
  // 3. CUSTOM CURSOR — With magnetic effect
  // =============================================
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let fx = 0, fy = 0, mx = 0, my = 0;

  if (cursor && follower) {
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = e.clientX + 'px';
      cursor.style.top  = e.clientY + 'px';
    });

    function moveFollower() {
      fx += (mx - fx - 18) * 0.1;
      fy += (my - fy - 18) * 0.1;
      follower.style.left = fx + 'px';
      follower.style.top  = fy + 'px';
      requestAnimationFrame(moveFollower);
    }
    moveFollower();

    // Cursor grow on interactive elements
    document.querySelectorAll('a, button, .service-card, .portfolio-item, .filter-tab, select, input, textarea').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.transform = 'scale(2.5)';
        follower.style.transform = 'scale(1.6)';
        follower.style.borderColor = 'var(--primary)';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.transform = 'scale(1)';
        follower.style.transform = 'scale(1)';
        follower.style.borderColor = 'var(--primary-light)';
      });
    });
  }

  // =============================================
  // 4. NAVBAR — Scroll & active link highlight
  // =============================================
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  // =============================================
  // 5. SMOOTH SCROLL — All anchor links
  // =============================================
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // =============================================
  // 6. SCROLL REVEAL — Staggered animations
  // =============================================
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 90);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  // =============================================
  // 7. COUNTER ANIMATION — Stats numbers
  // =============================================
  const counters = document.querySelectorAll('.stat-num[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.count);
        let current  = 0;
        const step   = Math.ceil(target / 60);
        const timer  = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          el.textContent = current + '+';
        }, 25);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  // =============================================
  // 8. TYPING EFFECT — Hero title cycles text
  // =============================================
  const typingTarget = document.getElementById('typing-text');
  if (typingTarget) {
    const phrases = [
      'Extraordinary', 'Stunning', 'Premium', 'Dynamic', 'Viral'
    ];
    let phraseIdx = 0, charIdx = 0, isDeleting = false;
    typingTarget.classList.add('typing-cursor');

    function typeLoop() {
      const phrase = phrases[phraseIdx];
      if (isDeleting) {
        typingTarget.textContent = phrase.substring(0, --charIdx);
      } else {
        typingTarget.textContent = phrase.substring(0, ++charIdx);
      }
      let delay = isDeleting ? 60 : 100;
      if (!isDeleting && charIdx === phrase.length) {
        delay = 2000; isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay = 400;
      }
      setTimeout(typeLoop, delay);
    }
    setTimeout(typeLoop, 2000);
  }

  // =============================================
  // 9. INTERACTIVE COST ESTIMATOR (INR)
  // =============================================
  const typeSelect    = document.getElementById('site-type');
  const designSelect  = document.getElementById('design-level');
  const pageSlider    = document.getElementById('page-count');
  const pageVal       = document.getElementById('page-count-val');
  const extrasSelect  = document.getElementById('extras');
  const finalPrice    = document.getElementById('final-price');
  const deliveryTime  = document.getElementById('delivery-time');

  function calculatePrice() {
    if (!typeSelect) return;
    const base       = parseFloat(typeSelect.value);
    const multiplier = parseFloat(designSelect.value);
    const pages      = parseInt(pageSlider.value);
    const extras     = parseFloat(extrasSelect.value);
    const totalUSD   = (base * multiplier) + (pages * 50) + extras;
    const totalINR   = Math.round(totalUSD * 83);

    finalPrice.textContent = '₹' + totalINR.toLocaleString('en-IN');

    let weeks = '1–2 weeks';
    if      (totalUSD > 3000) weeks = '6–10 weeks';
    else if (totalUSD > 1500) weeks = '4–6 weeks';
    else if (totalUSD > 800)  weeks = '2–4 weeks';
    if (deliveryTime) deliveryTime.textContent = weeks;

    // Bounce animation on price change
    finalPrice.style.transition = 'transform 0.2s';
    finalPrice.style.transform  = 'scale(1.1)';
    setTimeout(() => finalPrice.style.transform = 'scale(1)', 200);
  }

  if (typeSelect) {
    typeSelect.addEventListener('change', calculatePrice);
    designSelect.addEventListener('change', calculatePrice);
    extrasSelect.addEventListener('change', calculatePrice);
    pageSlider.addEventListener('input', (e) => {
      pageVal.textContent = e.target.value + ' Pages';
      calculatePrice();
    });
    calculatePrice();
  }

  // Discuss button → scroll to contact + pre-fill
  const discussBtn = document.getElementById('discuss-btn');
  if (discussBtn) {
    discussBtn.addEventListener('click', () => {
      const priceText = finalPrice ? finalPrice.textContent : '';
      const typeText  = typeSelect ? typeSelect.options[typeSelect.selectedIndex].text.split('(')[0].trim() : '';
      const projectType = document.getElementById('project-type');
      if (projectType) projectType.value = `${typeText} — Estimated: ${priceText}`;
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      showToast(`Estimate (${priceText}) copied to form! ✨`, 'info');
    });
  }

  // =============================================
  // 10. PORTFOLIO FILTER — Smooth fade transition
  // =============================================
  const filterTabs     = document.querySelectorAll('.filter-tab');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      portfolioItems.forEach((item, i) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.style.transition = `all 0.35s ease ${i * 0.05}s`;
        item.style.opacity    = match ? '1' : '0.2';
        item.style.transform  = match ? 'scale(1)' : 'scale(0.94)';
        item.style.pointerEvents = match ? 'auto' : 'none';
      });
    });
  });

  // =============================================
  // 11. 3D TILT CARD — Mouse parallax
  // =============================================
  const tiltCard = document.getElementById('tilt-card');
  if (tiltCard) {
    tiltCard.style.transition = 'transform 0.1s ease';

    tiltCard.addEventListener('mousemove', (e) => {
      const rect    = tiltCard.getBoundingClientRect();
      const x       = e.clientX - rect.left - rect.width / 2;
      const y       = e.clientY - rect.top  - rect.height / 2;
      const rotateX = (-y / rect.height) * 16;
      const rotateY =  (x / rect.width)  * 16;
      tiltCard.style.transition = 'transform 0.05s ease';
      tiltCard.style.transform  = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });

    tiltCard.addEventListener('mouseleave', () => {
      tiltCard.style.transition = 'transform 0.6s cubic-bezier(0.23,1,0.32,1)';
      tiltCard.style.transform  = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
    });
  }

  // =============================================
  // 12. BACK TO TOP BUTTON
  // =============================================
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =============================================
  // 13. CONTACT FORM — With Django AJAX + Toast
  // =============================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btn  = contactForm.querySelector('.btn-submit');
      const name = document.getElementById('client-name')?.value?.trim();
      const email= document.getElementById('client-email')?.value?.trim();
      const projectType = document.getElementById('project-type')?.value?.trim();
      const message = document.getElementById('client-msg')?.value?.trim();

      if (!name || !email || !message) {
        showToast('Please fill in name, email, and message fields!', 'error');
        return;
      }

      const originalText  = btn.textContent;
      btn.textContent     = '⏳ Sending...';
      btn.disabled        = true;
      btn.style.opacity   = '0.8';

      // Helper to get CSRF token
      function getCsrfToken() {
        const name = 'csrftoken';
        const cookies = document.cookie.split(';');
        for (let c of cookies) {
          const [k, v] = c.trim().split('=');
          if (k === name) return decodeURIComponent(v);
        }
        return '';
      }

      try {
        const response = await fetch('/api/leads/submit/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCsrfToken()
          },
          body: JSON.stringify({
            name: name,
            email: email,
            project_type: projectType,
            message: message
          })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          btn.textContent    = '✅ Message Sent!';
          btn.style.background = '#10b981';
          btn.style.opacity  = '1';
          showToast(`Thanks ${name}! Your request has been saved. 🚀`, 'success', 4500);
          contactForm.reset();
        } else {
          throw new Error(data.error || 'Server error occurred');
        }
      } catch (err) {
        btn.textContent = '❌ Failed to send';
        btn.style.background = '#ef4444';
        btn.style.opacity = '1';
        showToast(err.message || 'Something went wrong. Please try again.', 'error', 4500);
      } finally {
        setTimeout(() => {
          btn.textContent      = originalText;
          btn.style.background = '';
          btn.style.opacity  = '1';
          btn.disabled         = false;
        }, 4000);
      }
    });
  }


  // =============================================
  // 14. EMAIL COPY TO CLIPBOARD
  // =============================================
  const emailBtn = document.getElementById('email-btn');
  if (emailBtn) {
    emailBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText('kuxhagr08@gmail.com').then(() => {
        showToast('📋 Email copied to clipboard!', 'success');
      }).catch(() => {
        window.location.href = 'mailto:kuxhagr08@gmail.com';
      });
    });
  }

  // =============================================
  // 15. TELEGRAM FLOAT — Show after 5s delay
  // =============================================
  const tgFloat = document.getElementById('telegram-float');
  if (tgFloat) {
    tgFloat.style.opacity = '0';
    tgFloat.style.transform = 'scale(0)';
    tgFloat.style.transition = 'all 0.5s cubic-bezier(0.23,1,0.32,1)';
    setTimeout(() => {
      tgFloat.style.opacity   = '1';
      tgFloat.style.transform = 'scale(1)';
    }, 5000);
  }


});
