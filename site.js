const preference = matchMedia('(prefers-reduced-motion: reduce)');
const crossing = document.querySelector('.crossing');
const heroRoad = document.querySelector('.hero-road');
const heroVehicle = heroRoad.querySelector('.vehicle');
const vehicles = [...document.querySelectorAll('.chapter .vehicle')];
const activeVehicles = new Set();
const clamp = value => Math.max(0, Math.min(1, value));
let frame = 0;

function renderMotion() {
  frame = 0;
  if (preference.matches) return;
  const viewport = innerHeight;
  const roadBottom = heroRoad.getBoundingClientRect().bottom + scrollY;
  const stickyTop = parseFloat(getComputedStyle(heroVehicle).insetBlockStart);
  const departureEnd = roadBottom - stickyTop - heroVehicle.offsetHeight;
  const departure = clamp(scrollY / Math.max(1, departureEnd));
  const travelLeft = (innerWidth + heroVehicle.offsetWidth) / 2;
  heroVehicle.style.setProperty('--hero-offset', `${-departure * travelLeft}px`);
  const rect = crossing.getBoundingClientRect();
  if (rect.bottom > 0 && rect.top < viewport) {
    const travel = clamp((viewport * .8 - rect.top) / (viewport * .43));
    const rtl = document.documentElement.dir === 'rtl';
    const position = rtl ? 1 - travel : travel;
    crossing.style.setProperty('--run', `${position * (innerWidth + 220) - 110}px`);
    crossing.style.setProperty('--draw', travel);
    crossing.style.setProperty('--visible', Math.sin(Math.PI * travel) * .8 + .2);
  }
  for (const vehicle of activeVehicles) {
    const box = vehicle.getBoundingClientRect();
    const position = clamp((viewport - box.top) / (viewport + box.height));
    vehicle.style.setProperty('--drift', `${(position - .5) * (innerWidth < 700 ? 24 : 85)}px`);
  }
}
function requestMotion() {
  if (!frame && !preference.matches) frame = requestAnimationFrame(renderMotion);
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target.classList.contains('vehicle')) {
        if (entry.isIntersecting) activeVehicles.add(entry.target);
        else activeVehicles.delete(entry.target);
      } else if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
    requestMotion();
  }, { rootMargin: '100px 0px' });
  [...vehicles, ...document.querySelectorAll('.reveal')].forEach(item => observer.observe(item));
}
addEventListener('scroll', requestMotion, { passive: true });
addEventListener('resize', requestMotion, { passive: true });
preference.addEventListener('change', requestMotion);
requestMotion();
