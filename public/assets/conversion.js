'use strict';
(()=>{
 const scenarios=Object.freeze({
  "despachos": {
    "title": "De la carga a la entrega",
    "copy": "Registra la mercancía, el conductor y el destino. Consulta qué se entregó y qué queda pendiente.",
    "scenario": "dispatch",
    "demo": "Ver despachos ↗",
    "whatsapp": "https://wa.me/573053848911?text=Hola%2C%20me%20interesa%20conocer%20Agrodespacho.%20Quisiera%20una%20demostraci%C3%B3n%20gratuita%20enfocada%20en%20Despachos%20y%20entregas."
  },
  "inventario": {
    "title": "Sabe qué puedes vender",
    "copy": "Relaciona compras, bultos o kilos, lotes y reservas para conocer la mercancía disponible.",
    "scenario": "inventory",
    "demo": "Ver inventario ↗",
    "whatsapp": "https://wa.me/573053848911?text=Hola%2C%20me%20interesa%20conocer%20Agrodespacho.%20Quisiera%20una%20demostraci%C3%B3n%20gratuita%20enfocada%20en%20Compras%20y%20existencias."
  },
  "cuentas": {
    "title": "Entiende cuánto te deben",
    "copy": "Relaciona valores de compra y venta con las entregas y las cuentas pendientes. Revisa los costos antes de cerrar una operación.",
    "scenario": "finance",
    "demo": "Ver finanzas ↗",
    "whatsapp": "https://wa.me/573053848911?text=Hola%2C%20me%20interesa%20conocer%20Agrodespacho.%20Quisiera%20una%20demostraci%C3%B3n%20gratuita%20enfocada%20en%20Precios%20y%20cuentas."
  }
});
 const section=document.getElementById('encuentra-tu-solucion');
 if(!section)return;
 const buttons=[...section.querySelectorAll('[data-fit]')];
 const title=document.getElementById('fit-result-title'),copy=document.getElementById('fit-result-copy'),demo=document.getElementById('fit-demo'),whatsapp=document.getElementById('fit-whatsapp');
 function select(key){if(!Object.hasOwn(scenarios,key))return;const s=scenarios[key];buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.fit===key)));title.textContent=s.title;copy.textContent=s.copy;demo.setAttribute('data-view',s.scenario);demo.textContent=s.demo;whatsapp.href=s.whatsapp;}
 buttons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.fit)));
 
})();
