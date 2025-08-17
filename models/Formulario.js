const mongoose = require('mongoose');

const FormularioSchema = new mongoose.Schema({
   
    // Datos Administrativos
    usuario: String,
    numero_historia: Number,
    fecha: { type: String, required: true },


    // Proceso Actual
    intervencion_quirurgica: String,
    tipo_intervencion: String ,
    ventilacion: String,
    volumen_tidal: Number,
    Frecuencia_Respiratoria:  Number,
    presion_pico: Number,
    peep: Number,
    etco2: Number,
    noradrenalina: Number,    

    // Obesidad y Dislipemia
    obesidad: { type: String, enum: ["sobrepeso", "moderada", "grave", "morbida", "supermorbida",""] },
    dislipemia: { type: String, enum: ["hipercolesterolemia", "hipertrigliceridemia", "mixta", ""] },
    
    // Diabetes Mellitus
    tipo_diabetes: { type: String, enum: ["tipo_I", "tipo_II"] },
    tratamiento_diabetes: { type: String, enum: ["ado", "insulinoterapia", ""] },

    // HTA
    control_HTA: { type: String, enum: ["buen_control", "mal_control", ""], default: "" },
    tratamiento_HTA: String,

    // Aneurisma Aórtico
    toracico: String, // Puede ser "toracico_ascendente" o "toracico_descendente"
    abdominal: String, // Puede ser "abdominal_infrarrenal" o "abdominal_suprarrenal"
    intervenido: String, // Puede ser "intervenido_abierto" o "intervenido_endovascular"

    // Disección Aórtica
    tipo_diseccion: String, // Puede ser "tipo_I" o "tipo_II"
    fecha_diseccion: Date, // Fecha de la disección
    intervenido_diseccion: String, // Puede ser "intervenido_si" o "intervenido_no"
    fecha_intervencion: Date, // Fecha de la intervención si aplica

    // Antecedentes generales
    alergias: String,
    edad: Number,
  sexo: {
    type: String,
    enum: ['masculino', 'femenino'],
    required: false
  },

    // Hábitos tóxicos
    tabaquismo: String, // "si" o "no"
    cantidad_cigarrillos: String, // <5, 5-20, 20-40, >40
    tiempo_fumador: String, // >20 años, 10-20 años, etc.
    cantidad_ex_cigarrillos: String, // Para ex-fumador
    tiempo_ex_fumador: String, // Para ex-fumador

    alcohol: String, // "si" o "no"
    bebedor: String, // Excesivo, Moderado, Ocasional
    ex_bebedor: String, // Excesivo, Moderado, Ocasional

    otros: String, // "si" o "no"
    tipo_otros: String, // Cannabis, Heroína, Cocaína, etc.
   
     // Arritmias

    cronica: String, // "Con ACO" o "Sin ACO"
    tratamiento_cronica: String,    
    tratamiento_paroxistica: String,
    paroxistica: String, // "Con ACO" o "Sin ACO"
    enfermedad_del_seno: String, // "Si" o "No"
    bloqueo_AV: String, // "primer grado", "segundo grado", "tercer grado"
    fecha_marcapasos: Date, // Fecha de colocación de marcapasos
    fecha_ultima_marcapasos: Date, // Última revisión de marcapasos
    fecha_DAI: Date, // Fecha de colocación del DAI
    fecha_ultima_DAI: Date, // Última revisión del DAI

    // Cardiopatía Isquémica
    tiempo_IAM: String,
    localizacion_IAM: [String], // Permite varias selecciones (Anterior, Inferior, etc.)
    tiempo_SCASEST: String,
    tipo_angina: String,
    vasos_afectados: [String], // Lista de vasos afectados (TCI, ADA, ACX, etc.)
    fecha_ACTP: Date,
    numero_vasos: { type: [Number], default: [] } ,
    numero_stent: Number,
    vaso_ACTP: [String], // Lista de vasos tratados con ACTP
    fecha_bypass: Date,
    numero_vasos_bypass: Number,

     // Digestivo
    hernia_hiato: Boolean,
    rge: Boolean,
    enfermedad_ulcerosa: Boolean,
    tipo_hemorragia: String,
    tratamiento_endoscopico_hd: Boolean,
    causa_hepatopatia: String,
    gravedad_hepatopatia: String,
    gravedad_meld: String,
    tratamiento_endoscopico_varices: Boolean,
    litiasis_biliar: Boolean,
    tipo_obstruccion_biliar: String,
    tratamiento_obstruccion: String,
    tipo_pancreatitis: String,
    otros_digestivo: String,

    // Ecocardiografía
    evaluacion_visual: String, // "Normal", "Leve", "Moderada", "Severa"
    ivt: Number, // Integral velocidad-tiempo TSVI
    ecocardiografia_imagenes: { type: [String], default: [] }, 

    // Función Diastólica
    relacion_ea: Number,
    relacion_ee_septal: Number,
    relacion_ee_lateral: Number,
    relacion_ee_media: Number,

    // Evaluación función VD
    tapse: Number,
    velocidad_it: Number,
    paps: Number,

    // Valvulopatía
    iao_cualitativa: String,
    vena_contracta_iao: Number,
    im_cualitativa: String,
    vena_contracta_im: Number,

    // IT y EA
    it_cualitativa: String,
    vena_contracta_it: Number,
    ea_cualitativa: Number,
    itv_ea: Number,

    // EM (Tiempo de hemipresión)
    em_cualitativa: Number,
    itv_em: Number,

    // Endocrinológicas
tipo_hipertiroidismo: String, // "Adenoma tóxico", "Bocio tóxico multinodular", "Enfermedad de Graves"
otras_hipertiroidismo: String,
intervenido: Boolean,
hipotiroidismo: Boolean,
hiperparatiroidismo: Boolean,
hipoparatiroidismo: Boolean,
diabetes_insipida: Boolean,
ssiadh: Boolean,
feocromocitoma: Boolean,
tumor_carcinoide: Boolean,
otros_endocrinologicas: String,

// Hematológicas
purpura_trombopenica_idiopatica: Boolean,
purpura_trombopenica_trombotica: Boolean,
enfermedad_von_willebrand: Boolean,
otras_trombocitopatias: Boolean,
hemofilia_a: Boolean,
tipo_trastornos: String, // "Déficit Antitrombina III", "Déficit proteína C", "Déficit proteína S"
otros_trastornos: String,
tipo_anemia: String, // "Ferropénica", "Hemolíticas", "Megaloblástica", "Talasemia mayor", "Talasemia minor"
otras_anemia: String,
neutropenia: Boolean,
otros_hematologicas: String,

// Enfermedad Vascular Cerebral
tipo_ACV: String, // "isquemico" o "hemorragico"
fecha_ACV: Date,
secuelas: [String], // Lista de secuelas como "afasia", "disartria", "hemiparesia", etc.
otros_secuelas_ACV: String,
fecha_endarterectomia: Date,
fecha_AIT: Date,

// Vasculopatía Periférica
vasculopatia_periferica: [String], // Lista de afecciones como "claudicacion_intermitente"
fecha_angioplastia_VP: Date,
revascularizacion_quirurgica: [String], // Lista de procedimientos como "ao_bifemoral", "femoro_poplitea", etc.
otros_revascularizacion_quirurgica: String,

// Enfermedad Tromboembólica Venosa
ETEV: [String], // "TVP" o "TEP"

// Otras enfermedades cardiovasculares
otras_EC: String,

// Infeccioso
cd4_cifra: Number,
clasificacion_vih: String, // "A", "B", "C"

tipo_hepatitis: String, // "A", "B", "C", "E"
otras_hepatitis: String,

fecha_tbc: Date,
secuelas_tbc: String, // "Bronquiectasias", "Pleural", "Ganglionar", "Ósea"
otras_secuelas_tbc: String,

tipo_meningitis: String,
secuelas_meningitis: String,

otros_infeccioso: String,

// Miocardiopatía
dilatada: String, // "isquemica", "etilica", "por_conectivopatia", "idiopatica", "por_miocarditis", "por_otros"
dilatada_input: String, // Entrada adicional para "Otros"
hipertrofica_obstructiva: String, // "hipertrofica_obstructiva_si" o "hipertrofica_obstructiva_no"
restrictiva: String, // "restrictiva_si" o "restrictiva_no"

// Endocarditis
afectacion_valvular: [String], // "aortica", "mitral", "pulmonar", "tricuspidea"
sustitucion_valvular: String, // "biologica" o "mecanica"
fecha_valvula: Date,

// Miocarditis
fecha_miocarditis: Date,

// Enfermedad del Pericardio
enfermedad_pericardio: String, // "pericarditis_aguda", "pericarditis_cronica", "taponamiento"

// Insuficiencia Cardiaca
clase_funcional: String, // "clase_I", "clase_II", "clase_III", "clase_IV"
sintomas_IC: [String], // "ortopnea", "EAP"

// Hipertensión Pulmonar
tipo_HTP: String, // "HTP_primaria", "HTP_secundaria"
grado_HTP: String, // "grado_leve", "grado_moderada", "grado_severa"

// Neumológicas
tipo_EPOC: String, // "bronquitis_cronica" o "enfisema"
escala_disnea: String, // "disnea_I", "disnea_II", "disnea_III", "disnea_IV"
tratamiento_EPOC: Boolean, // Oxigenoterapia Domiciliaria
tratamiento_SAOS: String, // "con_CPAP" o "sin_CPAP"
asma: Boolean,

neumopatias_intersticiales: [String], // "fibrosis_pulmonar", "otras_NI"
input_otras_NI: String, // Texto adicional para otras neumopatías intersticiales
tratamiento_NI: Boolean, // Oxigenoterapia Domiciliaria
cor_pulmonale: Boolean,
otras_neumopatias: String,

// Neurológicas
tipo_cefalea: String, // "migraña" o "tensional"
otras_cefalea: String,

tipo_epilepsia: String, // "generalizadas", "parciales", "pseudocrisis"
tratamiento_epilepsia: String,
ultima_crisis: Date,

parkinson: Boolean,
miastenia_gravis: Boolean,
esclerosis_multiple: Boolean,
ela: Boolean,

tipo_distrofias: String, // "becker", "duchenne"
otras_distrofias: String,
otras_miopatias: Boolean,

secuelas_tce: String, // "afasia_disartria", "deficit_cognitivos", "hemiparesia", "paresia_facial"
otras_secuelas_tce: String,

secuelas_medular: String, // "paraplejia", "tetraplejia"
otros_secuelas_medular: String,

hidrocefalia: Boolean,
neoplasia: Boolean,
hemorragia_intracraneal: Boolean,
mielomeningocele: Boolean,
paralisis_cerebral: Boolean,
otros_neurologicas: String,

// Oncológicas
tipo_oncologia: String, // "pulmon", "colon", "prostata", "mama", "utero", "cervix", "vesical", "linfoma", "leucemia", "sarcoma", "melanoma", "otros_piel"
otros_oncologicos: String,

tratamientos_coadyuvantes: String, // "quimioterapia", "radioterapia", "ambas"
intervenido: Boolean,

// Otras enfermedades asociadas
otras_enfermedades_asociadas: String,

// Antecedentes Quirúrgicos
antecedentes_quirurgicos: String,

// Psiquiátricas
sintomatologia_ansiosa_depresiva: Boolean,
trastornos_depresivos: Boolean,
trastornos_bipolares: Boolean,
esquizofrenias: Boolean,
trastornos_fobicos: Boolean,
trastornos_obsesivos: Boolean,

tipo_alimenticios: String, // "anorexia", "bulimia", "ambas"

tipo_demencias: String, // "alzheimer", "senil"
otras_demencias: String,

otra_enfermedad_psiquiatrica: String,

// Renales
grado_irc: String, // "leve", "moderada", "grave"
tipo_dialisis: String, // "predialisis", "peritoneal", "fav", "cateter_vascular"
diuresis_residual: Number,
trasplante_renal: Boolean,
valor_cr: Number,
otros_renales: String,

// Reumatológicas
artritis_reumatoide: Boolean,
lupus_eritematoso: Boolean,
espondilitis_anquilosante: Boolean,
polimiositis_dermatomio: Boolean,
sindrome_sjogren: Boolean,
granulomatosis_wegener: Boolean,
enfermedad_behcet: Boolean,
tromboangeitis_obliterante: Boolean,
osteoartrosis: Boolean,
otros_reumatologicas: String,



    // Analitica y Constantes
    temperatura: Number,
    FiO2: Number,
    diuresis_ml_hora: Number,
    presion_sistolica: Number,
    presion_diastolica: Number,
    presion_media: Number,
    saturacion_o2: Number,
    frecuencia_respiratoria: Number,
    frecuencia_cardiaca: Number,
    cr: Number,
    urea: Number,
    sodio: Number,
    potasio: Number,
    got: Number,
    gpt: Number,
    bilirrubina: Number,
    pcr: Number,
    pct: Number,
    lactico: Number,
    ph: Number,
    bicarbonato: Number,
    paO2: Number,
    paCo2: Number,
    hemoglobina: Number,
    leucocitos: Number,
    plaquetas: Number,
    inr: Number,
    tpta: Number,
    actividad_protrombina: Number,

// Escala de Coma de Glasgow
apertura_ocular: { type: Number, default: null },
respuesta_verbal: { type: Number, default: null },
respuesta_motora: { type: Number, default: null },
glasgow_total: { type: Number, default: null }, // Puedes calcularlo en el backend si quieres almacenar el total

// Escalas de Gravedad
saps2: { type: Number, default: null },
sofa: { type: Number, default: null },
apache2: { type: Number, default: null },


// VEXUS
diametro_VCI: Number,
colapso_VCI: Number,
doppler_VH: String, // "normal", "leve", "grave", "indeterminado"
doppler_VP: String, // "normal", "leve", "grave", "indeterminado"
doppler_IR: String, // "normal", "leve", "grave", "indeterminado"
vexus_imagenes: { type: [String], default: [] },

estadio_vexus: {
  type: String,
  required: false,
  default: null
},


grado_vexus: { type: Number, default: null },



// Ecografía Pulmonar

// Líneas B por lado
lineas_b_derecha: { type: [String], default: [] },
lineas_b_izquierda: { type: [String], default: [] },

// Derrame Pleural Derecho
distancia_base_diafragma_derecho: { type: Number, default: null },
distancia_pared_pulmon_derecho: { type: Number, default: null },
altura_derrame_derecho: { type: Number, default: null },

// Derrame Pleural Izquierdo
distancia_base_diafragma_izquierdo: { type: Number, default: null },
distancia_pared_pulmon_izquierdo: { type: Number, default: null },
altura_derrame_izquierdo: { type: Number, default: null },

// Volúmenes calculados - Pulmón Derecho
  volumenes_dcho: {
    balik: { type: Number, default: null },
    eibenberger: { type: Number, default: null },
    goecke: { type: Number, default: null },
    promedio: { type: Number, default: null }
  },

  // Volúmenes calculados - Pulmón Izquierdo
  volumenes_izdo: {
    balik: { type: Number, default: null },
    eibenberger: { type: Number, default: null },
    goecke: { type: Number, default: null },
    promedio: { type: Number, default: null }
  },

// Imágenes generales de ecografía pulmonar
ecografia_pulmonar_imagenes: { type: [String], default: [] }


});

const Formulario = mongoose.model('Formulario', FormularioSchema);
module.exports = Formulario;
