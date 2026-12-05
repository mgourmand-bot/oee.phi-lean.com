/* Phi-Lean – Calculateur de pertes TRS / OEE loss calculator
   Everything runs in the browser: no data is sent or stored. */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'fr').toLowerCase().indexOf('en') === 0 ? 'en' : 'fr';
  var LOCALE = LANG === 'en' ? 'en-GB' : 'fr-FR';
  var PCT = LANG === 'en' ? '%' : ' %';

  var I18N = {
    fr: {
      labels: { shifts: 'Postes par jour', shiftHours: 'Durée d’un poste', days: 'Jours de production par an', rate: 'Cadence nominale', output: 'Production totale par poste' },
      errPositive: function (l) { return '« ' + l + ' » doit être supérieur à zéro.'; },
      errPlanned: 'Les arrêts planifiés dépassent la durée du poste.',
      errRun: 'Les pannes et changements de série dépassent le temps de production planifié.',
      errScrap: 'Le taux de rebut doit être compris entre 0 et 100 %.',
      warnPerf: 'Votre production dépasse ce que la cadence nominale permet sur le temps de marche : la cadence saisie est probablement trop basse. La performance est plafonnée à 100 %.',
      modeMargin: 'Valorisation par la marge : chaque minute récupérée devient des unités vendues en plus, valorisées à votre marge sur coûts variables.',
      modeMarginUnsure: 'Valorisation par la marge, à confirmer : elle ne vaut que si cette ligne est bien votre goulot. Sinon, le gain réel se lit en heures économisées.',
      modeHours: 'Valorisation par les heures : sans volume supplémentaire à vendre (ou hors goulot), le gain se traduit en heures de ligne que vous n’aurez plus à payer (heures supplémentaires, postes, intérim).',
      wf: [['Temps', 'planifié'], ['Pannes'], ['Change-', 'ments'], ['Micro-', 'arrêts,', 'lenteurs'], ['Non-', 'qualité'], ['Temps', 'utile']],
      losses: { breakdowns: 'Pannes et arrêts non planifiés', changeovers: 'Changements de série et réglages', speed: 'Ralentissements et micro-arrêts', quality: 'Non-qualité (temps et matière)' },
      hoursYear: 'h/an',
      total: 'Total (plafond théorique, TRS 100 %)',
      pnlMargin: [['Chiffre d’affaires non réalisé', 'revenue'], ['dont marge sur coûts variables perdue', 'marginLost'], ['Matière rebutée', 'material']],
      pnlHours: [['Heures de ligne payées sans produire', 'hoursPaid'], ['Matière rebutée', 'material']],
      hidden: function (h, s, d) { return 'Vos pertes représentent <strong>' + h + ' heures</strong> de ligne par an, soit l’équivalent de <strong>' + s + ' postes</strong> ou <strong>' + d + ' jours</strong> de production : une usine cachée dans votre usine.'; },
      gapLower: function (p) { return 'Vous pensiez être à un TRS plus élevé : vos propres chiffres donnent <strong>' + p + ' points de moins</strong>. Seule une mesure automatique tranchera.'; },
      gapHigher: function (p) { return 'Vos chiffres donnent un TRS supérieur de <strong>' + p + ' points</strong> à votre estimation. Vérifiez la cadence nominale saisie : une cadence trop basse flatte le TRS.'; },
      gapEqual: 'Votre estimation et le calcul concordent. Reste à vérifier les micro-arrêts, que les relevés manuels captent rarement.',
      gainLabel: function (n) { return 'Gain annuel pour +' + n + ' points'; },
      sliderLabel: function (n) { return '+' + n + ' points de TRS'; },
      mailSubject: 'Calculateur TRS – demande d’analyse',
      mailIntro: 'Bonjour Manuel,\n\nJ’ai utilisé le calculateur de pertes TRS sur oee.phi-lean.com. Voici mes résultats :\n',
      mailOutro: '\nJe souhaite en parler et étudier un pilote Factbird de 6 semaines.\n\nNom :\nEntreprise :\nTéléphone :\n',
      mailLines: { oee: 'TRS calculé', apq: 'Disponibilité / Performance / Qualité', minute: 'Coût d’une minute d’arrêt', point: 'Valeur d’un point de TRS par an', gain: 'Gain annuel visé', mode: 'Mode de valorisation', modeMargin: 'marge', modeHours: 'heures économisées', inputs: 'Hypothèses' },
      printDate: 'Rapport généré le ',
      printInputsTitle: 'Hypothèses saisies',
      printFoot: 'Estimation fondée sur vos saisies, à confirmer par une mesure. Phi-Lean, distributeur agréé Factbird® en France – manuel@phi-lean.com – +33 7 62 24 65 51 – oee.phi-lean.com',
      inLabels: [['shifts', 'Postes par jour', ''], ['shiftHours', 'Durée d\u2019un poste', ' h'], ['days', 'Jours par an', ''], ['plannedStops', 'Arrêts planifiés', ' min/poste'], ['breakdowns', 'Pannes', ' min/poste'], ['changeovers', 'Changements de série', ' min/poste'], ['rate', 'Cadence nominale', ' u/h'], ['output', 'Production par poste', ' u'], ['scrap', 'Rebuts', ' %'], ['price', 'Prix de vente', ' €/u'], ['margin', 'Marge sur coûts variables', ' %'], ['lineCost', 'Coût horaire de ligne', ' €/h'], ['material', 'Coût matière rebutée', ' €/u'], ['declared', 'TRS estimé', ' %']],
      perMinute: '/min'
    },
    en: {
      labels: { shifts: 'Shifts per day', shiftHours: 'Shift length', days: 'Production days per year', rate: 'Ideal rate', output: 'Total output per shift' },
      errPositive: function (l) { return '“' + l + '” must be greater than zero.'; },
      errPlanned: 'Planned stops exceed the shift length.',
      errRun: 'Breakdowns and changeovers exceed the planned production time.',
      errScrap: 'Scrap rate must be between 0 and 100%.',
      warnPerf: 'Your output is higher than the ideal rate allows over the run time: the rate you entered is probably too low. Performance is capped at 100%.',
      modeMargin: 'Valued at margin: every minute recovered becomes extra units sold, valued at your contribution margin.',
      modeMarginUnsure: 'Valued at margin, to be confirmed: this only holds if this line is your bottleneck. Otherwise the real gain is hours saved.',
      modeHours: 'Valued in hours: with no extra volume to sell (or off the bottleneck), the gain becomes line hours you no longer pay for (overtime, shifts, temporary staff).',
      wf: [['Planned', 'time'], ['Break-', 'downs'], ['Change-', 'overs'], ['Minor', 'stops,', 'slow'], ['Quality', 'losses'], ['Valuable', 'time']],
      losses: { breakdowns: 'Breakdowns and unplanned stops', changeovers: 'Changeovers and adjustments', speed: 'Slow running and minor stops', quality: 'Quality losses (time and material)' },
      hoursYear: 'h/yr',
      total: 'Total (theoretical ceiling, 100% OEE)',
      pnlMargin: [['Revenue not realised', 'revenue'], ['of which contribution margin lost', 'marginLost'], ['Scrapped material', 'material']],
      pnlHours: [['Line hours paid without output', 'hoursPaid'], ['Scrapped material', 'material']],
      hidden: function (h, s, d) { return 'Your losses add up to <strong>' + h + ' line hours</strong> a year: the equivalent of <strong>' + s + ' shifts</strong> or <strong>' + d + ' days</strong> of production. A hidden factory inside your factory.'; },
      gapLower: function (p) { return 'You thought your OEE was higher: your own numbers give <strong>' + p + ' points less</strong>. Only automatic measurement will settle it.'; },
      gapHigher: function (p) { return 'Your numbers give an OEE <strong>' + p + ' points higher</strong> than your estimate. Check the ideal rate: a rate set too low flatters OEE.'; },
      gapEqual: 'Your estimate and the calculation agree. Minor stops remain to be checked: manual logs rarely capture them.',
      gainLabel: function (n) { return 'Annual gain for +' + n + ' points'; },
      sliderLabel: function (n) { return '+' + n + ' OEE points'; },
      mailSubject: 'OEE calculator – analysis request',
      mailIntro: 'Hello Manuel,\n\nI used the OEE loss calculator on oee.phi-lean.com. Here are my results:\n',
      mailOutro: '\nI would like to discuss them and look at a 6-week Factbird pilot.\n\nName:\nCompany:\nPhone:\n',
      mailLines: { oee: 'Calculated OEE', apq: 'Availability / Performance / Quality', minute: 'Cost of one minute of downtime', point: 'Value of one OEE point per year', gain: 'Target annual gain', mode: 'Valuation mode', modeMargin: 'margin', modeHours: 'hours saved', inputs: 'Assumptions' },
      printDate: 'Report generated on ',
      printInputsTitle: 'Your inputs',
      printFoot: 'Estimate based on your inputs, to be confirmed by measurement. Phi-Lean, authorised Factbird® distributor for France – manuel@phi-lean.com – +33 7 62 24 65 51 – oee.phi-lean.com',
      inLabels: [['shifts', 'Shifts per day', ''], ['shiftHours', 'Shift length', ' h'], ['days', 'Days per year', ''], ['plannedStops', 'Planned stops', ' min/shift'], ['breakdowns', 'Breakdowns', ' min/shift'], ['changeovers', 'Changeovers', ' min/shift'], ['rate', 'Ideal rate', ' u/h'], ['output', 'Output per shift', ' u'], ['scrap', 'Scrap', '%'], ['price', 'Selling price', ' €/u'], ['margin', 'Contribution margin', '%'], ['lineCost', 'Hourly line cost', ' €/h'], ['material', 'Scrapped material cost', ' €/u'], ['declared', 'Estimated OEE', '%']],
      perMinute: '/min'
    }
  };
  var T = I18N[LANG];

  function $(id) { return document.getElementById(id); }
  function nf(d) { return new Intl.NumberFormat(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function num(v, d) { return nf(d || 0).format(v); }
  function eur(v, d) {
    d = d || 0;
    return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  }
  function eurShort(v) {
    var a = Math.abs(v);
    if (a >= 1e6) return LANG === 'en' ? '€' + num(v / 1e6, 2) + 'm' : num(v / 1e6, 2) + '\u00a0M€';
    if (a >= 1e4) return LANG === 'en' ? '€' + num(v / 1e3, 0) + 'k' : num(v / 1e3, 0) + '\u00a0k€';
    return eur(v, 0);
  }
  function pct(v, d) { return num(v * 100, d === undefined ? 1 : d) + PCT; }
  function val(id) {
    var el = $(id); if (!el) return NaN;
    var s = String(el.value).trim().replace(/\s/g, '').replace(',', '.');
    if (s === '') return NaN;
    var v = parseFloat(s); return isFinite(v) ? v : NaN;
  }
  function radio(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }

  var FIELDS = ['shifts', 'shiftHours', 'days', 'plannedStops', 'breakdowns', 'changeovers', 'rate', 'output', 'scrap', 'price', 'margin', 'lineCost', 'material', 'declared', 'gain'];
  var DEFAULTS = {};

  function read() {
    var i = {};
    FIELDS.forEach(function (f) { i[f] = val(f); });
    ['plannedStops', 'breakdowns', 'changeovers', 'scrap', 'material'].forEach(function (f) { if (isNaN(i[f])) i[f] = 0; });
    i.sellMore = radio('sellMore');
    i.bottleneck = radio('bottleneck');
    if (isNaN(i.gain)) i.gain = 5;
    return i;
  }

  function compute(i) {
    var errors = [], warnings = [];
    ['shifts', 'shiftHours', 'days', 'rate', 'output'].forEach(function (k) { if (!(i[k] > 0)) errors.push(T.errPositive(T.labels[k])); });
    if (i.scrap < 0 || i.scrap >= 100) errors.push(T.errScrap);
    var planned = i.shiftHours * 60 - i.plannedStops;
    if (planned <= 0) errors.push(T.errPlanned);
    var down = i.breakdowns + i.changeovers;
    var run = planned - down;
    if (planned > 0 && run <= 0) errors.push(T.errRun);
    if (errors.length) return { errors: errors };

    var minPerUnit = 60 / i.rate;
    var idealOnRun = run / minPerUnit;
    var perfRaw = i.output / idealOnRun;
    if (perfRaw > 1.0001) warnings.push(T.warnPerf);
    var output = Math.min(i.output, idealOnRun);           // cap if rate too low
    var scrapUnits = output * i.scrap / 100;
    var good = output - scrapUnits;

    var A = run / planned, P = output / idealOnRun, Q = good / output;
    var oee = A * P * Q;

    var speedMin = Math.max(run - output * minPerUnit, 0);
    var qualityMin = scrapUnits * minPerUnit;
    var nShifts = i.shifts * i.days;

    var mode = (i.sellMore === 'yes' && i.bottleneck !== 'no') ? 'margin' : 'hours';
    var perMin = mode === 'margin' ? (i.rate / 60) * i.price * (i.margin / 100) : i.lineCost / 60;
    if (!(perMin >= 0)) perMin = 0;

    var losses = {
      breakdowns: { min: i.breakdowns * nShifts },
      changeovers: { min: i.changeovers * nShifts },
      speed: { min: speedMin * nShifts },
      quality: { min: qualityMin * nShifts }
    };
    var timeLossMin = 0;
    Object.keys(losses).forEach(function (k) { losses[k].eur = losses[k].min * perMin; timeLossMin += losses[k].min; });
    var material = scrapUnits * nShifts * (i.material || 0);
    losses.quality.eur += material;
    var totalEur = timeLossMin * perMin + material;

    var plannedMinYear = planned * nShifts;
    var valuePoint = plannedMinYear * 0.01 * perMin;
    var maxGain = Math.max(0, 100 - oee * 100);
    var gainPts = Math.max(0, Math.min(i.gain, maxGain));
    var gainEur = gainPts * valuePoint;

    var lostHours = timeLossMin / 60;
    var pnl = {
      revenue: (timeLossMin / minPerUnit) * i.price,
      marginLost: timeLossMin * perMin,
      hoursPaid: lostHours * i.lineCost,
      material: material
    };

    return {
      errors: [], warnings: warnings, mode: mode, A: A, P: P, Q: Q, oee: oee, perMin: perMin,
      losses: losses, totalEur: totalEur, valuePoint: valuePoint, gainPts: gainPts, gainEur: gainEur,
      plannedHoursYear: plannedMinYear / 60, valuableHoursYear: good * minPerUnit * nShifts / 60,
      lostHours: lostHours, hiddenShifts: lostHours / i.shiftHours, hiddenDays: lostHours / i.shiftHours / i.shifts,
      pnl: pnl
    };
  }

  // ---------- rendering ----------
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var COL = { blue: '#215F9A', turq: '#0F8A85', sun: '#D97706', coral: '#E4572E', ink: '#212529', grey: '#6B7280', border: '#D5E1EC' };

  function drawWaterfall(r) {
    var svg = $('waterfall'); if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = Math.max(340, Math.min(700, Math.round(svg.getBoundingClientRect().width) || 600));
    var H = 300, top = 28, bottom = 62, left = 4, right = 4;
    var fsVal = 13, fsLab = W < 480 ? 11 : 12;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var L = r.losses, P = r.plannedHoursYear;
    var steps = [
      { v: P, base: 0, c: COL.blue },
      { v: L.breakdowns.min / 60, c: COL.coral },
      { v: L.changeovers.min / 60, c: COL.sun },
      { v: L.speed.min / 60, c: COL.sun },
      { v: L.quality.min / 60, c: COL.coral },
      { v: r.valuableHoursYear, base: 0, c: COL.turq }
    ];
    var level = P;
    for (var k = 1; k <= 4; k++) { steps[k].base = level - steps[k].v; level -= steps[k].v; }
    var n = steps.length, slot = (W - left - right) / n, bw = slot * 0.62, ph = H - top - bottom;
    var y = function (h) { return top + ph - (h / P) * ph; };
    svg.appendChild(el('line', { x1: left, x2: W - right, y1: top + ph, y2: top + ph, stroke: COL.border, 'stroke-width': 1 }));
    steps.forEach(function (s, idx) {
      var x = left + idx * slot + (slot - bw) / 2;
      var y1 = y(s.base + s.v), y0 = y(s.base);
      var h = Math.max(y0 - y1, 1.5);
      svg.appendChild(el('rect', { x: x, y: y1, width: bw, height: h, rx: 3, fill: s.c }));
      if (idx > 0 && idx < n - 1 && idx < n) {
        var nx = left + (idx + 1) * slot + (slot - bw) / 2;
        svg.appendChild(el('line', { x1: x + bw, x2: nx, y1: y(s.base), y2: y(s.base), stroke: COL.grey, 'stroke-dasharray': '3 3', 'stroke-width': 1 }));
      }
      if (idx === 0) svg.appendChild(el('line', { x1: x + bw, x2: left + slot + (slot - bw) / 2, y1: y(P), y2: y(P), stroke: COL.grey, 'stroke-dasharray': '3 3', 'stroke-width': 1 }));
      var label = (idx > 0 && idx < n - 1 ? '−' : '') + num(s.v, 0);
      svg.appendChild(el('text', { x: x + bw / 2, y: y1 - 7, 'text-anchor': 'middle', 'font-size': fsVal, 'font-weight': 700, fill: COL.ink }, label));
      T.wf[idx].forEach(function (line, li) {
        svg.appendChild(el('text', { x: x + bw / 2, y: top + ph + 17 + li * (fsLab + 2), 'text-anchor': 'middle', 'font-size': fsLab, fill: COL.grey }, line));
      });
    });
    svg.appendChild(el('text', { x: W - right, y: 14, 'text-anchor': 'end', 'font-size': fsLab, fill: COL.grey }, T.hoursYear));
  }

  function drawLossBars(r) {
    var box = $('lossBars'); if (!box) return;
    var rows = ['breakdowns', 'changeovers', 'speed', 'quality'].map(function (k) { return { k: k, eur: r.losses[k].eur, min: r.losses[k].min }; })
      .sort(function (a, b) { return b.eur - a.eur; });
    var max = Math.max.apply(null, rows.map(function (x) { return x.eur; })) || 1;
    var colors = { breakdowns: COL.coral, changeovers: COL.sun, speed: COL.sun, quality: COL.coral };
    var html = rows.map(function (x) {
      var w = Math.max(2, x.eur / max * 100);
      return '<div class="lbar"><div class="lbar-head"><span>' + T.losses[x.k] + '</span><strong>' + eurShort(x.eur) + '</strong></div>' +
        '<div class="lbar-track"><div class="lbar-fill" style="width:' + w.toFixed(1) + '%;background:' + colors[x.k] + '"></div></div>' +
        '<div class="lbar-sub">' + num(x.min / 60, 0) + ' ' + T.hoursYear + '</div></div>';
    }).join('');
    html += '<div class="lbar-total"><span>' + T.total + '</span><strong>' + eurShort(r.totalEur) + '</strong></div>';
    box.innerHTML = html;
  }

  function renderPnl(r) {
    var box = $('pnl'); if (!box) return;
    var rows = r.mode === 'margin' ? T.pnlMargin : T.pnlHours;
    box.innerHTML = rows.map(function (row, i) {
      var sub = (r.mode === 'margin' && i === 1) ? ' class="sub"' : '';
      return '<tr' + sub + '><td>' + row[0] + '</td><td>' + eur(r.pnl[row[1]], 0) + '</td></tr>';
    }).join('');
  }

  function setText(id, t) { var e = $(id); if (e) e.textContent = t; }
  function setHTML(id, h) { var e = $(id); if (e) e.innerHTML = h; }

  var last = null;
  function update() {
    var i = read();
    var gainOut = $('gainOut'); if (gainOut) gainOut.textContent = T.sliderLabel(i.gain);
    var r = compute(i);
    var msg = $('messages');
    var results = $('results');
    if (r.errors.length) {
      msg.innerHTML = r.errors.map(function (e) { return '<p class="msg msg-err">' + e + '</p>'; }).join('');
      results.classList.add('is-invalid');
      last = null;
      ['sumOee', 'sumMinute', 'sumPoint'].forEach(function (id) { setText(id, '–'); });
      return;
    }
    results.classList.remove('is-invalid');
    msg.innerHTML = r.warnings.map(function (w) { return '<p class="msg msg-warn">' + w + '</p>'; }).join('');
    last = { i: i, r: r };

    setText('kpiOee', pct(r.oee, 1));
    setText('kpiMinute', eur(r.perMin, r.perMin < 100 ? 2 : 0));
    setText('kpiPoint', eurShort(r.valuePoint));
    setText('kpiGain', eurShort(r.gainEur));
    setText('kpiGainLabel', T.gainLabel(num(r.gainPts, r.gainPts % 1 ? 1 : 0)));
    setText('sumOee', pct(r.oee, 1));
    setText('sumMinute', eur(r.perMin, r.perMin < 100 ? 2 : 0));
    setText('sumPoint', eurShort(r.valuePoint));

    [['A', r.A], ['P', r.P], ['Q', r.Q]].forEach(function (p) {
      setText('val' + p[0], pct(p[1], 1));
      var f = $('bar' + p[0]); if (f) f.style.width = Math.max(0, Math.min(100, p[1] * 100)).toFixed(1) + '%';
    });

    var note = r.mode === 'hours' ? T.modeHours : (i.bottleneck === 'unsure' ? T.modeMarginUnsure : T.modeMargin);
    setText('modeNote', note);

    var gap = $('gap');
    if (gap) {
      if (i.declared > 0 && i.declared <= 100) {
        var diff = i.declared - r.oee * 100;
        gap.hidden = false;
        gap.innerHTML = Math.abs(diff) < 1 ? T.gapEqual : (diff > 0 ? T.gapLower(num(diff, 1)) : T.gapHigher(num(-diff, 1)));
      } else { gap.hidden = true; }
    }

    setHTML('hidden', T.hidden(num(r.lostHours, 0), num(r.hiddenShifts, 0), num(r.hiddenDays, 0)));
    drawWaterfall(r);
    drawLossBars(r);
    renderPnl(r);
    var pd = $('printDate'); if (pd) pd.textContent = T.printDate + new Date().toLocaleDateString(LOCALE);
    var pi = $('printInputs');
    if (pi) {
      var cells = T.inLabels.filter(function (x) { return !isNaN(i[x[0]]); }).map(function (x) { return '<td>' + x[1] + '</td><td>' + new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 }).format(i[x[0]]) + x[2] + '</td>'; });
      var rows = ''; for (var c = 0; c < cells.length; c += 2) rows += '<tr>' + cells[c] + (cells[c + 1] || '<td></td><td></td>') + '</tr>';
      pi.innerHTML = '<h4>' + T.printInputsTitle + '</h4><table>' + rows + '</table>';
    }
    var pf = $('printFoot'); if (pf) pf.textContent = T.printFoot;
  }

  function mailtoHref() {
    if (!last) return 'mailto:manuel@phi-lean.com';
    var r = last.r, i = last.i, L = T.mailLines;
    var lines = [
      L.oee + ' : ' + pct(r.oee, 1),
      L.apq + ' : ' + pct(r.A, 1) + ' / ' + pct(r.P, 1) + ' / ' + pct(r.Q, 1),
      L.minute + ' : ' + eur(r.perMin, 2),
      L.point + ' : ' + eur(r.valuePoint, 0),
      L.gain + ' (+' + num(r.gainPts, 1) + ' pts) : ' + eur(r.gainEur, 0),
      L.mode + ' : ' + (r.mode === 'margin' ? L.modeMargin : L.modeHours),
      '',
      L.inputs + ' : ' + i.shifts + ' x ' + i.shiftHours + ' h, ' + i.days + ' j, cadence ' + i.rate + ' u/h, production ' + i.output + ' u/poste, rebut ' + i.scrap + ' %'
    ];
    if (LANG === 'en') lines[lines.length - 1] = L.inputs + ': ' + i.shifts + ' x ' + i.shiftHours + ' h, ' + i.days + ' days, rate ' + i.rate + ' u/h, output ' + i.output + ' u/shift, scrap ' + i.scrap + '%';
    var body = T.mailIntro + '\n' + lines.join('\n') + '\n' + T.mailOutro;
    return 'mailto:manuel@phi-lean.com?subject=' + encodeURIComponent(T.mailSubject) + '&body=' + encodeURIComponent(body);
  }

  function init() {
    if (!$('calc-form')) return;
    FIELDS.forEach(function (f) { var e = $(f); if (e) DEFAULTS[f] = e.value; });
    var radios = {}; document.querySelectorAll('#calc-form input[type=radio]:checked').forEach(function (r) { radios[r.name] = r.value; });
    var timer = null;
    $('calc-form').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(update, 60); });
    $('calc-form').addEventListener('change', update);
    $('calc-form').addEventListener('submit', function (e) { e.preventDefault(); update(); });
    var g = $('gain'); if (g) g.addEventListener('input', update);
    var p = $('btnPrint'); if (p) p.addEventListener('click', function () { update(); window.print(); });
    window.addEventListener('beforeprint', function () { var d = document.querySelector('.method'); if (d) d.open = true; });
    var rt = null; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (last) drawWaterfall(last.r); }, 150); });
    var m = $('btnMail'); if (m) m.addEventListener('click', function () { update(); m.setAttribute('href', mailtoHref()); });
    var rs = $('btnReset'); if (rs) rs.addEventListener('click', function () {
      FIELDS.forEach(function (f) { var e = $(f); if (e) e.value = DEFAULTS[f]; });
      Object.keys(radios).forEach(function (n) { var r = document.querySelector('input[name="' + n + '"][value="' + radios[n] + '"]'); if (r) r.checked = true; });
      update();
    });
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  // expose for tests
  window.PhiLeanOEE = { compute: compute };
})();
