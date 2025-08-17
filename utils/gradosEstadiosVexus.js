function calcularVexusGrado({ diametro_VCI, doppler_VH, doppler_VP, doppler_IR }) {
  const vci = parseFloat(String(diametro_VCI).replace(",", ".").trim());
  if (isNaN(vci)) return null;

  if (vci < 2) return 0;

  const dopplers = [doppler_VH, doppler_VP, doppler_IR].map(v => {
    const val = String(v ?? "").trim().toLowerCase();
    return val;
  });

  if (dopplers.some(v => v === "" || v === "indeterminado")) return null;

  const graves = dopplers.filter(v => v === "grave").length;
  const leves = dopplers.filter(v => v === "leve").length;
  const normales = dopplers.filter(v => v === "normal").length;

  if (graves >= 2) return 3;
  if (graves === 1) return 2;
  if (leves >= 1) return 1;
  if (normales === 3) return 0;

  return null;
}

function calcularVexusEstadio({ diametro_VCI, doppler_VH, doppler_VP, doppler_IR }) {
  const vci = parseFloat(String(diametro_VCI).replace(",", ".").trim());
  if (isNaN(vci)) return null;

  if (vci < 2) return "A";

  const dopplers = [doppler_VH, doppler_VP, doppler_IR].map(v => {
    const val = String(v ?? "").trim().toLowerCase();
    return val;
  });

  if (dopplers.some(v => v === "" || v === "indeterminado")) return null;

  const graves = dopplers.filter(v => v === "grave").length;
  const leves = dopplers.filter(v => v === "leve").length;

  if (graves >= 2) return "E";
  if (graves === 1) return "C";
  if (leves >= 2) return "B";
  if (leves === 1) return "A";

  return "A";
}


module.exports = {
  calcularVexusGrado,
  calcularVexusEstadio
};


