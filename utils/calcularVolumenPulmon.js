function volumenBalik(distancia) {
  const d = parseFloat(distancia);
  return isNaN(d) ? null : Math.round(d * 20);
}

function volumenGoecke(altura) {
  const h = parseFloat(altura);
  return isNaN(h) ? null : Math.round(h * 90);
}

function volumenEibenberger(baseDiafragma) {
  const b = parseFloat(baseDiafragma);
  return isNaN(b) ? null : Math.round((47.6 * b) - 837);
}

function calcularPromedio(...valores) {
  const nums = valores.filter(v => typeof v === "number");
  return nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null;
}

function calcularVolumenPulmon({ distancia_pared, base_diafragma, altura_derrame }) {
  const resultado = {};

  if (distancia_pared) {
    resultado.balik = volumenBalik(distancia_pared);
  }

  if (base_diafragma) {
    resultado.eibenberger = volumenEibenberger(base_diafragma);
  }

  if (altura_derrame) {
    resultado.goecke = volumenGoecke(altura_derrame);
  }

  resultado.promedio = calcularPromedio(
    resultado.balik,
    resultado.eibenberger,
    resultado.goecke
  );

  return resultado;
}

module.exports = {
  calcularVolumenPulmon
};
