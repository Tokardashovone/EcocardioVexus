const express = require("express");
const exphbs = require("express-handlebars");
const mongoose = require("mongoose");
const Formulario = require("./models/Formulario");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { calcularGlasgow, calcularSAPS2, calcularSOFA, calcularAPACHE2 } = require('./utils/escalas');
const { calcularVexusGrado, calcularVexusEstadio  } = require('./utils/gradosEstadiosVexus');
const { procesarAntecedentes } = require('./utils/procesarAntecedentes');
const { calcularVolumenPulmon } = require('./utils/calcularVolumenPulmon');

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

// Escalas de Gravedad

clasificarGravedad: function (escala, valor) {
  if (typeof valor !== "number") return "";

  switch (escala) {
    case "glasgow":
      if (valor >= 13) return "leve";
      if (valor >= 9) return "moderada";
      return "grave";

    case "apache2":
      if (valor <= 10) return "leve";
      if (valor <= 20) return "moderada";
      if (valor <= 30) return "grave";
      return "crítica";

    case "saps2":
      if (valor <= 30) return "leve";
      if (valor <= 50) return "moderada";
      if (valor <= 70) return "grave";
      return "crítica";

    case "sofa":
      if (valor <= 6) return "leve";
      if (valor <= 12) return "moderada";
      if (valor <= 18) return "grave";
      return "crítica";

    default:
      return "";
  }
},


 // ✅ Nuevo helper 'or'
    or: function () {
      const args = Array.from(arguments).slice(0, -1); // El último es el objeto de opciones
      return args.some(Boolean);
    },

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
//app.use(express.static("public"));



// Conectar con MongoDB antes de iniciar el servidor
mongoose.connect("mongodb://127.0.0.1:27017/ecocardio_vexus")
    .then(() => console.log("Conectado a MongoDB"))
    .catch(err => console.error("Error de conexión a MongoDB:", err));

// Ruta principal
app.get("/", (req, res) => {
    res.render("formulario");
});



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
            imagenesGuardadas[tipo] = req.files[tipo] ? req.files[tipo].map(file => path.basename(file.path)) : [];
        });


// Calcular volúmenes pulmonares
datosFormulario.volumenes_dcho = calcularVolumenPulmon({
  distancia_pared: req.body.distancia_pared_pulmon_derecho,
  base_diafragma: req.body.distancia_base_diafragma_derecho,
  altura_derrame: req.body.altura_derrame_derecho
});

datosFormulario.volumenes_izdo = calcularVolumenPulmon({
  distancia_pared: req.body.distancia_pared_pulmon_izquierdo,
  base_diafragma: req.body.distancia_base_diafragma_izquierdo,
  altura_derrame: req.body.altura_derrame_izquierdo
});

// Calcular VEXUS
const grado = calcularVexusGrado({
  diametro_VCI: req.body.diametro_VCI,
  doppler_VH: req.body.doppler_VH,
  doppler_VP: req.body.doppler_VP,
  doppler_IR: req.body.doppler_IR
});

const estadio = calcularVexusEstadio({
  diametro_VCI: req.body.diametro_VCI,
  doppler_VH: req.body.doppler_VH,
  doppler_VP: req.body.doppler_VP,
  doppler_IR: req.body.doppler_IR
});

datosFormulario.grado_vexus = grado !== null ? String(grado) : null;
datosFormulario.estadio_vexus = estadio !== null ? String(estadio) : null;


// Calcular puntuaciones de gravedad
datosFormulario.glasgow_total = calcularGlasgow(req.body);
datosFormulario.saps2 = calcularSAPS2(req.body);
datosFormulario.sofa = calcularSOFA(req.body);
datosFormulario.apache2 = calcularAPACHE2({
  ...req.body,
  glasgow_total: datosFormulario.glasgow_total
});



        // Guardar el formulario en MongoDB con todos los datos e imágenes

	const fechaActual = new Date();
	const fechaMadrid = new Date(fechaActual.toLocaleString("en-US", { timeZone: "Europe/Madrid" }));

	const nuevoFormulario = new Formulario({
            fecha: fechaMadrid,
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
// Procesar Atnecedentes par que no aparezcan si no hay datos:
 procesarAntecedentes(formulario);

 // Formatear la fecha en zona horaria de Madrid
        if (formulario.fecha) {
            const opciones = {
                timeZone: "Europe/Madrid",
                year: "numeric",
                month: "long", // o "short" si prefieres abreviado
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            };

            // Versión en español
            formulario.fechaFormateadaES = new Date(formulario.fecha).toLocaleString("es-ES", opciones);

           
        }

console.log("Formulario cargado:", formulario);

        res.render("formulario_detalle", { formulario });
    } catch (error) {
        console.error("Error al obtener el formulario:", error);
        res.status(500).send("Error al cargar el formulario.");
    }
});

// Ruta de eliminar formulario

