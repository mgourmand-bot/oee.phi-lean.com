/* Phi-Lean – menu mobile */
(function () {
  var h = document.querySelector('.site-header');
  var b = document.querySelector('.nav-toggle');
  if (!h || !b) return;
  b.addEventListener('click', function () {
    var open = h.classList.toggle('open');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.querySelectorAll('#site-nav a').forEach(function (a) {
    a.addEventListener('click', function () { h.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
  });
})();
