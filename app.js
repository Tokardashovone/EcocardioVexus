const express = require("express");
const exphbs = require("express-handlebars");
const mongoose = require("mongoose");
const Formulario = require("./models/Formulario");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();

// Configuración de Handlebars


const hbs = exphbs.create({
  partialsDir: "views/partials/",
  defaultLayout: false,
  runtimeOptions: {
    allowProtoPropertiesByDefault: true,
    allowProtoMethodsByDefault: true
  },
  helpers: {

    equals: function (a, b) {
        return a === b;
    },
    
    // Helper de bloque: comparación no estricta
    ifequal: function (a, b, options) {
      if (typeof options === "object" && typeof options.fn === "function") {
        if (a == b) {
          return options.fn(this);
        } else {
          return typeof options.inverse === "function" ? options.inverse(this) : "";
        }
      } else {
        console.warn("⚠️ 'ifequal' usado como helper inline. Usa mejor 'ifequalAttr'.");
        return "";
      }
    },

    // ✅ Helper inline para atributos HTML como selected o checked
    ifequalAttr: function (a, b, attr = "selected") {
      return a == b ? attr : "";
    },

    // Helper para arrays (por ejemplo, checkboxes múltiples)
    includes: function (array, value) {
      if (Array.isArray(array)) {
        return array.includes(value);
      }
      return false;
    }
  }
});

app.engine("handlebars", hbs.engine);
app.set("view engine", "handlebars");
app.set("views", "./views");


// Configurar almacenamiento de imágenes en carpetas por número de historia
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const numeroHistoria = req.body.numero_historia || "desconocido";
        const folderPath = `uploads/${numeroHistoria}/`;

        // Crear la carpeta si no existe
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
        }

        cb(null, folderPath);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname)); // Nombre único basado en la fecha
    }
});



const upload = multer({ storage: storage });

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));



// Conectar con MongoDB antes de iniciar el servidor
mongoose.connect("mongodb://127.0.0.1:27017/ecocardio_vexus")
    .then(() => console.log("Conectado a MongoDB"))
    .catch(err => console.error("Error de conexión a MongoDB:", err));

// Ruta principal
app.get("/", (req, res) => {
    res.render("formulario");
});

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

// Funciones para gravedad en grados y estadio vexus

function calcularVexusGrado({ colapso_VCI, doppler_VH, doppler_VP, doppler_IR }) {
  const colapso = parseFloat(colapso_VCI);
  const dopplers = [doppler_VH, doppler_VP, doppler_IR];

  // Si hay algún doppler indeterminado, no se puede calcular
  if (dopplers.includes("indeterminado") || isNaN(colapso)) {
    return null; // O "no evaluable"
  }

  const numModerados = dopplers.filter(v => v === "leve").length;
  const numGraves = dopplers.filter(v => v === "grave").length;

  if (colapso < 50) return 0;

  if (numGraves >= 2) return 3;
  else if (numGraves >= 1 || numModerados >= 2) return 2;
  else if (numModerados >= 1) return 1;
  return 0;
}

function calcularVexusEstadio({ colapso_VCI, doppler_VH, doppler_VP, doppler_IR }) {
  const colapsoVCI = parseFloat(colapso_VCI);
  const dopplers = [doppler_VH, doppler_VP, doppler_IR];

  if (dopplers.includes("indeterminado")) return null;
  if (isNaN(colapsoVCI)) return null;

  const normales = dopplers.filter(v => v === "normal").length;
  const leves = dopplers.filter(v => v === "leve").length;
  const graves = dopplers.filter(v => v === "grave").length;

  if (colapsoVCI < 50) {
    if (graves === 0 && leves === 0) return "A";
    else return "C";
  }

  if (graves >= 2) return "E";
  else if (graves >= 1) return "C";
  else if (leves >= 2) return "B";
  else if (leves >= 1) return "A";
  return "A";
}


