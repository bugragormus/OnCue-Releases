(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const bundle = $('#bundle');
  const portable = bundle && JSON.parse(bundle.textContent);
  const select = (list, index) => list.forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  const listen = (list, fn) => list.forEach((b,i) => b.addEventListener('click', () => fn(i,b)));
  function init() {
    if (!portable && location.protocol === 'file:') {
      all('a[href$="/"]').forEach(a => {a.href += 'index.html';});
    }
    $('.skip').onclick = e => {e.preventDefault(); $('#main').focus();};
    const menu = $('.hamb');
    function expand(open) {
      menu.setAttribute('aria-expanded', String(open));
      $('#nav').classList.toggle('open', open);
    }
    menu.onclick = () => expand(menu.getAttribute('aria-expanded') !== 'true');
    document.onkeydown = e => {
      if (e.key === 'Escape' && $('#nav').classList.contains('open')) {expand(false); menu.focus();}
    };
    document.onclick = e => {if (!e.target.closest('header') || e.target.closest('a')) expand(false);};
    let scene = 0;
    const frames = all('.stills img');
    listen(all('[data-step]'), (_,b) => {
      scene = (scene + Number(b.dataset.step) + frames.length) % frames.length;
      frames.forEach((f,i) => {f.hidden = i !== scene;});
      all('.reel b').forEach((dot,i) => dot.classList.toggle('on',i === scene));
    });
    const devices = all('[data-device]');
    listen(devices,(index,b) => {
      select(devices,index);
      all('[data-view]').forEach((v,i) => {v.hidden = i !== index;});
      $('.stage').setAttribute('aria-label',$('.stage').dataset.label+' · '+b.textContent);
    });
    if (devices.length && matchMedia('(max-width: '+getComputedStyle(document.documentElement).getPropertyValue('--mobile').trim()+')').matches) devices[1].click();
    if (!$('.tiles')) return;
    const layouts = all('[data-count]'), tiles = all('[data-tile]');
    let current = 0;
    function focusTile(n) {
      current = n;
      select(tiles,n);
      $('.audio strong').textContent = tiles[n].querySelector('.station').textContent;
    }
    listen(tiles,focusTile);
    listen(layouts,(i,b) => {
      const count = +b.dataset.count;
      select(layouts,i);
      $('.tiles').dataset.layout = count;
      tiles.forEach((tile,j) => {tile.hidden = j >= count;});
      if (current >= count) focusTile(0);
    });
    const times = all('[data-time]'), rows = all('[data-row]');
    let time = 0, row = 0;
    const clock = n => String(20 + Math.floor(n/60)) + ':' + String(n%60).padStart(2,'0');
    function guide() {
      select(times,time); select(rows,row);
      const now = [20,50,75][time];
      all('[data-start]').forEach(cell => {
        const a = +cell.dataset.start, b = +cell.dataset.end;
        const live = now >= a && now < b;
        cell.classList.toggle('current',live);
        cell.querySelector('b').style.width = live ? ((now-a)/(b-a)*100)+'%' : '0';
      });
      const active = rows[row].querySelector('.current');
      $('.readout strong').textContent = rows[row].querySelector('.station').textContent;
      const info = all('.readout div');
      [active,active.nextElementSibling].forEach((cell,i) => {
        const block = info[i+1];
        block.querySelector('b').textContent = cell ? cell.textContent : '—';
        block.querySelector('span').textContent = cell ? clock(+cell.dataset.start)+' – '+clock(+cell.dataset.end) +
          (i ? '' : ' · '+(+cell.dataset.end-now)+' '+$('.readout').dataset.left) : '';
      });
      const wrap = $('.schedule'), pos = $('.hours > div').offsetWidth;
      wrap.scrollLeft = Math.max(0, pos*now/120 - (wrap.clientWidth - $('.hours > span').offsetWidth)/2);
    }
    listen(times,i => {time=i;guide();});
    listen(rows,i => {row=i;guide();});
    guide();
  }
  if (portable) {
    function render() {
      const key = location.hash.slice(1);
      const page = Object.prototype.hasOwnProperty.call(portable.routes,key) ? portable.routes[key] : portable.routes['/tr/'];
      document.documentElement.lang = page.lang;
      document.title = page.title;
      document.body.innerHTML = page.body.replace(/@assets\/([\w.-]+)/g, (_,name) => portable.assets[name]);
      window.scrollTo(0,0);
      init();
    }
    window.addEventListener('hashchange',render);
    render();
  } else init();
})();
