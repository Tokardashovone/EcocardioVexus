// Funciones para gravedad en grados y estadio vexus

function calcularVexusGrado({ diametro_VCI, doppler_VH, doppler_VP, doppler_IR }) {
  const vci = parseFloat(diametro_VCI);
  const dopplers = [doppler_VH, doppler_VP, doppler_IR];

  if (isNaN(vci) || dopplers.includes("indeterminado")) return null;

  if (vci < 2) return 0;

  const graves = dopplers.filter(v => v === "grave").length;
  const leves = dopplers.filter(v => v === "leve").length;

  if (graves >= 2) return 3;
  if (graves === 1) return 2;
  if (leves >= 1) return 1;

  return 0;
}

function calcularVexusEstadio({ diametro_VCI, doppler_VH, doppler_VP, doppler_IR }) {
  const vci = parseFloat(diametro_VCI);
  const dopplers = [doppler_VH, doppler_VP, doppler_IR];

  if (isNaN(vci) || dopplers.includes("indeterminado")) return null;

  const graves = dopplers.filter(v => v === "grave").length;
  const leves = dopplers.filter(v => v === "leve").length;

  if (vci < 2) return "A"; // Sin congestión

  if (graves >= 2) return "E";
  if (graves === 1) return "C";
  if (leves >= 2) return "B";
  if (leves === 1) return "A";

  return "A"; // Todos normales
}

module.exports = {
  calcularVexusGrado,
  calcularVexusEstadio
};

