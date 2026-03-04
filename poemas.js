const fs = require("fs"); //leer y crear
const path = require("path"); //Crea rutas correctamente 
const inquirer = require("inquirer").default;
const readline = require("readline");




// ===============================
// RUTA DEL ARCHIVO
// ===============================


const carpeta = path.join(__dirname, "data");
const rutaArchivo = path.join(carpeta, "poemas.txt");


// crear carpeta si no existe
if (!fs.existsSync(carpeta)) {
    fs.mkdirSync(carpeta);
}

// crear archivo si no existe
if (!fs.existsSync(rutaArchivo)) {
    fs.writeFileSync(rutaArchivo, ""); //lo crea vacio, si no existe
}


// ===============================
// OBTENER POEMAS
// ===============================

function obtenerPoemas() {

    const contenido = fs.readFileSync(rutaArchivo, "utf-8");

    if (!contenido.trim()) return []; //Si el contenido esta vacion devuelveme un array vacio

    const bloques = contenido
        .split("\n---\n")//Separa los poemas en bloques.
        .filter(b => b.trim() !== "");

    return bloques.map(bloque => {

        const lineas = bloque.split("\n");

        const titulo = lineas[0].replace("TITULO: ", "").trim();

        const cuerpo = lineas.slice(1).join("\n");

        return { titulo, cuerpo };

    });

}


// ===============================
// GUARDAR POEMAS
// ===============================

function guardarPoemas(poemas) {

    const texto = poemas.map(poema =>
        `TITULO: ${poema.titulo}\n${poema.cuerpo}` // convierte cada objeto en texto 
    ).join("\n---\n");

    fs.writeFileSync(rutaArchivo, texto + "\n---\n");// guardar todo en el archivo

}


// ===============================
// MOSTRAR INFO
// ===============================

function mostrarInfo() {

    const poemas = obtenerPoemas();

    console.clear();

    console.log("=================================");
    console.log("📚 LIBRERÍA DE POEMAS");
    console.log("=================================");
    console.log(`📊 Total de poemas: ${poemas.length}`);
    console.log("=================================\n");

}


// ===============================
// LEER POEMA
// ===============================

async function leerPoema() {

    const poemas = obtenerPoemas();

    if (poemas.length === 0) {
        console.log("No hay poemas\n");
        return;
    }

    const respuesta = await inquirer.prompt([
        {
            type: "list",
            name: "index",
            message: "Selecciona el poema que deseas leer:",
            choices: poemas.map((poema, i) => ({
                name: `📜 ${poema.titulo}`,
                value: i
            }))
        }
    ]);

    const poema = poemas[respuesta.index];

    console.clear();

    console.log("=================================");
    console.log(`📜 ${poema.titulo}`);
    console.log("=================================\n");

    console.log(poema.cuerpo);

    console.log("\n=================================");

}


// ===============================
// AGREGAR POEMA
// ===============================

async function agregarPoema() {

    const tituloResp = await inquirer.prompt([
        {
            type: "input",
            name: "titulo",
            message: "Escribe el título del poema:"
        }
    ]);

    console.log("\nEscribe el contenido del poema");
    console.log("Escribe FIN para terminar\n");

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    let lineas = [];

    await new Promise(resolve => {

        rl.on("line", linea => {

            if (linea === "FIN") {

                rl.close();
                resolve();

            } else {

                lineas.push(linea);

            }

        });

    });

    const poemas = obtenerPoemas();

    poemas.push({
        titulo: tituloResp.titulo,
        cuerpo: lineas.join("\n")
    });

    guardarPoemas(poemas);

    console.log("\n✅ Poema agregado correctamente");

}


// ===============================
// ELIMINAR POEMA
// ===============================

async function eliminarPoema() {

    const poemas = obtenerPoemas();

    if (poemas.length === 0) {
        console.log("No hay poemas\n");
        return;
    }

    const respuesta = await inquirer.prompt([
        {
            type: "list",
            name: "index",
            message: "Selecciona el poema a eliminar:",
            choices: poemas.map((poema, i) => ({
                name: `❌ ${poema.titulo}`,
                value: i
            }))
        }
    ]);

    poemas.splice(respuesta.index, 1);//Elimina el elemento seleccionado

    guardarPoemas(poemas);

    console.log("\nPoema eliminado correctamente");

}


// ===============================
// ABRIR ARCHIVO
// ===============================

function abrirArchivo() {

    exec(`start "" "${rutaArchivo}"`); //Windowa abre el archivo automaticamente.

}


// ===============================
// MENÚ PRINCIPAL
// ===============================

async function menu() {

    mostrarInfo();

    const respuesta = await inquirer.prompt([
        {
            type: "list",
            name: "opcion",
            message: "Selecciona una opción:",
            choices: [
                "📖 Lista de Poemas",
                "➕ Agregar poema",
                "❌ Eliminar poema",
                "📂 Abrir archivo completo",
                "🚪 Salir"
            ]
        }
    ]);

    switch (respuesta.opcion) {

        case "📖 Lista de Poemas":
            await leerPoema();
            break;

        case "➕ Agregar poema":
            await agregarPoema();
            break;

        case "❌ Eliminar poema":
            await eliminarPoema();
            break;

        case "📂 Abrir archivo completo":
            abrirArchivo();
            break;

        case "🚪 Salir":
            console.log("\n👋 Hasta luego\n");
            process.exit();

    }

    await inquirer.prompt([
        {
            type: "input",
            name: "continuar",
            message: "\nPresiona ENTER para continuar"
        }
    ]);

    menu();

}


// ===============================
// INICIAR PROGRAMA
// ===============================

menu();