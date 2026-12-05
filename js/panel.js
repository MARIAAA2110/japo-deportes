import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";


const SUPABASE_URL = "https://yisagunyanmoosixfiwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_D085tmH6n0l9LlGWL0CPiQ_wMhbsA33";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);


// Convierte una fecha a texto "2026-12-07"
function aTexto(fecha) {
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return fecha.getFullYear() + "-" + m + "-" + d;
}


// Agrega una celda con texto a una fila de la tabla
function celda(fila, texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  fila.appendChild(td);
}


// Agrega un botón "Borrar" a una fila
function botonBorrar(fila, accion) {
  const td = document.createElement("td");
  const boton = document.createElement("button");
  boton.textContent = "Borrar";
  boton.className = "boton-chico";
  boton.onclick = accion;
  td.appendChild(boton);
  fila.appendChild(td);
}


// 1. ¿Ya hay alguien con sesión iniciada?
async function revisarSesion() {
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    mostrarPanel();
  } else {
    document.getElementById("login").hidden = false;
  }
}


function mostrarPanel() {
  document.getElementById("login").hidden = true;
  document.getElementById("panel").hidden = false;
  document.getElementById("fecha-turnos").value = aTexto(new Date());
  cargarTurnos();
  cargarRutinas();
}


// 2. Iniciar sesión
document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const mensaje = document.getElementById("mensaje-login");
  mensaje.textContent = "Entrando…";
  const { error } = await supabase.auth.signInWithPassword({
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
  });
  if (error) {
    mensaje.textContent = "Mail o contraseña incorrectos.";
    return;
  }
  mensaje.textContent = "";
  mostrarPanel();
});


// Cerrar sesión
document.getElementById("salir").addEventListener("click", async () => {
  await supabase.auth.signOut();
  location.reload();
});


// 3. Turnos del día elegido
async function cargarTurnos() {
  const fecha = document.getElementById("fecha-turnos").value;
  const lista = document.getElementById("lista-turnos");
  const total = document.getElementById("total-turnos");
  lista.innerHTML = "";


  const { data, error } = await supabase.from("turnos").select("*").eq("fecha", fecha).order("hora");
  if (error) {
    total.textContent = "No pudimos cargar los turnos.";
    return;
  }


  if (data.length === 0) total.textContent = "No hay turnos para este día.";
  else if (data.length === 1) total.textContent = "Hay 1 turno reservado.";
  else total.textContent = "Hay " + data.length + " turnos reservados.";


  data.forEach((t) => {
    const fila = document.createElement("tr");
    celda(fila, t.hora + ":00");
    celda(fila, t.nombre);
    celda(fila, t.telefono);
    botonBorrar(fila, async () => {
      if (!confirm("¿Borrar el turno de " + t.nombre + "?")) return;
      await supabase.from("turnos").delete().eq("id", t.id);
      cargarTurnos();
    });
    lista.appendChild(fila);
  });
}


document.getElementById("fecha-turnos").addEventListener("change", cargarTurnos);


// 4. Lista de rutinas cargadas
async function cargarRutinas() {
  const lista = document.getElementById("lista-rutinas");
  lista.innerHTML = "";
  const { data, error } = await supabase.from("rutinas").select("id, titulo, objetivo, grupo").order("creado", { ascending: false });
  if (error) return;


  data.forEach((r) => {
    const fila = document.createElement("tr");
    celda(fila, r.titulo);
    celda(fila, r.objetivo);
    celda(fila, r.grupo);
    botonBorrar(fila, async () => {
      if (!confirm("¿Borrar la rutina " + r.titulo + "?")) return;
      await supabase.from("rutinas").delete().eq("id", r.id);
      cargarRutinas();
    });
    lista.appendChild(fila);
  });
}


// 5. Guardar una rutina nueva
document.getElementById("form-rutina").addEventListener("submit", async (e) => {
  e.preventDefault();
  const mensaje = document.getElementById("mensaje-rutina");
  mensaje.textContent = "Guardando…";


  const { error } = await supabase.from("rutinas").insert({
    titulo: document.getElementById("r-titulo").value.trim(),
    objetivo: document.getElementById("r-objetivo").value,
    grupo: document.getElementById("r-grupo").value,
    nivel: document.getElementById("r-nivel").value,
    ejercicios: document.getElementById("r-ejercicios").value.trim(),
    indicaciones: document.getElementById("r-indicaciones").value.trim() || null,
  });


  if (error) {
    mensaje.textContent = "No se pudo guardar. Revisá los datos.";
    return;
  }
  mensaje.textContent = "✅ Rutina guardada. Ya aparece en la página de Rutinas.";
  document.getElementById("form-rutina").reset();
  cargarRutinas();
});


revisarSesion();