(function(){
  var hamb = document.querySelector('.hamb');
  var nav = document.querySelector('nav.nav');
  if (hamb && nav) {
    hamb.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      hamb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        hamb.setAttribute('aria-expanded', 'false');
        hamb.focus();
      }
    });
  }

  var stage = document.getElementById('device-stage');
  if (!stage) return;
  var data = JSON.parse(stage.getAttribute('data-gallery'));
  var img = document.getElementById('shot-img');
  var frame = document.getElementById('shot-frame');
  var cap = document.getElementById('shot-cap');
  var pills = document.getElementById('screen-pills');
  var devBtns = document.querySelectorAll('[data-device]');
  var currentDevice = window.innerWidth <= 720 ? 'ios' : 'tv';
  if (!data[currentDevice]) currentDevice = Object.keys(data)[0];
  var currentIdx = 0;

  function render() {
    var d = data[currentDevice];
    var s = d.screens[currentIdx] || d.screens[0];
    devBtns.forEach(function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-device') === currentDevice ? 'true' : 'false');
    });
    frame.className = 'shot-frame ' + d.layout;
    img.src = s.src;
    img.alt = s.label;
    cap.textContent = d.title + ' — ' + s.label;
    pills.innerHTML = '';
    d.screens.forEach(function(item, idx){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'screen-btn';
      btn.textContent = item.label;
      btn.setAttribute('aria-pressed', idx === currentIdx ? 'true' : 'false');
      btn.addEventListener('click', function(){
        currentIdx = idx;
        render();
      });
      pills.appendChild(btn);
    });
  }

  devBtns.forEach(function(b){
    b.addEventListener('click', function(){
      currentDevice = b.getAttribute('data-device');
      currentIdx = 0;
      render();
    });
  });

  render();
})();
