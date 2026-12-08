// =========================================================
// JM PORTFOLIO - EDITABLE INTERACTIONS
// Update the rotating job titles in the `titles` array.
// =========================================================
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $('.site-header');
const menuToggle = $('.menu-toggle');
const nav = $('.main-nav');
const backToTop = $('.back-to-top');

function closeMenu() {
  if (!nav || !menuToggle) return;
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  $$('.nav-link', nav).forEach(link => link.addEventListener('click', closeMenu));
}

window.addEventListener('scroll', () => {
  if (header) header.classList.toggle('scrolled', window.scrollY > 30);
  if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 350);
}, { passive: true });
if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// HOME TYPEWRITER: "Future" stays static; only the profession text changes.
// Add, remove, or edit titles in this array.
const titles = [
  'Software Engineer',
  'Senior Software Engineer',
  'Full Stack Developer',
  'Data Analyst',
  'Software Architect',
  'University Instructor'
];
const typedText = $('#typedText');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typedText) {
  // Keep the first title visible when the visitor prefers reduced motion.
  typedText.textContent = titles[0];

  if (!reducedMotion) {
    let titleIndex = 0;
    let characterIndex = titles[0].length;
    let deleting = true;

    // Type and erase one character at a time without changing the hero columns.
    function typeNext() {
      const currentTitle = titles[titleIndex];

      if (deleting) {
        characterIndex -= 1;
        typedText.textContent = currentTitle.slice(0, characterIndex);

        if (characterIndex === 0) {
          deleting = false;
          titleIndex = (titleIndex + 1) % titles.length;
          window.setTimeout(typeNext, 350);
          return;
        }

        window.setTimeout(typeNext, 45);
        return;
      }

      const nextTitle = titles[titleIndex];
      characterIndex += 1;
      typedText.textContent = nextTitle.slice(0, characterIndex);

      if (characterIndex >= nextTitle.length) {
        deleting = true;
        window.setTimeout(typeNext, 1500);
        return;
      }

      window.setTimeout(typeNext, 75);
    }

    window.setTimeout(typeNext, 1500);
  }
}
// LEFT-TO-RIGHT MASONRY LAYOUT
function layoutProjectMasonry() {
  const grid = $('.project-grid');
  if (!grid) return;

  const cards = $$('.project-card:not(.hidden)', grid);

  // Reset all cards before measuring their natural heights.
  cards.forEach(card => {
    card.style.gridRowEnd = 'auto';
  });

  // Force the browser to recalculate the natural card heights.
  grid.offsetHeight;

  const rowHeight = 8;
  const rowGap = 18;

  cards.forEach(card => {
    const height = card.getBoundingClientRect().height;

    const rowSpan = Math.ceil(
      (height + rowGap) / (rowHeight + rowGap)
    );

    card.style.gridRowEnd = `span ${rowSpan}`;
  });
}
// PORTFOLIO FILTERS: show cards by academic period (ALL, PREMID, MIDTERM, PRE-FINAL, FINALS).
const filterButtons = $$('.filter-button');
const projectCards = $$('.project-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const selectedPeriod = button.dataset.filter;

    filterButtons.forEach(item => {
      const isActive = item === button;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });

    projectCards.forEach(card => {
      const matchesPeriod = selectedPeriod === 'all' || card.dataset.period === selectedPeriod;
      card.classList.toggle('hidden', !matchesPeriod);
    });

    requestAnimationFrame(layoutProjectMasonry);
  });
});

requestAnimationFrame(layoutProjectMasonry);

// Accessible modal helpers for project and certificate previews
function openModal(modal) {
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  $('.modal-close', modal)?.focus();
}
function closeModal(modal) {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  if (modal.id === 'projectModal' && projectPreviewVideo) {
    projectPreviewVideo.pause();
    projectPreviewVideo.removeAttribute('src');
    projectPreviewVideo.load();
  }
}

const projectModal = $('#projectModal');
const projectPreviewImage = $('#projectPreviewImage');
const projectPreviewVideo = $('#projectPreviewVideo');

