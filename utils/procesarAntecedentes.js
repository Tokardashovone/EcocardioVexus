// utils/procesarAntecedentes.js

function tieneDatos(formulario, campos) {
  return campos.some(campo => {
    const valor = formulario[campo];
    return Array.isArray(valor) ? valor.length > 0 : !!valor;
  });
}

// Arrays de campos por categoría
const camposArritmias = [
  'cronica', 'tratamiento_FA', 'paroxistica', 'enfermedad_del_seno',
  'bloqueo_AV', 'fecha_marcapasos', 'fecha_ultima_marcapasos',
  'fecha_DAI', 'fecha_ultima_DAI'
];

const camposAneurisma = ['toracico', 'abdominal', 'intervenido'];

const camposCardiopatiaIsquemica = [
  'tiempo_IAM', 'localizacion_IAM', 'tiempo_SCASEST', 'tipo_angina',
  'vasos_afectados', 'fecha_ACTP', 'numero_vasos', 'numero_stent',
  'vaso_ACTP', 'fecha_bypass', 'numero_vasos_bypass'
];

const camposDigestivo = [
  'hernia_hiato', 'rge', 'enfermedad_ulcerosa', 'tipo_hemorragia',
  'tratamiento_endoscopico_hd', 'causa_hepatopatia', 'gravedad_hepatopatia',
  'gravedad_meld', 'tratamiento_endoscopico_varices', 'litiasis_biliar',
  'tipo_obstruccion_biliar', 'tratamiento_obstruccion', 'tipo_pancreatitis',
  'otros_digestivo'
];

const camposHematologicas = [
  'purpura_trombopenica_idiopatica', 'purpura_trombopenica_trombotica',
  'enfermedad_von_willebrand', 'otras_trombocitopatias', 'hemofilia_a',
  'tipo_trastornos', 'otros_trastornos', 'tipo_anemia', 'otras_anemia',
  'neutropenia', 'otros_hematologicas'
];

const camposInfecciosas = [
  'cd4_cifra', 'clasificacion_vih', 'tipo_hepatitis', 'fecha_tbc',
  'secuelas_tbc', 'tipo_meningitis', 'secuelas_meningitis', 'otros_infeccioso'
];

const camposMiocardiopatia = [
  'dilatada', 'dilatada_input', 'hipertrofica_obstructiva', 'restrictiva'
];

const camposNeumologicas = [
  'tipo_EPOC',
  'escala_disnea',
  'tratamiento_EPOC',
  'tratamiento_SAOS',
  'asma',
  'neumopatias_intersticiales',
  'input_otras_NI',
  'tratamiento_NI',
  'cor_pulmonale',
  'otras_neumopatias',
  'input_otras_neumopatias'
];

const camposNeurologicas = [
  'tipo_cefalea',
  'otras_cefalea',
  'tipo_epilepsia',
  'tratamiento_epilepsia',
  'ultima_crisis',
  'parkinson',
  'miastenia_gravis',
  'esclerosis_multiple',
  'ela',
  'tipo_distrofias',
  'otras_distrofias',
  'otras_miopatias',
  'secuelas_tce',
  'otras_secuelas_tce',
  'secuelas_medular',
  'otros_secuelas_medular',
  'hidrocefalia',
  'neoplasia',
  'hemorragia_intracraneal',
  'mielomeningocele',
  'paralisis_cerebral',
  'otros_neurologicas'
];

const camposOncologicas = [
  'tipo_oncologia',
  'otros_oncologicos',
  'tratamientos_coadyuvantes',
  'intervenido'
];

const camposPsiquiatricas = [
  'sintomatologia_ansiosa_depresiva',
  'trastornos_depresivos',
  'trastornos_bipolares',
  'esquizofrenias',
  'trastornos_fobicos',
  'trastornos_obsesivos',
  'tipo_alimenticios',
  'tipo_demencias',
  'otras_demencias',
  'otra_enfermedad_psiquiatrica'
];

const camposRenales = [
  'grado_irc',
  'tipo_dialisis',
  'diuresis_residual',
  'trasplante_renal',
  'valor_cr',
  'otros_renales'
];

const camposReumatologicas = [
  'artritis_reumatoide',
  'lupus_eritematoso',
  'espondilitis_anquilosante',
  'polimiositis_dermatomio',
  'sindrome_sjogren',
  'granulomatosis_wegener',
  'enfermedad_behcet',
  'tromboangeitis_obliterante',
  'osteoartrosis',
  'otros_reumatologicas'
];


// Función principal que aplica la lógica al formulario
function procesarAntecedentes(formulario) {
  formulario.tiene_miocardiopatia = tieneDatos(formulario, camposMiocardiopatia);
  formulario.tiene_infecciosas = tieneDatos(formulario, camposInfecciosas);
  formulario.tiene_hematologicas = tieneDatos(formulario, camposHematologicas);
  formulario.tiene_digestivo = tieneDatos(formulario, camposDigestivo);
  formulario.tiene_cardiopatia_isquemica = tieneDatos(formulario, camposCardiopatiaIsquemica);
  formulario.tiene_arritmias = tieneDatos(formulario, camposArritmias);
  formulario.tiene_aneurisma = tieneDatos(formulario, camposAneurisma);
  formulario.tiene_neumologicas = tieneDatos(formulario, camposNeumologicas);
  formulario.tiene_neurologicas = tieneDatos(formulario, camposNeurologicas);
  formulario.tiene_oncologicas = tieneDatos(formulario, camposOncologicas);
  formulario.tiene_psiquiatricas = tieneDatos(formulario, camposPsiquiatricas);
  formulario.tiene_renales = tieneDatos(formulario, camposRenales);
  formulario.tiene_reumatologicas = tieneDatos(formulario, camposReumatologicas);

  return formulario;
}

// Exportar función principal
module.exports = {
  procesarAntecedentes
};
