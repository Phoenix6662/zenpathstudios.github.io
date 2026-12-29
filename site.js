const body = document.body;
const base = body.dataset.base || ".";
const activePage = body.dataset.page || "";

const navLinks = [
  { label: "Home", href: `${base}/index.html`, page: "home" },
  { label: "Apps", href: `${base}/apps.html`, page: "apps" },
  { label: "About", href: `${base}/about.html`, page: "about" }
];

const footerLinks = [
  { label: "Privacy Policy", href: `${base}/privacy.html` },
  { label: "Contact", href: `${base}/contact.html` },
  { label: "About", href: `${base}/about.html` },
  { label: "Apps", href: `${base}/apps.html` }
];

function createHeader() {
  const headerHost = document.querySelector("[data-site-header]");
  if (!headerHost) return;

  const linkMarkup = navLinks
    .map(
      (link) => `
        <a href="${link.href}" class="${activePage === link.page ? "is-active" : ""}">
          ${link.label}
        </a>
      `
    )
    .join("");

  headerHost.innerHTML = `
    <header class="site-header">
      <div class="container nav">
        <a class="brand" href="${base}/index.html" aria-label="ZenPath Studios home">
          <span class="brand__mark">ZP</span>
          <span class="brand__text">
            <span class="brand__name">ZenPath Studios</span>
            <span class="brand__tag">Real tools for real life</span>
          </span>
        </a>

        <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="site-nav">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
            <path d="M4 7h16"></path>
            <path d="M4 12h16"></path>
            <path d="M4 17h16"></path>
          </svg>
          <span class="sr-only">Toggle navigation</span>
        </button>

        <nav id="site-nav" class="nav__links" aria-label="Primary">
          ${linkMarkup}
        </nav>
      </div>
    </header>
  `;
}

function createFooter() {
  const footerHost = document.querySelector("[data-site-footer]");
  if (!footerHost) return;

  const footerLinkMarkup = footerLinks
    .map((link) => `<a href="${link.href}">${link.label}</a>`)
    .join("");

  footerHost.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer__grid">
          <div class="footer__links" aria-label="Footer links">
            ${footerLinkMarkup}
          </div>
        </div>
        <div class="footer__bottom">&copy; ZenPath Studios</div>
      </div>
    </footer>
  `;
}

function setupNavigation() {
  const button = document.querySelector(".nav__toggle");
  const nav = document.querySelector(".nav__links");

  if (!button || !nav) return;

  button.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
    });
  });
}

function setupAutoReel() {
  const reel = document.querySelector("[data-auto-reel]");
  if (!reel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let isPaused = false;
  let autoScroll;

  const scrollCardWidth = () => {
    const firstCard = reel.querySelector(".showcase-card");
    if (!firstCard) return 0;
    const cardStyles = window.getComputedStyle(reel);
    const gap = Number.parseFloat(cardStyles.columnGap || cardStyles.gap || "0");
    return firstCard.getBoundingClientRect().width + gap;
  };

  const step = () => {
    if (isPaused) return;

    const distance = scrollCardWidth();
    if (!distance) return;

    const maxScroll = reel.scrollWidth - reel.clientWidth;
    if (maxScroll <= 0) return;
    const next = reel.scrollLeft + distance;

    reel.scrollTo({
      left: reel.scrollLeft >= maxScroll - 1 ? 0 : Math.min(next, maxScroll),
      behavior: "smooth"
    });
  };

  autoScroll = window.setInterval(step, 4200);

  ["mouseenter", "focusin", "touchstart"].forEach((eventName) => {
    reel.addEventListener(eventName, () => {
      isPaused = true;
    });
  });

  ["mouseleave", "focusout"].forEach((eventName) => {
    reel.addEventListener(eventName, () => {
      isPaused = false;
    });
  });

  window.addEventListener("beforeunload", () => {
    window.clearInterval(autoScroll);
  });
}

function setupImagePreviews() {
  const links = document.querySelectorAll("[data-image-preview]");
  if (!links.length || typeof HTMLDialogElement === "undefined") return;

  const dialog = document.createElement("dialog");
  dialog.className = "image-preview";
  dialog.setAttribute("aria-labelledby", "image-preview-title");
  dialog.innerHTML = `
    <div class="image-preview__bar">
      <span id="image-preview-title"></span>
      <button class="image-preview__close" type="button" aria-label="Close image preview" title="Close image preview" autofocus>&times;</button>
    </div>
    <img alt="">
  `;
  body.append(dialog);
  const preview = dialog.querySelector("img");
  const title = dialog.querySelector("#image-preview-title");

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.src = link.href;
      preview.alt = link.querySelector("img").alt;
      title.textContent = link.closest("figure").querySelector("figcaption").textContent;
      dialog.showModal();
      dialog.scrollTop = 0;
      body.classList.add("has-image-preview");
    });
  });

  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => body.classList.remove("has-image-preview"));
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog &&
        (event.clientX < rect.left || event.clientX > rect.right ||
         event.clientY < rect.top || event.clientY > rect.bottom)) {
      dialog.close();
    }
  });
}

createHeader();
createFooter();
setupNavigation();
setupAutoReel();
setupImagePreviews();