// Ruta para guardar el formulario en MongoDB con imágenes
app.post("/submit", upload.fields([
    { name: "ecocardiografia_imagenes", maxCount: 10 },
    { name: "vexus_imagenes", maxCount: 10 },
    { name: "ecografia_pulmonar_imagenes", maxCount: 10 }
]), async (req, res) => {

	console.log("req.body:", req.body);
        console.log("req.files:", req.files);

    try {
        // Validación de datos obligatorios
        if (!req.body.numero_historia || !req.body.usuario) {
            return res.status(400).send("Error: Número de historia y usuario son obligatorios.");
        }

        const numeroHistoria = req.body.numero_historia;
        const usuario = req.body.usuario;

        // Limpiar datos antes de guardarlos
        const datosFormulario = {};
        for (const campo in req.body) {
            if (Array.isArray(req.body[campo])) {
                datosFormulario[campo] = req.body[campo].filter(valor => valor !== ""); // Elimina valores vacíos en arrays
            } else {
                datosFormulario[campo] = req.body[campo] === "" ? null : req.body[campo]; // Convierte "" a null
            }
        }

	// Correccion para otros_digestivo
	if (Array.isArray(req.body.otros_digestivo)) {
	  req.body.otros_digestivo = req.body.otros_digestivo.join(', ');
	}

	if (Array.isArray(req.body.otros_digestivo)) {
	  req.body.otros_digestivo = req.body.otros_digestivo.length ? req.body.otros_digestivo.join(', ') : '';
	}


	// **Corrección para `intervenido`, que llega como array**
	if (Array.isArray(req.body.intervenido)) {
    		datosFormulario.intervenido = req.body.intervenido.includes("intervenido_si");
	} else {
    		datosFormulario.intervenido = req.body.intervenido === "true";
	}

        // **Correcciones para los campos booleanos**
        const camposBooleanos = [
            "hernia_hiato", "rge", "enfermedad_ulcerosa", "litiasis_biliar", "tratamiento_NI", "sintomatologia_ansiosa_depresiva", 
	     "trastornos_depresivos", "trastornos_bipolares", "esquizofrenias",  "trastornos_fobicos", "trastornos_obsesivos", "sindrome_sjogren",
	     "tratamiento_endoscopico_hd", "tratamiento_endoscopico_varices",
    	     "hipotiroidismo", "hiperparatiroidismo", "hipoparatiroidismo", "diabetes_insipida",
             "ssiadh", "feocromocitoma", "tumor_carcinoide", "purpura_trombopenica_idiopatica",
             "purpura_trombopenica_trombotica", "enfermedad_von_willebrand", "otras_trombocitopatias",
             "hemofilia_a", "neutropenia", "tratamiento_EPOC", "asma", "cor_pulmonale",
             "parkinson", "miastenia_gravis", "esclerosis_multiple", "ela",
             "otras_miopatias", "hidrocefalia", "neoplasia", "hemorragia_intracraneal",
             "mielomeningocele", "paralisis_cerebral", "trasplante_renal", "artritis_reumatoide",
             "lupus_eritematoso", "espondilitis_anquilosante", "polimiositis_dermatomio",
             "granulomatosis_wegener", "enfermedad_behcet", "tromboangeitis_abliterante",
             "osteoartrosis"
        ];
        camposBooleanos.forEach(campo => {
            datosFormulario[campo] = req.body[campo] === "on"; // Si viene de un checkbox
        });

 	camposBooleanos.forEach(campo => {
            if (req.body[campo] === "true") {
                datosFormulario[campo] = true;
            } else if (req.body[campo] === "false") {
                datosFormulario[campo] = false;
            } else {
                datosFormulario[campo] = false; // Valor por defecto si es inesperado
            }
        });

        // **Corrección para `control_HTA`**
        const valoresValidosHTA = ["buen_control", "mal_control"];
        if (!valoresValidosHTA.includes(req.body.control_HTA)) {
            datosFormulario.control_HTA = ""; // Valor por defecto si el recibido no es válido
        } else {
            datosFormulario.control_HTA = req.body.control_HTA;
        }

	// **Corrección para `otras_neumopatias`, que llega como array**
	if (Array.isArray(req.body.otras_neumopatias)) {
    		datosFormulario.otras_neumopatias = req.body.otras_neumopatias.join(", "); // Convierte array a una cadena separada por comas
	} else {
    		datosFormulario.otras_neumopatias = req.body.otras_neumopatias || "";
	}

	// **Si ventilación es espontánea, eliminar parámetros de ventilación mecánica**
        if (req.body.ventilacion !== "mecanica") {
            delete datosFormulario.volumen_tidal;
            delete datosFormulario.frecuencia_respiratoria;
            delete datosFormulario.presion_pico;
            delete datosFormulario.peep;
            delete datosFormulario.etco2;
        }

// Si ventilacion es mecanica

if (req.body.ventilacion === "mecanica") {
    datosFormulario.volumen_tidal = req.body.volumen_tidal;
    datosFormulario.frecuencia_respiratoria = req.body.Frecuencia_Respiratoria;
    datosFormulario.presion_pico = req.body.presion_pico;
    datosFormulario.peep = req.body.peep;
    datosFormulario.etco2 = req.body.etco2;
}


        // Obtener rutas de imágenes
        const imagenesGuardadas = {};
        const tiposImagenes = ["ecocardiografia_imagenes", "vexus_imagenes", "ecografia_pulmonar_imagenes"];
        tiposImagenes.forEach(tipo => {
            imagenesGuardadas[tipo] = req.files[tipo] ? req.files[tipo].map(file => file.path) : [];
        });


// Calcular puntuaciones de gravedad
datosFormulario.glasgow_total = calcularGlasgow(req.body);
datosFormulario.saps2 = calcularSAPS2(req.body);
datosFormulario.sofa = calcularSOFA(req.body);
datosFormulario.apache2 = calcularAPACHE2({
  ...req.body,
  glasgow_total: datosFormulario.glasgow_total
});

datosFormulario.gravedad_vexus_grados = calcularVexusGrado(req.body);
datosFormulario.gravedad_vexus_estadios = calcularVexusEstadio(req.body);


        // Guardar el formulario en MongoDB con todos los datos e imágenes
        const nuevoFormulario = new Formulario({
            usuario: usuario,
            numero_historia: numeroHistoria,
            ...datosFormulario,
            ...imagenesGuardadas
        });

        await nuevoFormulario.save();
        res.redirect("/formularios");  // Redirige a la lista de formularios despues de guardar
    } catch (error) {
        console.error("Error al guardar:", error);
        res.status(500).send("Hubo un problema al guardar los datos.");
    }
});

