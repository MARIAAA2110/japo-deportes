import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";


const SUPABASE_URL = "https://yisagunyanmoosixfiwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_D085tmH6n0l9LlGWL0CPiQ_wMhbsA33";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);


let rutinas = [];
const SALTO = String.fromCharCode(10); // el "Enter" de un renglón


// 1. Trae todas las rutinas de Supabase
async function cargarRutinas() {
  const lista = document.getElementById("lista");
  const { data, error } = await supabase.from("rutinas").select("*").order("creado", { ascending: false });
  if (error) {
    lista.textContent = "No pudimos cargar las rutinas.";
    return;
  }
  rutinas = data;
  llenarFiltro("filtro-objetivo", "objetivo");
  llenarFiltro("filtro-grupo", "grupo");
  mostrar();
}


// 2. Arma las opciones de los filtros con lo que hay cargado
function llenarFiltro(idSelect, campo) {
  const select = document.getElementById(idSelect);
 const valores = [...new Set(rutinas.flatMap((r) => r[campo].split(", ")))];
  valores.forEach((valor) => {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = valor;
    select.appendChild(opcion);
  });
}


// 3. Muestra las rutinas que coinciden con los filtros
function mostrar() {
  const objetivo = document.getElementById("filtro-objetivo").value;
  const grupo = document.getElementById("filtro-grupo").value;
  const lista = document.getElementById("lista");
  lista.innerHTML = "";


  const filtradas = rutinas.filter((r) =>
    (objetivo === "" || r.objetivo === objetivo) && (grupo === "" || r.grupo.split(", ").includes(grupo))
  );


  if (filtradas.length === 0) {
    lista.textContent = "Todavía no hay rutinas con esos filtros.";
    return;
  }


  filtradas.forEach((r) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "rutina";


    const titulo = document.createElement("h3");
    titulo.textContent = r.titulo;


    const etiquetas = document.createElement("p");
    etiquetas.className = "etiquetas";
    etiquetas.textContent = r.objetivo + " · " + r.grupo + " · " + r.nivel;


   const ejercicios = document.createElement("ul");
    r.ejercicios.split(SALTO).join(";").split(";").forEach((linea) => {
      if (linea.trim() === "") return;
      const item = document.createElement("li");
      linea.trim().split(" ").forEach((palabra) => {
        if (palabra.startsWith("http")) {
          const link = document.createElement("a");
          link.href = palabra;
          link.target = "_blank";
          link.textContent = "▶️ Ver video";
          link.className = "video";
          item.append(" ", link);
        } else {
          item.append(palabra + " ");
        }
      });
      ejercicios.appendChild(item);
    });

    tarjeta.append(titulo, etiquetas, ejercicios);


    if (r.indicaciones) {
      const nota = document.createElement("p");
      nota.className = "aclaracion";
      nota.textContent = r.indicaciones;
      tarjeta.appendChild(nota);
    }


    lista.appendChild(tarjeta);
  });
}


document.getElementById("filtro-objetivo").addEventListener("change", mostrar);
document.getElementById("filtro-grupo").addEventListener("change", mostrar);


cargarRutinas();