app.post("/eliminar/:id", async (req, res) => {
  try {
    // 1. Buscar el formulario antes de eliminarlo
    const formulario = await Formulario.findById(req.params.id);
    if (!formulario) {
      return res.status(404).send("Formulario no encontrado.");
    }

    const numeroHistoria = formulario.numero_historia;

    // 2. Validar que el número de historia sea un entero
    if (!Number.isInteger(numeroHistoria)) {
      console.warn(`⚠️ Número de historia inválido: ${numeroHistoria}`);
      return res.status(400).send("Número de historia inválido.");
    }

    // 3. Construir la ruta de la carpeta
    const carpetaImagenes = path.join(__dirname, "uploads", String(numeroHistoria));

    // 4. Eliminar la carpeta si existe
    if (fs.existsSync(carpetaImagenes)) {
      fs.rmSync(carpetaImagenes, { recursive: true, force: true });
      console.log(`✅ Carpeta eliminada: ${carpetaImagenes}`);
    } else {
      console.log(`⚠️ Carpeta no encontrada: ${carpetaImagenes}`);
    }

    // 5. Eliminar el formulario de MongoDB
    await Formulario.findByIdAndDelete(req.params.id);

    res.redirect("/formularios");
  } catch (error) {
    console.error("Error al eliminar el formulario:", error);
    res.status(500).send("Error al eliminar el formulario.");
  }
});

//Ruta para eliminar imagen específica
app.post("/eliminar-imagen/:id", async (req, res) => {
  try {
    const formulario = await Formulario.findById(req.params.id);
    if (!formulario) return res.status(404).send("Formulario no encontrado.");

    const numeroHistoria = formulario.numero_historia;
    const nombreImagen = req.body.imagen;
    const tipo = req.body.tipo;

    const rutaImagen = path.join(__dirname, "uploads", String(numeroHistoria), nombreImagen);

    // Eliminar archivo físico
    if (fs.existsSync(rutaImagen)) {
      try {
        fs.unlinkSync(rutaImagen);
        console.log(`✅ Imagen eliminada: ${rutaImagen}`);
      } catch (fsError) {
        console.warn(`⚠️ Error al eliminar archivo físico: ${fsError.message}`);
        // No detenemos el flujo, pero lo registramos
      }
    } else {
      console.warn(`⚠️ Imagen no encontrada en disco: ${rutaImagen}`);
    }

    // Eliminar referencia en MongoDB
    const camposValidos = {
      vexus: "vexus_imagenes",
      ecocardiografia: "ecocardiografia_imagenes",
      ecografia_pulmonar: "ecografia_pulmonar_imagenes"
    };

    const campo = camposValidos[tipo];
    if (!campo) return res.status(400).send("Tipo de imagen inválido.");

    // Verificar que el campo exista y sea un array
    if (!Array.isArray(formulario[campo])) {
      console.warn(`⚠️ El campo ${campo} no es un array en el formulario.`);
      return res.status(500).send("Error interno al procesar la imagen.");
    }

    // Eliminar la imagen del array
    formulario[campo] = formulario[campo].filter(img => img !== nombreImagen);

    // Guardar cambios
    await formulario.save();

    res.redirect(`/formulario/${req.params.id}`);
  } catch (error) {
    console.error("❌ Error al eliminar imagen:", error);
    res.status(500).send("Error al eliminar imagen.");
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

app.post("/actualizar/:id", upload.fields([
  { name: "ecocardiografia_imagenes", maxCount: 10 },
  { name: "vexus_imagenes", maxCount: 10 },
  { name: "ecografia_pulmonar_imagenes", maxCount: 10 }
]), async (req, res) => {
  try {
    const formularioAnterior = await Formulario.findById(req.params.id);

    // Extraer nombres de los nuevos archivos
const nuevasImagenes = {
  ecocardiografia_imagenes: req.files["ecocardiografia_imagenes"]?.map(file => file.filename) || [],
  vexus_imagenes: req.files["vexus_imagenes"]?.map(file => file.filename) || [],
  ecografia_pulmonar_imagenes: req.files["ecografia_pulmonar_imagenes"]?.map(file => file.filename) || []
};

    // Combinar con las ya existentes (si las hay)
const imagenesTotales = {
  ecocardiografia_imagenes: [
    ...(formularioAnterior.ecocardiografia_imagenes || []),
    ...nuevasImagenes.ecocardiografia_imagenes
  ],
  vexus_imagenes: [
    ...(formularioAnterior.vexus_imagenes || []),
    ...nuevasImagenes.vexus_imagenes
  ],
  ecografia_pulmonar_imagenes: [
    ...(formularioAnterior.ecografia_pulmonar_imagenes || []),
    ...nuevasImagenes.ecografia_pulmonar_imagenes
  ]
};

// Incorporar al cuerpo del formulario
const datosActualizados = {
  ...req.body,
  ...imagenesTotales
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
