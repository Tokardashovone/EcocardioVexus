// Funciones auxiliares  para las escalas Glasgow, Apache2, Saps2 y Sofa

function calcularGlasgow(body) {
  const ocular = parseInt(body.apertura_ocular) || 0;
  const verbal = parseInt(body.respuesta_verbal) || 0;
  const motora = parseInt(body.respuesta_motora) || 0;
  return ocular + verbal + motora;
}

// Funciones simplificadas para SAPS II, SOFA y APACHE II (modelo base)

// SAPS II

function calcularSAPS2(body) {
  let score = 0;

  // 🧓 Edad
  const edad = parseInt(body.edad);
  if (!isNaN(edad)) {
    if (edad <= 40) score += 0;
    else if (edad <= 60) score += 7;
    else if (edad <= 70) score += 12;
    else if (edad <= 75) score += 15;
    else score += 18;
  }

  // 🧰 Tipo de ingreso (quirúrgico urgente = +8)
  if (body.tipo_intervencion === "urgente") {
    score += 8;
  }

  // 🧠 Glasgow (puntuación inversa)
  
const glasgow = calcularGlasgow(body);
score += (15 - glasgow);


  // 🌡️ Temperatura
  const temp = parseFloat(body.temperatura);
  if (!isNaN(temp)) {
    if (temp < 39) score += 0;
    else if (temp >= 39 && temp < 40) score += 3;
    else score += 6;
  }

  // 🚽 Diuresis (ml/día) — puedes recoger este campo como `diuresis`
  
const diuresisHora = parseFloat(body.diuresis_ml_hora);
const diuresisEstimadaDia = diuresisHora * 24; // estimación si mantiene el ritmo en 24h

if (!isNaN(diuresisEstimadaDia)) {
  if (diuresisEstimadaDia < 500) score += 11;
  else if (diuresisEstimadaDia < 1000) score += 4;
  // >1000 no suma puntos
}


  // 🧪 Urea
  const urea = parseFloat(body.urea);
  if (!isNaN(urea)) {
    if (urea > 10) score += 6;
  }

  // 🩸 Leucocitos
  const leucocitos = parseFloat(body.leucocitos);
  if (!isNaN(leucocitos)) {
    if (leucocitos < 1) score += 11;
    else if (leucocitos < 5) score += 5;
    else if (leucocitos > 20) score += 3;
  }

  // ⚡ Sodio
  const sodio = parseFloat(body.sodio);
  if (!isNaN(sodio)) {
    if (sodio < 125 || sodio > 145) score += 5;
  }

  // ⚡ Potasio
  const potasio = parseFloat(body.potasio);
  if (!isNaN(potasio)) {
    if (potasio < 3 || potasio > 5.5) score += 3;
  }

  // 🫁 Bicarbonato
  const bicarbonato = parseFloat(body.bicarbonato);
  if (!isNaN(bicarbonato)) {
    if (bicarbonato < 15) score += 6;
    else if (bicarbonato < 20) score += 3;
  }

  // 🟡 Bilirrubina
  const bilirrubina = parseFloat(body.bilirrubina);
  if (!isNaN(bilirrubina)) {
    if (bilirrubina > 4) score += 4;
  }

  // 🫁 PaFi (PaO2 / FiO2)
  const paO2 = parseFloat(body.paO2);
  const fiO2 = parseFloat(body.FiO2);
  if (!isNaN(paO2) && !isNaN(fiO2) && fiO2 > 0) {
    const pafi = paO2 / fiO2;
    if (pafi < 200) score += 9;
    else if (pafi < 300) score += 6;
  }

  // 🩺 Enfermedades crónicas (ejemplo con antecedentes)

const antecedentesSAPS2 = [
  body.cronica,
  body.enfermedad_del_seno, 
  body.tipo_IAM,
  body.trasplante_renal,
  body.grado_irc === "grave",
  body.gravedad_hepatopatia === "c" || body.gravedad_meld === "mayor_30",
  body.tipo_EPOC, // presencia de EPOC
  body.tipo_oncologia,
  body.tipo_diabetes,
  body.control_HTA,
  body.tipo_diseccion,
  body.tipo_ACV,
  body.vasculopatia_periferica,
  body.ETEV,
  body.cd4_cifra,
  body.dilatada,
  body.hipertrofica_obstructiva,
  body.restrictiva,
  body.clase_funcional === "clase III" || body.clase_funcional === "clase IV",
  body.neumopatias_intersticiales,
  body.tipo_distrofias,
  body.neoplasia,
  body.tipo_demencias,
  body.granulomatosis_wegener,
  body.tromboangeitis_obliterante,
  body.lupus_eritematoso,
  body.artritis_reumatoide,
  body.esclerosis_multiple,
  body.mielomeningocele,
  body.paralisis_cerebral,
  body.sindrome_sjogren,
  body.diabetes_insipida,
  body.hemofilia_a,
  body.parkinson,
  body.ela,
  body.cor_pulmonale
];


const cronicos = antecedentesSAPS2.filter(Boolean);
score += cronicos.length * 6; // cada enfermedad suma 6 puntos según la escala


  return score;
}

