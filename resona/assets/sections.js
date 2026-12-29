// SectionRenderTests uses one quarter note per section at 44.1 kHz.
// Keep the original, readable diagram in place when JavaScript is disabled.
(() => {
  const chart = document.querySelector('#example');
  const row = chart.querySelector('.strips');
  const cells = Object.fromEntries([...row.children].map(cell => [cell.dataset.section, cell]));
  const controls = chart.querySelector('.options');
  const steps = [
    ['ABC', 'Three beats at different tempos. Each colored block shows the length of one beat and the fade on the first audio track.'],
    ['BCA', 'Move A to the end. Its fade travels with the section. The order changes, but the total length stays the same.'],
    ['BCAB', 'Copy B to the end. At 60 BPM, that single beat adds exactly one second, or 44,100 frames.'],
    ['BAB', 'Delete C and reopen the project. The test compares both channels against the original samples in B, A, B order.']
  ];
  function show(index) {
    const [order, description] = steps[index];
    const parts = [...order].map(key => cells[key].cloneNode(true));
    const frames = parts.reduce((sum, part) => sum + Number(part.dataset.frames), 0);
    row.replaceChildren(...parts);
    chart.querySelector('output').textContent = frames.toLocaleString('en-US') + ' frames';
    chart.querySelector('[data-description]').textContent = description;
    [...controls.children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  }
  [...controls.children].forEach((button, i) => button.addEventListener('click', () => show(i)));
  controls.hidden = false;
})();
