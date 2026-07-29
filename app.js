document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initCategoryFilters();
  initStatsFlip();
  initTestimonialsCarousel();
  initScrollAnimations();
});

/* ── NAVBAR SCROLL LOGIC & MOBILE MENU ── */
function initNavbar() {
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // Mobile navigation drawer toggle (if hamburger exists)
  const mobileToggle = document.querySelector(".mobile-nav-toggle");
  const navMenu = document.querySelector(".nav-menu");
  
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener("click", () => {
      navMenu.classList.toggle("mobile-active");
      const isActive = navMenu.classList.contains("mobile-active");
      mobileToggle.innerHTML = isActive ? "&#x2715;" : "&#x2630;";
    });
  }
}

/* ── INTERACTIVE CATEGORY FILTERING FOR AGENTS ── */
function initCategoryFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const grids = document.querySelectorAll(".agents-grid");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetCat = btn.getAttribute("data-cat");

      // Set active button
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      // Switch active grid
      grids.forEach(grid => {
        grid.classList.remove("active");
        if (grid.getAttribute("data-category") === targetCat) {
          grid.classList.add("active");
          
          // Re-trigger scale animation on the new cards
          const cards = grid.querySelectorAll(".agent-card");
          cards.forEach((card, index) => {
            // Force redraw/reflow
            card.style.animation = 'none';
            card.offsetHeight; /* trigger reflow */
            card.style.animation = "";
            card.style.animationDelay = `${index * 0.1}s`;
          });
        }
      });
    });
  });
}

/* ── ROLL STATS DIGITAL COUNTERS ── */
function initStatsFlip() {
  const counters = document.querySelectorAll("[data-tadic-flip]");
  
  counters.forEach(el => {
    const text = el.getAttribute("data-tadic-flip") || "";
    el.innerHTML = ""; // Clear initial text
    
    // Split text into individual characters (digits/symbols)
    text.split("").forEach((char, index) => {
      const span = document.createElement("span");
      span.className = "stat-digit";
      span.textContent = char;
      span.style.transitionDelay = `${200 + index * 80}ms`;
      el.appendChild(span);
    });
  });
}

/* ── INFINITE CIRCULAR CAROUSEL FOR TESTIMONIALS ── */
function initTestimonialsCarousel() {
  const track = document.getElementById("rvTestimonialTrack");
  if (!track) return;

  const wrapper = track.closest(".carousel-wrapper");
  const prevBtn = wrapper.querySelector(".arrow-left");
  const nextBtn = wrapper.querySelector(".arrow-right");

  const originals = Array.from(track.children);
  const total = originals.length;
  if (total === 0) return;

  let clonedCount = 0;
  
  // Clone nodes to support seamless wrapping
  function ensureClones() {
    const minClones = window.innerWidth <= 768 ? 1 : 3;
    while (clonedCount < minClones) {
      const clone = originals[clonedCount % total].cloneNode(true);
      track.appendChild(clone);
      clonedCount++;
    }
  }
  ensureClones();

  let index = 0;
  let timer = null;
  let isAnimating = true;

  function getCardsPerView() {
    return window.innerWidth <= 768 ? 1 : 3;
  }

  function applySlide() {
    track.style.transition = isAnimating ? "transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)" : "none";
    if (getCardsPerView() === 1) {
      track.style.transform = `translateX(calc(-${index} * 100%))`;
    } else {
      const gap = 24;
      const cardWidth = 360; // Fixed width from CSS
      const step = cardWidth + gap;
      track.style.transform = `translateX(-${index * step}px)`;
    }
  }

  function slideNext() {
    isAnimating = true;
    index++;
    applySlide();
  }

  function slidePrev() {
    isAnimating = true;
    if (index <= 0) {
      // Jump to the end without animation first, then slide
      isAnimating = false;
      index = total;
      applySlide();
      
      // Delay slightly, then slide back to total - 1
      setTimeout(() => {
        isAnimating = true;
        index--;
        applySlide();
      }, 20);
    } else {
      index--;
      applySlide();
    }
  }

  // Detect loop resetting at the end of transition
  track.addEventListener("transitionend", () => {
    if (index >= total) {
      isAnimating = false;
      index = 0;
      applySlide();
    }
  });

  prevBtn.addEventListener("click", () => {
    slidePrev();
    restartTimer();
  });

  nextBtn.addEventListener("click", () => {
    slideNext();
    restartTimer();
  });

  window.addEventListener("resize", () => {
    ensureClones();
    applySlide();
  });

  function startTimer() {
    timer = setInterval(slideNext, 4000);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function restartTimer() {
    stopTimer();
    startTimer();
  }

  // Intersect Observer to run timer only when in viewport
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startTimer();
        } else {
          stopTimer();
        }
      });
    }, { threshold: 0.1 });
    observer.observe(wrapper);
  } else {
    startTimer();
  }

  // Pause on user hover or focus
  wrapper.addEventListener("mouseenter", stopTimer);
  wrapper.addEventListener("mouseleave", startTimer);
  wrapper.addEventListener("focusin", stopTimer);
  wrapper.addEventListener("focusout", startTimer);

  // Initial layout positioning
  applySlide();
}

/* ── SCROLL TRIGGERED ENTRY ANIMATIONS ── */
function initScrollAnimations() {
  const animateElements = document.querySelectorAll("[data-tadic-animate]");
  const whySection = document.querySelector(".why-section");

  if ("IntersectionObserver" in window) {
    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.12
    };

    const entryObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-visible");
          
          // Specific case: Trigger stats counters inside the why section
          if (entry.target === whySection) {
            whySection.classList.add("is-visible");
          }
        }
      });
    }, observerOptions);

    animateElements.forEach(el => entryObserver.observe(el));
    if (whySection) {
      entryObserver.observe(whySection);
    }
  } else {
    // Fallback: immediately show all elements if observer is not supported
    animateElements.forEach(el => el.classList.add("animate-visible"));
    if (whySection) {
      whySection.classList.add("is-visible");
    }
  }
}
