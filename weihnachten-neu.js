/* Kopfkratzer – Weihnachts-Hinweis im neuen Look
   Automatisch vom 1. Dezember bis 6. Januar: grüne Leiste mit Geschenktipp und Mütze auf dem Logo.
   (Lichterkette, Schnee und Muffel-Version am 19.12.2026 auf Matzes Wunsch entfernt.)
   Zum Testen außerhalb der Zeit: ?weihnachten=1 */
(function () {
  var jetzt = new Date();
  var m = jetzt.getMonth(), t = jetzt.getDate();
  var zeit = m === 11 || (m === 0 && t <= 6);
  if (!zeit && !/[?&]weihnachten=1/.test(location.search)) return;

  document.documentElement.classList.add('xmas');

  function los() {
    var header = document.querySelector('.gnav');
    var aufSonderband = /sonderband(\.html)?$/.test(location.pathname);

    if (header && !document.querySelector('.xmas-bar')) {
      var bar = document.createElement('div');
      bar.className = 'xmas-bar';
      bar.innerHTML = '<div class="xmas-bar-in">' + (aufSonderband
        ? '<span><span aria-hidden="true">🎄</span> Frohe Weihnachten von Kopfkratzer!</span>'
        : '<a href="sonderband.html"><span aria-hidden="true">🎄</span> Geschenktipp: <b>„Warum feiern wir Weihnachten?“</b><span class="xmas-lang"> – der Sonderband mit Max und Lumi, jetzt bei Amazon</span> <span class="xmas-pfeil" aria-hidden="true">›</span></a>') +
        '</div>';
      header.parentNode.insertBefore(bar, header);
    }

    var logo = header && header.querySelector('.logo');
    if (logo && !logo.querySelector('.xmas-hat')) {
      logo.insertAdjacentHTML('beforeend',
        '<svg class="xmas-hat" viewBox="0 0 30 20" aria-hidden="true">' +
        '<path d="M5 15 C7 7 13 2 21 2.5 C24.5 3 27 6.5 27.5 10.5 C23 7.5 19 9 18 15 Z" fill="#d2451e"/>' +
        '<rect x="3" y="13.5" width="20" height="6" rx="3" fill="#fff" stroke="#dce4f0" stroke-width=".8"/>' +
        '<circle cx="27.3" cy="11" r="2.6" fill="#fff" stroke="#dce4f0" stroke-width=".8"/></svg>');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();
})();
