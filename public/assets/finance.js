const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0
});
const opening = 10_000_000;
const sale = 12_000_000;
const purchase = 8_000_000;
const restockDay = 20;
const horizon = 45;

export function scenario(days, freight) {
  if (![15, 30, 45].includes(days) || ![500_000, 1_000_000, 1_500_000].includes(freight)) {
    throw new RangeError('Plazo o flete fuera de las opciones de la simulación.');
  }
  const events = [
    {day: 0, label: 'Pago de papa y flete', amount: -purchase - freight},
    {day: restockDay, label: 'Próxima compra', amount: -3_000_000},
    {day: days, label: 'Cobro de la venta', amount: sale}
  ].sort((a, b) => a.day - b.day);
  let balance = opening;
  let minimum = opening;
  let shortDays = 0;
  for (const [index, event] of events.entries()) {
    balance += event.amount;
    event.balance = balance;
    minimum = Math.min(minimum, balance);
    if (balance < 0) shortDays += (events[index + 1]?.day ?? horizon) - event.day;
  }
  return {events, minimum, shortDays, margin: sale - purchase - freight, gap: Math.max(0, -minimum)};
}

// The final 12 SVG units make the closing balance visible even for day 45.
function draw(events) {
  const x = day => 48 + 330 * day / horizon;
  const y = balance => 130 - balance * 8 / 1_000_000;
  return 'M48 ' + y(opening) + events.map(e => ' H' + x(e.day) + ' V' + y(e.balance)).join('') + ' H390';
}

function mount(panel) {
  const find = id => panel.querySelector('#fi-' + id);
  const days = find('days');
  const cost = find('cost');
  function render() {
    const validDays = ['15', '30', '45'].includes(days.value);
    const validCost = ['500000', '1000000', '1500000'].includes(cost.value);
    if (!validDays || !validCost) {
      find('results').hidden = true;
      find('message').textContent = 'Selecciona un plazo y un flete de la lista para calcular los saldos.';
      return;
    }
    const {events, margin, minimum, gap, shortDays} = scenario(Number(days.value), Number(cost.value));
    find('margin').textContent = cop.format(margin);
    find('gap').textContent = cop.format(gap);
    find('gap').classList.toggle('short', gap > 0);
    find('events').replaceChildren(...events.map(({day, label, balance}) => {
      const item = document.createElement('li');
      const value = document.createElement('b');
      value.textContent = cop.format(balance);
      if (balance < 0) value.className = 'short';
      item.append((day ? 'Día ' + day : 'Hoy') + ' · ' + label, value);
      return item;
    }));
    find('line').setAttribute('d', draw(events));
    find('results').hidden = false;
    find('message').textContent = gap
      ? 'Necesitas cubrir ' + cop.format(gap) + ' durante ' + shortDays + ' días, desde la compra del día ' + restockDay + ' hasta el cobro.'
      : 'Cobras antes de la próxima compra. Tu saldo mínimo es ' + cop.format(minimum) + '.';
  }
  for (const control of [days, cost]) {
    control.addEventListener('change', render);
    control.disabled = false;
  }
  window.addEventListener('pageshow', render);
  render();
  const shortcut = document.querySelector('.fit-float');
  if (shortcut && typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(([entry]) => {
      shortcut.classList.toggle('fi-hidden', entry.isIntersecting);
    }).observe(panel);
  }
}

if (typeof document !== 'undefined') {
  const panel = document.querySelector('#finanzas .fi-panel');
  if (panel) mount(panel);
}
