const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

const roles = ["Computer Science Engineer", "Software Developer", "AI Enthusiast", "Creative Problem Solver"];
let roleIndex = 0, charIndex = 0, deleting = false;
const typed = $("#typedWord");
function typeRole(){
  const current = roles[roleIndex];
  typed.textContent = current.slice(0, charIndex);
  if(!deleting && charIndex < current.length){ charIndex++; setTimeout(typeRole, 75); }
  else if(!deleting){ deleting = true; setTimeout(typeRole, 1300); }
  else if(charIndex > 0){ charIndex--; setTimeout(typeRole, 35); }
  else { deleting = false; roleIndex = (roleIndex+1)%roles.length; setTimeout(typeRole, 300); }
}
typeRole();

const themeToggle = $("#themeToggle");
const savedTheme = localStorage.getItem("shrilaxmi-theme");
if(savedTheme) document.documentElement.dataset.theme = savedTheme;
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  if(next === "dark") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = next;
  localStorage.setItem("shrilaxmi-theme", next);
});

$("#menuToggle").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
$$(".nav-links a").forEach(link => link.addEventListener("click", () => $("#navLinks").classList.remove("open")));

$$(".filter-btn").forEach(button => button.addEventListener("click", () => {
  $$(".filter-btn").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  const filter = button.dataset.filter;
  $$(".project-card").forEach(card => {
    const categories = (card.dataset.category || "").split(/\s+/);
    card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
  });
}));

$("#contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("#visitorName").value.trim();
  const email = $("#visitorEmail").value.trim();
  const message = $("#visitorMessage").value.trim();
  const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
  const body = encodeURIComponent(`Hi Shrilaxmi,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`);
  window.location.href = `mailto:shrilaxmihunashal123@gmail.com?subject=${subject}&body=${body}`;
  $("#formNote").textContent = "Your email app should open with your message ready to send.";
});

$("#year").textContent = new Date().getFullYear();
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => { if(entry.isIntersecting){ entry.target.classList.add("visible"); observer.unobserve(entry.target); } });
},{threshold:.12});
$$(".section-heading,.about-main,.about-facts,.skill-card,.project-card,.timeline-item,.contact-panel").forEach(el => { el.classList.add("reveal"); observer.observe(el); });

const glow = $(".cursor-glow");
window.addEventListener("pointermove", event => {
  if(window.matchMedia("(pointer:fine)").matches){
    glow.style.left = `${event.clientX}px`; glow.style.top = `${event.clientY}px`;
  }
});
if(window.lucide) lucide.createIcons();

// Project carousel: arrows, touch scrolling, filtering and progress indicator.
const projectTrack = $("#projectTrack");
const projectPrev = $("#projectPrev");
const projectNext = $("#projectNext");
const projectCount = $("#projectCount");
const projectProgress = $("#projectProgress");
const projectCards = $$(".project-card", projectTrack);

function visibleProjectCards(){
  return projectCards.filter(card => !card.classList.contains("hidden"));
}
function updateProjectSlider(){
  if(!projectTrack) return;
  const visible = visibleProjectCards();
  const maxScroll = Math.max(0, projectTrack.scrollWidth - projectTrack.clientWidth);
  const current = Math.min(maxScroll, projectTrack.scrollLeft);
  const firstVisible = visible.findIndex(card => card.offsetLeft + card.offsetWidth > current + 8);
  const activeIndex = visible.length ? Math.max(0, firstVisible) : 0;
  const currentCard = visible[activeIndex];
  const cardWidth = currentCard ? currentCard.offsetWidth + 18 : 1;
  const progress = maxScroll ? (current / maxScroll) * 100 : 100;
  projectProgress.style.width = `${progress}%`;
  projectCount.textContent = `${String(Math.min(activeIndex + 1, visible.length)).padStart(2,"0")} / ${String(visible.length).padStart(2,"0")}`;
  projectPrev.disabled = current <= 4;
  projectNext.disabled = current >= maxScroll - 4 || visible.length <= 1;
}
function moveProjectSlider(direction){
  const visible = visibleProjectCards();
  const first = visible.find(card => card.offsetLeft + card.offsetWidth > projectTrack.scrollLeft + 8);
  const cardWidth = first ? first.offsetWidth + 18 : projectTrack.clientWidth;
  projectTrack.scrollBy({left: direction * cardWidth, behavior:"smooth"});
}
projectPrev?.addEventListener("click", () => moveProjectSlider(-1));
projectNext?.addEventListener("click", () => moveProjectSlider(1));
projectTrack?.addEventListener("scroll", updateProjectSlider, {passive:true});
window.addEventListener("resize", updateProjectSlider);

// Keep the carousel in sync when a project filter is selected.
$$('.filter-btn').forEach(button => button.addEventListener('click', () => {
  projectTrack.scrollTo({left:0, behavior:"smooth"});
  requestAnimationFrame(updateProjectSlider);
}));
requestAnimationFrame(updateProjectSlider);
