function volumenBalik(distancia) {
  const d = parseFloat(distancia);
  if (isNaN(d) || d < 0) return null;
  const resultado = Math.round(d * 20);
  return resultado >= 0 ? resultado : null;
}

function volumenGoecke(altura) {
  const h = parseFloat(altura);
  if (isNaN(h) || h < 0) return null;
  const resultado = Math.round(h * 90);
  return resultado >= 0 ? resultado : null;
}

function volumenEibenberger(baseDiafragma) {
  const b = parseFloat(baseDiafragma);
  if (isNaN(b) || b < 0) return null;
  const resultado = Math.round((47.6 * b) - 837);
  return resultado >= 0 ? resultado : null;
}

function calcularPromedio(...valores) {
  const nums = valores.filter(v => typeof v === "number" && v >= 0);
  return nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null;
}

function calcularVolumenPulmon({ distancia_pared, base_diafragma, altura_derrame }) {
  const resultado = {};

  const balik = volumenBalik(distancia_pared);
  const eibenberger = volumenEibenberger(base_diafragma);
  const goecke = volumenGoecke(altura_derrame);

  resultado.balik = balik;
  resultado.eibenberger = eibenberger;
  resultado.goecke = goecke;
  resultado.promedio = calcularPromedio(balik, eibenberger, goecke);

  // Detectar si hubo algún valor inválido
  resultado.alerta = [balik, eibenberger, goecke].some(v => v === null);

  return resultado;
}

module.exports = {
  calcularVolumenPulmon
};


