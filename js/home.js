(() => {
  'use strict';

  const formations = {
    '4-3-3': [[50, 89], [15, 70], [38, 74], [62, 74], [85, 70], [50, 54], [28, 43], [72, 43], [18, 22], [50, 17], [82, 22]],
    '4-2-3-1': [[50, 89], [15, 70], [38, 74], [62, 74], [85, 70], [34, 55], [66, 55], [18, 35], [50, 35], [82, 35], [50, 16]],
    '3-5-2': [[50, 89], [24, 73], [50, 75], [76, 73], [13, 45], [32, 51], [50, 43], [68, 51], [87, 45], [35, 20], [65, 20]],
  };
  const namespace = 'http://www.w3.org/2000/svg';
  const players = document.getElementById('formation-players');
  const title = document.getElementById('pitch-title');
  const buttons = document.querySelectorAll('[data-formation]');

  function renderFormation(name) {
    const markers = formations[name].map(([x, y], index) => {
      const marker = document.createElementNS(namespace, 'g');
      marker.setAttribute('class', index === 0 ? 'player player-keeper' : 'player');
      marker.setAttribute('transform', `translate(${x * 3.6}, ${y * 4.2})`);
      const circle = document.createElementNS(namespace, 'circle');
      circle.setAttribute('r', '13');
      const number = document.createElementNS(namespace, 'text');
      number.textContent = index + 1;
      marker.append(circle, number);
      return marker;
    });
    players.replaceChildren(...markers);
    title.textContent = `${name} formation preview`;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.formation === name)));
  }

  buttons.forEach(button => button.addEventListener('click', () => renderFormation(button.dataset.formation)));
  renderFormation('4-3-3');
})();