// SOFA

function calcularSOFA(body) {
  let score = 0;

  // 🫁 1. Respiratorio – PaO2 / FiO2
  const paO2 = parseFloat(body.paO2);
  const fiO2 = parseFloat(body.FiO2);
  if (!isNaN(paO2) && !isNaN(fiO2) && fiO2 > 0) {
    const pafi = paO2 / fiO2;
    if (pafi >= 400) score += 0;
    else if (pafi >= 300) score += 1;
    else if (pafi >= 200) score += 2;
    else if (pafi >= 100) score += 3;
    else score += 4;
  }

  // 🧬 2. Coagulación – Plaquetas
  const plaquetas = parseInt(body.plaquetas);
  if (!isNaN(plaquetas)) {
    if (plaquetas >= 150000) score += 0;
    else if (plaquetas >= 100000) score += 1;
    else if (plaquetas >= 50000) score += 2;
    else if (plaquetas >= 20000) score += 3;
    else score += 4;
  }

  // 🟡 3. Hepático – Bilirrubina
  const bilirrubina = parseFloat(body.bilirrubina);
  if (!isNaN(bilirrubina)) {
    if (bilirrubina < 1.2) score += 0;
    else if (bilirrubina < 2.0) score += 1;
    else if (bilirrubina < 6.0) score += 2;
    else if (bilirrubina < 12.0) score += 3;
    else score += 4;
  }

  // ❤️ 4. Cardiovascular – PA media y noradrenalina
  const pam = parseFloat(body.presion_media);
  const noradrenalina = parseFloat(body.noradrenalina);
  if (!isNaN(noradrenalina) && noradrenalina > 0.1) {
    score += 4;
  } else if (!isNaN(noradrenalina) && noradrenalina > 0.0) {
    score += 3;
  } else if (!isNaN(pam)) {
    if (pam >= 70) score += 0;
    else score += 1;
  }

  // 🧠 5. Neurológico – Glasgow
  const glasgow = calcularGlasgow(body);
  if (!isNaN(glasgow)) {
    if (glasgow === 15) score += 0;
    else if (glasgow >= 13) score += 1;
    else if (glasgow >= 10) score += 2;
    else if (glasgow >= 6) score += 3;
    else score += 4;
  }

  // 🩺 6. Renal – Creatinina y Diuresis estimada
  const creatinina = parseFloat(body.cr);
  const diuresisHora = parseFloat(body.diuresis_ml_hora);
  const diuresisEstimada = diuresisHora * 24;

  if (!isNaN(creatinina)) {
    if (creatinina < 1.2) score += 0;
    else if (creatinina < 2.0) score += 1;
    else if (creatinina < 3.5) score += 2;
    else if (creatinina < 5.0) score += 3;
    else score += 4;
  }

  if (!isNaN(diuresisEstimada)) {
    if (diuresisEstimada < 500) score += 1;
    if (diuresisEstimada < 200) score += 3;
  }

  return score;
}


// APACHE2

