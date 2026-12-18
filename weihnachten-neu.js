/* Kopfkratzer – Weihnachts-Deko mit Muffel-Version, angepasst an den neuen Look
   Automatisch vom 1. Dezember bis 6. Januar. Oben in der Leiste umschaltbar auf die
   „Muffel-Version“ (keine Deko, dafür kleine grüne Weihnachtsmuffel). Wahl merkt sich der Browser
   (gleicher Speicher wie die alte Fassung). Zum Testen außerhalb der Zeit: ?weihnachten=1 */
(function () {
  var jetzt = new Date();
  var m = jetzt.getMonth(), t = jetzt.getDate();
  var zeit = m === 11 || (m === 0 && t <= 6);
  if (!zeit && !/[?&]weihnachten=1/.test(location.search)) return;

  var doc = document.documentElement;
  var SPEICHER = 'kopfkratzer-muffel';

  function istMuffel() { try { return localStorage.getItem(SPEICHER) === '1'; } catch (e) { return false; } }
  function setzeMuffel(an) {
    try { if (an) localStorage.setItem(SPEICHER, '1'); else localStorage.removeItem(SPEICHER); } catch (e) {}
    doc.classList.toggle('xmas-muffel', an);
    var knopf = document.querySelector('.xmas-toggle');
    if (knopf) knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
  }
  doc.classList.add('xmas');
  if (istMuffel()) doc.classList.add('xmas-muffel');

  function muffelSvg(klasse) {
    return '<svg class="' + klasse + '" viewBox="0 0 40 44" aria-hidden="true">' +
      '<ellipse cx="14" cy="41" rx="5" ry="2.6" fill="#3f7d1f"/><ellipse cx="26" cy="41" rx="5" ry="2.6" fill="#3f7d1f"/>' +
      '<path d="M20 6 l2 -4 1.5 4.5 3 -3 .5 4.5 C33 10 36 15 36 22 C36 32 29 39 20 39 C11 39 4 32 4 22 C4 15 7 10 12 8 l.5 -4.5 3 3 1.5 -4.5 Z" fill="#6cbf3c"/>' +
      '<path d="M8 18 C9 14 11 12 13 11" fill="none" stroke="#8fd65e" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse cx="14.5" cy="20" rx="4" ry="3.6" fill="#fff"/><ellipse cx="25.5" cy="20" rx="4" ry="3.6" fill="#fff"/>' +
      '<circle cx="15.3" cy="21.2" r="1.7" fill="#16224a"/><circle cx="24.7" cy="21.2" r="1.7" fill="#16224a"/>' +
      '<path d="M10 16.3 L19 19.4 L19 16 Z" fill="#6cbf3c"/><path d="M30 16.3 L21 19.4 L21 16 Z" fill="#6cbf3c"/>' +
      '<path d="M9.5 15.6 L18.6 18.8" stroke="#2c4a17" stroke-width="2.2" stroke-linecap="round"/><path d="M30.5 15.6 L21.4 18.8" stroke="#2c4a17" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M16 29 Q20 26.2 24 29" fill="none" stroke="#2c4a17" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M7 31 C12 35 22 35 31 30" fill="none" stroke="#4f9a2b" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M33 31 C28 35 18 35 9 30" fill="none" stroke="#58a830" stroke-width="5" stroke-linecap="round"/>' +
      '</svg>';
  }

  function los() {
    var header = document.querySelector('.gnav');
    var aufSonderband = /sonderband(\.html)?$/.test(location.pathname);

    /* 1. Leiste oben: Geschenktipp + Umschalter */
    if (header && !document.querySelector('.xmas-bar')) {
      var bar = document.createElement('div');
      bar.className = 'xmas-bar';
      var tipp = aufSonderband
        ? '<span class="xmas-deko-nur"><span aria-hidden="true">🎄</span> Frohe Weihnachten von Kopfkratzer!</span>'
        : '<a class="xmas-deko-nur" href="sonderband.html"><span aria-hidden="true">🎄</span> Geschenktipp: <b>„Warum feiern wir Weihnachten?“</b><span class="xmas-lang"> – der Sonderband mit Max und Lumi, jetzt bei Amazon</span> <span class="xmas-pfeil" aria-hidden="true">›</span></a>';
      bar.innerHTML = '<div class="xmas-bar-in">' + tipp +
        '<span class="xmas-muffel-nur">Muffel-Version: Hier ist heute kein bisschen Weihnachten.</span>' +
        '<button class="xmas-toggle" type="button" title="Zwischen Weihnachts- und Muffel-Version wechseln" aria-pressed="' + (istMuffel() ? 'true' : 'false') + '">' +
          '<span class="xmas-deko-nur">' + muffelSvg('xmas-toggle-ico') + '<span class="xmas-toggle-txt">Muffel-Version</span></span>' +
          '<span class="xmas-muffel-nur"><span aria-hidden="true">🎄</span><span class="xmas-toggle-txt">Weihnachts-Version</span></span>' +
        '</button></div>';
      header.parentNode.insertBefore(bar, header);
      bar.querySelector('.xmas-toggle').addEventListener('click', function () { setzeMuffel(!doc.classList.contains('xmas-muffel')); });
    }

    /* 2. Logo: Weihnachtsmütze */
    var logo = header && header.querySelector('.logo');
    if (logo && !logo.querySelector('.xmas-hat')) {
      logo.insertAdjacentHTML('beforeend',
        '<svg class="xmas-hat xmas-deko-nur" viewBox="0 0 30 20" aria-hidden="true">' +
        '<path d="M5 15 C7 7 13 2 21 2.5 C24.5 3 27 6.5 27.5 10.5 C23 7.5 19 9 18 15 Z" fill="#d2451e"/>' +
        '<rect x="3" y="13.5" width="20" height="6" rx="3" fill="#fff" stroke="#dce4f0" stroke-width=".8"/>' +
        '<circle cx="27.3" cy="11" r="2.6" fill="#fff" stroke="#dce4f0" stroke-width=".8"/></svg>');
    }

    /* 3. Unter der Kopfzeile: Lichterkette bzw. Muffel auf der Kante */
    if (header && !header.querySelector('.xmas-lights')) {
      var kette = document.createElement('div');
      kette.className = 'xmas-lights xmas-deko-nur';
      kette.setAttribute('aria-hidden', 'true');
      var farben = ['#ffd23f', '#e4572e', '#2fa36b', '#3d8bfd', '#ff8fc7'];
      var anzahl = Math.ceil(Math.max(window.innerWidth, 1400) / 56) + 1;
      for (var i = 0; i < anzahl; i++) {
        var b = document.createElement('span');
        b.className = 'xmas-bulb';
        b.style.left = (28 + i * 56) + 'px';
        b.style.setProperty('--c', farben[i % farben.length]);
        b.style.setProperty('--d', (-(i % 3) * 0.8) + 's');
        kette.appendChild(b);
      }
      header.appendChild(kette);
      var kante = document.createElement('div');
      kante.className = 'xmas-kante xmas-muffel-nur';
      kante.setAttribute('aria-hidden', 'true');
      kante.innerHTML = muffelSvg('xmas-mk xmas-mk-1') + muffelSvg('xmas-mk xmas-mk-2') + muffelSvg('xmas-mk xmas-mk-3');
      header.appendChild(kante);
    }

    /* 4. Startbereich: leiser Schneefall */
    var hero = document.querySelector('.hero, .bhero');
    if (hero && !hero.querySelector('.xmas-snow')) {
      var schnee = document.createElement('div');
      schnee.className = 'xmas-snow xmas-deko-nur';
      schnee.setAttribute('aria-hidden', 'true');
      for (var f = 0; f < 28; f++) {
        var fl = document.createElement('span');
        fl.className = 'xmas-flake';
        fl.style.left = (Math.random() * 100) + '%';
        fl.style.setProperty('--s', (3 + Math.random() * 5).toFixed(1) + 'px');
        fl.style.setProperty('--t', (9 + Math.random() * 10).toFixed(1) + 's');
        fl.style.setProperty('--d', (-Math.random() * 18).toFixed(1) + 's');
        fl.style.setProperty('--x', ((Math.random() - .5) * 120).toFixed(0) + 'px');
        schnee.appendChild(fl);
      }
      hero.insertBefore(schnee, hero.firstChild);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();
})();