$$('.project-card').forEach(card => {

  
const show = () => {

  $('#modalTitle').textContent =
    card.dataset.title || 'Project details';

  $('#modalDescription').textContent =
    card.dataset.description || '';

  $('#modalType').textContent =
    card.dataset.type || 'PROJECT';

  const mediaType = card.dataset.mediaType || 'image';
  const mediaPath = card.dataset.media || '';
  const imagePaths = card.dataset.images
    ? card.dataset.images.split('|')
    : [];

 // RESET PREVIOUS PROJECT MEDIA
const mediaContainer = $('#projectModalMedia');

// Remove previously generated images only.
mediaContainer.querySelectorAll('.dynamic-project-image')
  .forEach(img => img.remove());

// Reset the original image and video.
projectPreviewImage.hidden = true;
projectPreviewVideo.hidden = true;

projectPreviewImage.removeAttribute('src');

projectPreviewVideo.pause();
projectPreviewVideo.removeAttribute('src');
projectPreviewVideo.load();

// DISPLAY PROJECT MEDIA
if (imagePaths.length > 0) {

  // Multiple images
  imagePaths.forEach((path, index) => {
    const img = document.createElement('img');

    img.src = path.trim();
    img.alt = `Project image ${index + 1}`;
    img.classList.add('dynamic-project-image');

    mediaContainer.appendChild(img);
  });

} else if (mediaPath && mediaType === 'video') {

  // Video project
  projectPreviewVideo.src = mediaPath;
  projectPreviewVideo.hidden = false;
  projectPreviewVideo.load();

} else if (mediaPath) {

  // Single image project
  projectPreviewImage.src = mediaPath;
  projectPreviewImage.alt = card.dataset.title || 'Project preview';
  projectPreviewImage.hidden = false;

}

  openModal(projectModal);
};


  card.addEventListener('click', show);

  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      show();
    }
  });

});

const certificateModal = $('#certificateModal');
$$('.certificate-card').forEach(card => card.addEventListener('click', () => {
  $('#certificateModalTitle').textContent = card.dataset.certTitle;
  $('#certificateModalSub').textContent = card.dataset.certSub;
  const imagePath = card.dataset.certImage;
  const preview = $('#certificatePreviewImage');
  const placeholder = $('#certificatePreviewPlaceholder');
  if (imagePath) {
    preview.src = imagePath;
    preview.hidden = false;
    placeholder.hidden = true;
  } else {
    preview.hidden = true;
    preview.removeAttribute('src');
    placeholder.hidden = false;
  }
  openModal(certificateModal);
}));
$$('.modal').forEach(modal => $$('[data-close]', modal).forEach(element => element.addEventListener('click', () => closeModal(modal))));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') $$('.modal.open').forEach(closeModal);
});

// Animate skill bars when they enter the viewport.
const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.25 });
$$('.skill-item').forEach(item => skillObserver.observe(item));

// Footer year
const year = $('#year');
if (year) year.textContent = new Date().getFullYear();

// Contact form: client-side validation + email app handoff.
// Change recipient below to your actual email address.
const contactForm = $('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\\nEmail: ${email}\\n\\n${message}`);
    const recipient = 'johnmarknmolina@gmail.com'; // Portfolio contact email
    $('.form-feedback', contactForm).textContent = 'Opening your email app with your message...';
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  });
}
// AUTOMATIC MASONRY RECALCULATION
window.addEventListener('load', layoutProjectMasonry);

window.addEventListener('resize', () => {
  requestAnimationFrame(layoutProjectMasonry);
});

$$('.project-image-wrap img').forEach(img => {
  if (img.complete) {
    requestAnimationFrame(layoutProjectMasonry);
  } else {
    img.addEventListener('load', layoutProjectMasonry);
  }
});
// POLISHED INTERACTIONS: cursor gradient, scroll progress, and reveal effects.
const homeHero = $('.home-page .hero');
if (homeHero && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  homeHero.addEventListener('pointermove', event => {
    const bounds = homeHero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    homeHero.style.setProperty('--pointer-x', `${x}%`);
    homeHero.style.setProperty('--pointer-y', `${y}%`);
  });
}

// Add a slim reading-progress line without changing the page markup.
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
scrollProgress.setAttribute('aria-hidden', 'true');
document.body.appendChild(scrollProgress);
function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollProgress.style.transform = `scaleX(${progress / 100})`;
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

// Reveal content gently as sections enter the viewport.
if (!reducedMotion && 'IntersectionObserver' in window) {
  const revealTargets = $$('.section-heading, .section-title-row, .preview-card, .service-card, .resume-entry, .resume-skill-card, .certificate-card, .contact-detail, .contact-form, .about-page-copy, .about-photo, .project-card');
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal-item');
    element.style.setProperty('--reveal-delay', `${(index % 3) * 75}ms`);
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  revealTargets.forEach(element => revealObserver.observe(element));
}