function calcularAPACHE2(body) {
  let score = 0;

  // 🧓 Edad
  const edad = parseInt(body.edad);
  if (!isNaN(edad)) {
    if (edad >= 75) score += 6;
    else if (edad >= 65) score += 5;
    else if (edad >= 55) score += 3;
    else if (edad >= 45) score += 2;
    else if (edad >= 25) score += 0;
    else score += 1;
  }

  // 🌡️ Temperatura (°C)
  const temp = parseFloat(body.temperatura);
  if (!isNaN(temp)) {
    if (temp < 29.9 || temp > 41) score += 4;
    else if (temp < 32.9 || temp > 39) score += 3;
    else if (temp < 33.9 || temp > 38.4) score += 2;
    else if (temp < 35.9 || temp > 38.9) score += 1;
  }

  // ❤️ Presión arterial media
  const pam = parseFloat(body.presion_media);
  if (!isNaN(pam)) {
    if (pam < 70) score += 4;
    else if (pam >= 70 && pam <= 109) score += 0;
    else score += 2;
  }

  // ❤️ Frecuencia cardíaca
  const fc = parseInt(body.frecuencia_cardiaca);
  if (!isNaN(fc)) {
    if (fc < 40 || fc > 180) score += 4;
    else if (fc < 55 || fc > 140) score += 3;
    else if (fc < 70 || fc > 110) score += 2;
  }

  // 🫁 Frecuencia respiratoria
  const fr = parseInt(body.frecuencia_respiratoria);
  if (!isNaN(fr)) {
    if (fr < 6 || fr > 50) score += 4;
    else if (fr < 10 || fr > 35) score += 3;
    else if (fr < 13 || fr > 25) score += 2;
  }

  // 🧠 Glasgow total
  const glasgow = calcularGlasgow(body);
  if (!isNaN(glasgow)) {
    score += (15 - glasgow); // inversamente proporcional
  }

  // ⚡ Sodio
  const sodio = parseFloat(body.sodio);
  if (!isNaN(sodio)) {
    if (sodio < 110 || sodio > 180) score += 4;
    else if (sodio < 120 || sodio > 160) score += 3;
    else if (sodio < 130 || sodio > 150) score += 2;
    else if (sodio < 136 || sodio > 145) score += 1;
  }

  // ⚡ Potasio
  const potasio = parseFloat(body.potasio);
  if (!isNaN(potasio)) {
    if (potasio < 2.5 || potasio > 6.0) score += 4;
    else if (potasio < 3.0 || potasio > 5.5) score += 3;
    else if (potasio < 3.5 || potasio > 5.0) score += 2;
    else if (potasio < 3.7 || potasio > 4.9) score += 1;
  }

  // 🧪 Creatinina
  const cr = parseFloat(body.cr);
  if (!isNaN(cr)) {
    if (cr > 3.5) score += 8;
    else if (cr > 2) score += 6;
    else if (cr > 1.5) score += 4;
    else if (cr > 0.6) score += 2;
    else score += 0;
  }

  // 🩸 Hematocrito (mi version en hemoglobina)

const hemoglobina = parseFloat(body.hemoglobina);
if (!isNaN(hemoglobina)) {
  if (hemoglobina < 7 || hemoglobina > 18) score += 4;
  else if (hemoglobina < 9) score += 3;
  else if (hemoglobina < 11) score += 2;
  else if (hemoglobina < 12) score += 1;
  // ≥12 y ≤18 → no suma puntos
}


  // 🔬 Leucocitos
  const leucocitos = parseFloat(body.leucocitos);
  if (!isNaN(leucocitos)) {
    if (leucocitos < 1 || leucocitos > 40) score += 4;
    else if (leucocitos < 3 || leucocitos > 20) score += 3;
    else if (leucocitos < 5 || leucocitos > 15) score += 2;
    else score += 0;
  }

  // 🫁 FiO2 y PaO2
  const paO2 = parseFloat(body.paO2);
  const fiO2 = parseFloat(body.FiO2);
  if (!isNaN(fiO2) && fiO2 >= 50 && !isNaN(paO2)) {
    if (paO2 < 55) score += 4;
    else if (paO2 < 60) score += 3;
    else if (paO2 < 70) score += 1;
  }

  // 🩺 Enfermedades crónicas severas (igual que SAPS II)
  const cronicos = [
      body.cronica,
  body.enfermedad_del_seno, 
  body.tipo_IAM,
  body.trasplante_renal,
  body.grado_irc === "grave",
  body.gravedad_hepatopatia === "c" || body.gravedad_meld === "mayor_30",
  body.tipo_EPOC, // presencia de EPOC
  body.tipo_oncologia,
  body.tipo_diabetes,
  body.control_HTA,
  body.tipo_diseccion,
  body.tipo_ACV,
  body.vasculopatia_periferica,
  body.ETEV,
  body.cd4_cifra,
  body.dilatada,
  body.hipertrofica_obstructiva,
  body.restrictiva,
  body.clase_funcional === "clase III" || body.clase_funcional === "clase IV",
  body.neumopatias_intersticiales,
  body.tipo_distrofias,
  body.neoplasia,
  body.tipo_demencias,
  body.granulomatosis_wegener,
  body.tromboangeitis_obliterante,
  body.lupus_eritematoso,
  body.artritis_reumatoide,
  body.esclerosis_multiple,
  body.mielomeningocele,
  body.paralisis_cerebral,
  body.sindrome_sjogren,
  body.diabetes_insipida,
  body.hemofilia_a,
  body.parkinson,
  body.ela,
  body.cor_pulmonal
  ].filter(Boolean);

  if (cronicos.length > 0) {
    score += 5; // SAPS II da 6 puntos por enfermedad, APACHE II usa 5 genéricos
  }

  return score;
}

module.exports = {
  calcularGlasgow,
  calcularSAPS2,
  calcularSOFA,
  calcularAPACHE2
};
