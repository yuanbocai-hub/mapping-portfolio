(() => {
  'use strict';
  const data = window.WR9;
  const get = id => document.getElementById('r9-' + id);
  if (!data || !get('chart')) return;
  function controls(id, change) {
    const buttons = [...get(id).querySelectorAll('button')];
    buttons.forEach((button, selected) => {
      button.onclick = () => {
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)));
        change(selected);
      };
    });
  }

  function flood(which) {
    const x = (day, hour) => 77 + (day - 15 + (hour - 8) / 24) * 51;
    const y = q => 44 + (37000 - q) * 0.010;
    const label = ['08:00', '14:00', '08:00 and 14:00'][which];
    let svg = '<svg viewBox="0 0 520 292" role="img" aria-label="15 to 23 June 2024. Dahuangjiangkou discharge at ' +
      label + '. Controlled storage began at the dam on 21 June at 06:00.">';
    for (let n = 15; n <= 35; n += 5) {
      const h = y(n * 1000);
      svg += '<path d="M65 ' + h + 'H513" stroke="#dce4df"/><text x="58" y="' +
        (h + 5) + '" text-anchor="end" fill="#465f62">' + n + ',000</text>';
    }
    const pos = x(21, 6);
    svg += '<path d="M' + pos + ' 27V264" stroke="#93612e" stroke-dasharray="4 4" stroke-width="1.5"/>' +
      '<text x="' + pos + '" y="18" text-anchor="end" fill="#855024">21 Jun · 06:00  Storage begins at the dam</text>';
    for (const [day, am, pm] of data.q) {
      svg += '<text x="' + x(day, 11) + '" y="285" fill="#435d5e" text-anchor="middle">' + day + '</text>';
      if (which !== 1) svg += '<circle cx="' + x(day, 8) + '" cy="' + y(am) +
        '" r="5.2" fill="#086b61"><title>' + day + ' June · 08:00 · ' + am.toLocaleString('en-US') + ' m³/s</title></circle>';
      if (which !== 0) svg += '<path transform="translate(' + x(day, 14) + ' ' + y(pm) +
        ')" d="M0 -6L6 0 0 6 -6 0Z" fill="#a35729"><title>' + day + ' June · 14:00 · ' +
        pm.toLocaleString('en-US') + ' m³/s</title></path>';
    }
    get('chart').innerHTML = svg + '</svg>';
  }
  controls('hours', flood);
  flood(2);
})();
