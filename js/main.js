(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // меню
  const nav = document.querySelector('.top');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // плавное появление
  const reveal = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    reveal.forEach(el => io.observe(el));
  } else reveal.forEach(el => el.classList.add('in'));

  // свечение за курсором
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--x', e.clientX - r.left + 'px');
    c.style.setProperty('--y', e.clientY - r.top + 'px');
  }));

  // ролики: без звука по кругу, пока видны; по нажатию — крупно со звуком
  const player = document.getElementById('player'), big = player.querySelector('video');
  const visible = new Set(), minis = $$('.video video');
  const start = v => {
    if (calm || player.open || document.hidden) return;
    if (!v.src) v.src = v.dataset.src;
    v.muted = true; v.play().catch(() => {});
  };
  // лента: пока она на экране, играют те ролики, что видны (остальные ждут и не тратят трафик)
  const band = document.querySelector('.marquee');
  let timer = 0;
  const sync = () => minis.forEach(v => {
    const r = v.getBoundingClientRect(), on = r.width && r.right > 0 && r.left < innerWidth;
    if (on) { visible.add(v); if (v.paused) start(v); }
    else { visible.delete(v); if (!v.paused) v.pause(); }
  });
  if (band && 'IntersectionObserver' in window) {
    new IntersectionObserver(list => list.forEach(e => {
      clearInterval(timer);
      if (e.isIntersecting) { sync(); timer = setInterval(sync, 400); }
      else { visible.clear(); minis.forEach(v => v.pause()); }
    }), { threshold: .15 }).observe(band);
  }
  document.addEventListener('visibilitychange', () => visible.forEach(v => document.hidden ? v.pause() : start(v)));
  $$('button[data-video]').forEach(b => b.onclick = () => {
    minis.forEach(v => v.pause());
    big.src = b.dataset.video; big.poster = b.querySelector('video').poster; big.muted = false;
    player.showModal(); big.play().catch(() => {});
  });
  player.querySelector('button').onclick = () => player.close();
  player.onclick = e => { if (e.target === player) player.close(); };
  player.addEventListener('close', () => {
    big.pause(); big.removeAttribute('src'); big.load();
    visible.forEach(start);
  });
})();
