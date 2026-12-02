'use strict';

const projects = window.portfolioProjects;

const projectsGrid = document.querySelector('#projects-grid');
const filterButtons = document.querySelectorAll('.filter-button');
const projectDialog = document.querySelector('#project-dialog');
let activeProject = null;

function createProjectCard(project, index) {
  const article = document.createElement('article');
  article.className = 'project-card';
  article.dataset.projectIndex = String(index);

  const imageButton = document.createElement('button');
  imageButton.className = `project-image-button ${project.frame === 'landscape' ? 'is-landscape' : 'is-portrait'}`;
  imageButton.type = 'button';
  imageButton.setAttribute('aria-label', `View case study: ${project.title}`);

  const image = document.createElement('img');
  image.src = project.image;
  image.alt = project.alt;
  image.loading = 'lazy';
  image.decoding = 'async';

  const openIcon = document.createElement('span');
  openIcon.className = 'project-open';
  openIcon.setAttribute('aria-hidden', 'true');
  openIcon.textContent = '↗';

  if (project.featured) {
    const badge = document.createElement('span');
    badge.className = 'project-badge';
    badge.textContent = 'Case study';
    imageButton.append(image, badge, openIcon);
  } else {
    imageButton.append(image, openIcon);
  }

  const info = document.createElement('div');
  info.className = 'project-info';

  const title = document.createElement('h3');
  title.className = 'project-title';
  title.textContent = project.title;

  const category = document.createElement('span');
  category.className = 'project-category';
  category.textContent = project.category;

  const description = document.createElement('p');
  description.className = 'project-description';
  description.textContent = project.description;

  const caseCue = document.createElement('button');
  caseCue.className = 'project-case-cue';
  caseCue.type = 'button';
  caseCue.innerHTML = `${project.featured ? 'Read case study' : 'View project breakdown'} <span aria-hidden="true">↗</span>`;

  info.append(title, category, description, caseCue);
  article.append(imageButton, info);

  return article;
}

function renderProjects(filter = 'all') {
  if (!projectsGrid) return;

  const matchingProjects = projects
    .map((project, index) => ({ project, index }))
    .filter(({ project }) => filter === 'all' || project.filters.includes(filter));

  projectsGrid.replaceChildren(
    ...matchingProjects.map(({ project, index }) => createProjectCard(project, index))
  );
}

function openProject(index) {
  const project = projects[index];
  if (!project || !projectDialog) return;
  activeProject = project;

  const imageWrap = projectDialog.querySelector('.dialog-image-wrap');
  const image = projectDialog.querySelector('#dialog-image');
  const imageLink = projectDialog.querySelector('#dialog-image-link');
  const projectLink = projectDialog.querySelector('#dialog-project-link');
  const caseStudy = projectDialog.querySelector('#dialog-case-study');
  const objectiveEl = projectDialog.querySelector('#dialog-objective');
  const challengeEl = projectDialog.querySelector('#dialog-challenge');
  const contributionEl = projectDialog.querySelector('#dialog-contribution');
  const outcomeEl = projectDialog.querySelector('#dialog-outcome');

  if (imageWrap) {
    imageWrap.classList.toggle('is-landscape', project.frame === 'landscape');
  }

  image.src = project.image;
  image.alt = project.alt;
  imageLink.href = project.image;
  projectLink.hidden = !project.liveUrl;
  if (project.liveUrl) projectLink.href = project.liveUrl;
  projectDialog.querySelector('#dialog-category').textContent = project.category;
  projectDialog.querySelector('#dialog-title').textContent = project.title;
  projectDialog.querySelector('#dialog-description').textContent = project.description;

  const hasCaseDetails = Boolean(
    project.objective || project.challenge || project.contribution || project.outcome
  );
  if (caseStudy) caseStudy.hidden = !hasCaseDetails;
  if (objectiveEl) objectiveEl.textContent = project.objective || '';
  if (challengeEl) challengeEl.textContent = project.challenge || '';
  if (contributionEl) contributionEl.textContent = project.contribution || '';
  if (outcomeEl) outcomeEl.textContent = project.outcome || '';

  const tools = projectDialog.querySelector('#dialog-tools');
  tools.replaceChildren(...project.tools.map((tool) => {
    const tag = document.createElement('span');
    tag.textContent = tool;
    return tag;
  }));
  projectDialog.showModal();
}

if (projectsGrid) {
  renderProjects();
  projectsGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.project-card');
    if (card) openProject(Number(card.dataset.projectIndex));
  });
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle('is-active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });
    renderProjects(button.dataset.filter);
  });
});

if (projectDialog) {
  projectDialog.querySelector('.dialog-close').addEventListener('click', () => {
    projectDialog.close();
  });
  projectDialog.addEventListener('click', (event) => {
    if (event.target === projectDialog) projectDialog.close();
  });

  const dialogInquire = projectDialog.querySelector('#dialog-inquire');
  const projectTypeSelect = document.querySelector('#project-type');
  if (dialogInquire) {
    dialogInquire.addEventListener('click', () => {
      if (activeProject && activeProject.inquiryType && projectTypeSelect) {
        projectTypeSelect.value = activeProject.inquiryType;
      }
      projectDialog.close();
    });
  }
}

const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');

function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  primaryNav.classList.remove('is-open');
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    primaryNav.classList.toggle('is-open', !isOpen);
  });

  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

const currentYear = document.querySelector('#current-year');
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const copyEmailButton = document.querySelector('#copy-email-button');
const contactEmailAddress = 'macdonaldmuhavi98@gmail.com';

if (copyEmailButton && formStatus) {
  copyEmailButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contactEmailAddress);
      copyEmailButton.textContent = 'Email copied ✓';
      formStatus.textContent = `Copied ${contactEmailAddress} to your clipboard.`;
    } catch {
      formStatus.textContent = `Email address: ${contactEmailAddress}`;
    }
    setTimeout(() => {
      copyEmailButton.textContent = 'Copy email address';
    }, 3000);
  });
}

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get('name')).trim();
    const email = String(formData.get('email')).trim();
    const projectType = String(formData.get('projectType')).trim();
    const message = String(formData.get('message')).trim();
    const subject = `Portfolio enquiry: ${projectType}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Enquiry type: ${projectType}`,
      '',
      message
    ].join('\n');

    formStatus.textContent = `Your email app should open with your enquiry to ${contactEmailAddress}. Review it there and press Send.`;
    window.location.href = `mailto:${contactEmailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

const revealElements = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}
