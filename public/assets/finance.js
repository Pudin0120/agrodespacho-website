const find = id => document.getElementById('fi-' + id);
const cop = new Intl.NumberFormat('es-CO', {style:'currency', currency:'COP', maximumFractionDigits:0});

export function scenario(days, freight) {
  const sale = 12000000, purchase = 8000000;
  const events = [
    {day:0, label:'Pago de papa y flete', amount:-purchase - freight},
    {day:20, label:'Próxima compra', amount:-3000000},
    {day:days, label:'Cobro de la venta', amount:sale}
  ].sort((a,b) => a.day - b.day);
  let balance = 10000000;
  for (const event of events) {
    balance += event.amount;
    event.balance = balance;
  }
  return {events, margin:sale - purchase - freight, gap:Math.max(0,...events.map(e => -e.balance))};
}

function render() {
  const days = Number(find('days').value);
  const {events, margin, gap} = scenario(days, Number(find('cost').value));
  find('margin').textContent = cop.format(margin);
  find('gap').textContent = cop.format(gap);
  find('gap').classList.toggle('short', gap > 0);
  find('message').textContent = gap
    ? 'Necesitas cubrir ' + cop.format(gap) + ' durante ' + (days - 20) + ' días, desde la compra del día 20 hasta el cobro.'
    : 'Cobras antes de la próxima compra. Tu saldo mínimo es ' + cop.format(events[0].balance) + '.';
  let path = 'M48 50';
  find('events').replaceChildren(...events.map(({day,label,balance}) => {
    path += ' H' + (48 + day * 7.3) + ' V' + (130 - balance * 8 / 1000000);
    const item = document.createElement('li');
    const value = document.createElement('b');
    value.textContent = cop.format(balance);
    if (balance < 0) value.className = 'short';
    item.append((day ? 'Día ' + day : 'Hoy') + ' · ' + label, value);
    return item;
  }));
  find('line').setAttribute('d', path + ' H390');
}
if (typeof document !== 'undefined') {
  for (const id of ['days','cost']) find(id).addEventListener('change', render);
  render();
}

// Keep the floating contact shortcut clear of the cash balances.
if (typeof IntersectionObserver !== 'undefined' && typeof document !== 'undefined') {
  const shortcut = document.querySelector('.fit-float');
  if (shortcut) {
    new IntersectionObserver(([entry]) => {
      shortcut.classList.toggle('fi-hidden', entry.isIntersecting);
    }).observe(document.querySelector('.fi-panel'));
  }
}
