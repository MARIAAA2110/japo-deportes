import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Conexión con Supabase
const SUPABASE_URL = "https://yisagunyanmoosixfiwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_D085tmH6n0l9LlGWL0CPiQ_wMhbsA33";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const HORAS = [9, 10, 11, 14, 15, 16, 17, 18, 19, 20, 21, 22];
const CUPO = 12;
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

let diaElegido = null;
let horaElegida = null;

// Convierte una fecha a texto "2026-12-07"
function aTexto(fecha) {
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return fecha.getFullYear()+ "-" + m + "-" + d;
}

// 1. Muestra los próximos días de lunes a viernes
function mostrarDias() {
  const contenedor = document.getElementById("dias");
  const hoy = new Date();
  for (let i = 0; i < 14; i++) {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    if (fecha.getDay() === 0 || fecha.getDay() === 6) continue; // sin sábado ni domingo
    const boton = document.createElement("button");
    boton.textContent = DIAS[fecha.getDay()] + "" + fecha.getDate() + "/" + (fecha.getMonth() + 1);
    boton.onclick = () => elegirDia(aTexto(fecha), boton);
    contenedor.appendChild(boton);
  }
}

// 2. Al elegir un día, pregunta a Supabase cuántos lugares hay ocupados
async function elegirDia(fecha, boton) {
  diaElegido = fecha;
  horaElegida = null;
  marcar("dias", boton);
  const contenedor = document.getElementById("horarios");
  contenedor.innerHTML = "<p>Cargando horarios…</p>";

  const { data, error } = await supabase.rpc("ocupados", { dia: fecha });
  if (error) {
    contenedor.innerHTML = "<p>No pudimos cargar los horarios. Probá de nuevo.</p>";
    return;
  }

  const ahora = new Date();
  const esHoy = fecha === aTexto(ahora);
  contenedor.innerHTML = "";
  HORAS.forEach((hora) => {
    const fila = data.find((x) => x.hora === hora);
    const quedan = CUPO - (fila ? fila.cantidad : 0);
    const yaPaso = esHoy && hora <= ahora.getHours();
    const boton = document.createElement("button");
    boton.innerHTML = hora + ":00<small>" + (yaPaso ? "Ya pasó" : quedan <= 0 ? "Completo" : "Quedan " + quedan) + "</small>";
    boton.disabled = yaPaso || quedan <= 0;
    boton.onclick = () => { horaElegida = hora; marcar("horarios", boton); };
    contenedor.appendChild(boton);
  });
}

// Pinta el botón elegido y despinta los demás
function marcar(idContenedor, botonElegido) {
  document.querySelectorAll("#" + idContenedor + "button").forEach((b) => b.classList.remove("activo"));
  botonElegido.classList.add("activo");
}

// 3. Al confirmar, guarda el turno en Supabase
document.getElementById("formulario").addEventListener("submit", async (e) => {
  e.preventDefault();
  const mensaje = document.getElementById("mensaje");
  if (!diaElegido || horaElegida === null) {
    mensaje.textContent = "Elegí un día y un horario.";
    return;
  }
  mensaje.textContent = "Reservando…";

  const { data, error } = await supabase.rpc("reservar_turno", {
    p_nombre: document.getElementById("nombre").value,
    p_telefono: document.getElementById("telefono").value,
    p_fecha: diaElegido,
    p_hora: horaElegida,
  });

  if (error) {
    mensaje.textContent = "Revisá tus datos: nombre de 3 letras o más y un WhatsApp válido.";
  } else if (data === "ok") {
    mensaje.innerHTML = "✅ ¡Turno reservado para el " + diaElegido + "a las " + horaElegida + ":00! Te esperamos.";
    document.getElementById("formulario").reset();
    elegirDia(diaElegido, document.querySelector("#dias .activo"));
  } else {
    mensaje.textContent = data; // ej: "Ese horario está completo"
  }
});

mostrarDias();