// Hacer accesibles las imágenes desde la web
app.use("/uploads", express.static("uploads"));

// Ruta para listar todos los formularios
app.get("/formularios", async (req, res) => {
    try {
        const formularios = await Formulario.find({}, "usuario numero_historia"); // Selecciona solo los campos relevantes
        res.render("formularios", { formularios });
    } catch (error) {
        console.error("Error al obtener formularios:", error);
        res.status(500).send("Error al cargar los formularios.");
    }
});

// Ruta para ver un documento específico
app.get("/formulario/:id", async (req, res) => {
    try {
        const formulario = await Formulario.findById(req.params.id);
        if (!formulario) {
            return res.status(404).send("Formulario no encontrado.");
        }
        res.render("formulario_detalle", { formulario });
    } catch (error) {
        console.error("Error al obtener el formulario:", error);
        res.status(500).send("Error al cargar el formulario.");
    }
});

// Ruta de eliminar formulario

app.post("/eliminar/:id", async (req, res) => {
    try {
        await Formulario.findByIdAndDelete(req.params.id);
        res.redirect("/formularios"); // Redirige a la lista después de eliminar
    } catch (error) {
        console.error("Error al eliminar el formulario:", error);
        res.status(500).send("Error al eliminar el formulario.");
    }
});

// Ruta para modificar un formulario

app.get("/editar/:id", async (req, res) => {
    try {
        const formulario = await Formulario.findById(req.params.id);
        if (!formulario) {
            return res.status(404).send("Formulario no encontrado.");
        }
        res.render("formulario", { formulario }); // Renderiza la vista original con datos precargados
    } catch (error) {
        console.error("Error al cargar formulario para edición:", error);
        res.status(500).send("Error al cargar el formulario.");
    }
});

// Ruta que guarda los cambios de formulario modificados

app.post("/actualizar/:id", upload.array("ecocardiografia_imagenes", 10), async (req, res) => {
  try {
    const formularioAnterior = await Formulario.findById(req.params.id);

    // Extraer nombres de los nuevos archivos
    const nuevasImagenes = req.files?.map(file => file.filename) || [];

    // Combinar con las ya existentes (si las hay)
    const imagenesTotales = [
      ...(formularioAnterior.ecocardiografia_imagenes || []),
      ...nuevasImagenes
    ];

    // Incorporar al cuerpo del formulario
    const datosActualizados = {
      ...req.body,
      ecocardiografia_imagenes: imagenesTotales
    };

    await Formulario.findByIdAndUpdate(req.params.id, datosActualizados);
    res.redirect("/formulario/" + req.params.id);
  } catch (error) {
    console.error("Error al actualizar el formulario:", error);
    res.status(500).send("Error al actualizar el formulario.");
  }
});


app.listen(8000, () => {
    console.log("Servidor escuchando en http://localhost:8000");
});
