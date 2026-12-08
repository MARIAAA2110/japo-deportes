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
    document.getElementById("mes-cuotas").value = aTexto(new Date()).slice(0, 7);
  cargarSocios();
  }
}


async function mostrarPanel() {
  document.getElementById("login").hidden = true;
  document.getElementById("panel").hidden = false;

  // ¿Quién entró y qué rol tiene?
  const { data: usuario } = await supabase.auth.getUser();
  const { data: perfil } = await supabase.from("perfiles").select("nombre, rol").eq("id", usuario.user.id).maybeSingle();
  const esAdmin = perfil !== null && perfil.rol === "admin";

  document.getElementById("saludo").textContent = perfil ? "Hola, " + perfil.nombre + " 👋" : "";
  document.getElementById("bloque-turnos").hidden = !esAdmin;
  document.getElementById("bloque-socios").hidden = !esAdmin;

  cargarRutinas();
  async function cargarRutinas() {
  const lista = document.getElementById("lista-rutinas");
  const elegir = document.getElementById("e-rutina");
  lista.innerHTML = "";
  elegir.innerHTML = "";
  const { data, error } = await supabase.from("rutinas").select("*").order("creado", { ascending: false });
  if (error) return;
  rutinasPanel = data;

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

    const opcion = document.createElement("option");
    opcion.value = r.id;
    opcion.textContent = r.titulo;
    elegir.appendChild(opcion);
  });
}

  if (esAdmin) {
    document.getElementById("fecha-turnos").value = aTexto(new Date());
    cargarTurnos();
    document.getElementById("mes-cuotas").value = aTexto(new Date()).slice(0, 7);
    cargarSocios();
  }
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
  const elegir = document.getElementById("e-rutina");
  lista.innerHTML = "";
  elegir.innerHTML = "";
  const { data, error } = await supabase.from("rutinas").select("*").order("creado", { ascending: false });
  if (error) return;
  rutinasPanel = data;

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

    const opcion = document.createElement("option");
    opcion.value = r.id;
    opcion.textContent = r.titulo;
    elegir.appendChild(opcion);
  });
}
// 5. Guardar una rutina nueva
document.getElementById("form-rutina").addEventListener("submit", async (e) => {
  e.preventDefault();
  const mensaje = document.getElementById("mensaje-rutina");
  mensaje.textContent = "Guardando…";
  const marcados = [...document.querySelectorAll('input[name="grupo"]:checked')].map((c) => c.value);
  if (marcados.length === 0) {
    mensaje.textContent = "Marcá al menos un grupo muscular.";
    return;
  }


  const { error } = await supabase.from("rutinas").insert({
    titulo: document.getElementById("r-titulo").value.trim(),
    objetivo: document.getElementById("r-objetivo").value,
    grupo: marcados.join(", "),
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
// 6. CUOTAS
const PRECIOS = {
  "Todos los días": 35000,
  "3 veces por semana": 30000,
  "2 veces por semana": 26000,
  "Adultos mayores": 26000,
};


// Cuánto paga un socio (con 10% menos si es precio familiar)
function cuota(socio) {
  const base = PRECIOS[socio.plan] || 0;
  return socio.familiar ? Math.round(base * 0.9) : base;
}


// Muestra un número como plata: 35000 -> $35.000
function plata(numero) {
  return "$" + numero.toLocaleString("es-AR");
}


// Crea un botón chico con texto y acción
function crearBoton(texto, accion) {
  const boton = document.createElement("button");
  boton.textContent = texto;
  boton.className = "boton-chico";
  boton.onclick = accion;
  return boton;
}


async function cargarSocios() {
  const mes = document.getElementById("mes-cuotas").value;
  const lista = document.getElementById("lista-socios");
  const resumen = document.getElementById("resumen-cuotas");
  lista.innerHTML = "";


  const socios = await supabase.from("socios").select("*").eq("activo", true).order("nombre");
  const pagos = await supabase.from("pagos").select("*").eq("mes", mes);
  if (socios.error || pagos.error) {
    resumen.textContent = "No pudimos cargar los socios.";
    return;
  }


  let pagaron = 0;
  let recaudado = 0;


  socios.data.forEach((s) => {
    const pago = pagos.data.find((p) => p.socio_id === s.id);
    const fila = document.createElement("tr");
    celda(fila, s.nombre + (s.familiar ? " (familiar)" : ""));
    celda(fila, s.plan);
    celda(fila, plata(cuota(s)));


    // Columna Estado
    const estado = document.createElement("td");
    if (pago) {
      pagaron++;
      recaudado += pago.monto;
      estado.append("✅ " + pago.medio + " ");
      estado.appendChild(crearBoton("Anular", async () => {
        if (!confirm("¿Anular el pago de " + s.nombre + "?")) return;
        await supabase.from("pagos").delete().eq("id", pago.id);
        cargarSocios();
      }));
    } else {
      estado.append("❌ Debe ");
      ["Efectivo", "Transferencia"].forEach((medio) => {
        estado.appendChild(crearBoton(medio, async () => {
          await supabase.from("pagos").insert({ socio_id: s.id, mes: mes, monto: cuota(s), medio: medio });
          cargarSocios();
        }));
      });
    }
    fila.appendChild(estado);


    // Columna para dar de baja
    const baja = document.createElement("td");
    baja.appendChild(crearBoton("Dar de baja", async () => {
      if (!confirm("¿Dar de baja a " + s.nombre + "?")) return;
      await supabase.from("socios").update({ activo: false }).eq("id", s.id);
      cargarSocios();
    }));
    fila.appendChild(baja);


    lista.appendChild(fila);
  });


  resumen.textContent = "Pagaron " + pagaron + " de " + socios.data.length + " · Recaudado: " + plata(recaudado);
}


document.getElementById("mes-cuotas").addEventListener("change", cargarSocios);


// Agregar socio nuevo
document.getElementById("form-socio").addEventListener("submit", async (e) => {
  e.preventDefault();
  const mensaje = document.getElementById("mensaje-socio");
  const { error } = await supabase.from("socios").insert({
    nombre: document.getElementById("s-nombre").value.trim(),
    telefono: document.getElementById("s-telefono").value.trim() || null,
    plan: document.getElementById("s-plan").value,
    familiar: document.getElementById("s-familiar").checked,
  });
  if (error) {
    mensaje.textContent = "No se pudo agregar. Revisá los datos.";
    return;
  }
  mensaje.textContent = "✅ Socio agregado.";
  document.getElementById("form-socio").reset();
  cargarSocios();
});
// 7. ENVIAR RUTINA POR WHATSAPP
const SALTO = String.fromCharCode(10); // el "Enter" de un renglón
let rutinasPanel = [];

// Llena la lista de socios (solo los que tienen WhatsApp)
async function cargarSociosParaEnviar() {
  const elegir = document.getElementById("e-socio");
  elegir.innerHTML = '<option value="">Escribir el número a mano</option>';
  const { data, error } = await supabase.from("socios").select("nombre, telefono").eq("activo", true).order("nombre");
  if (error) return;
  data.forEach((s) => {
    if (!s.telefono) return;
    const opcion = document.createElement("option");
    opcion.value = s.telefono;
    opcion.textContent = s.nombre;
    elegir.appendChild(opcion);
  });
}

// Al elegir un socio, se completa su número
document.getElementById("e-socio").addEventListener("change", (e) => {
  document.getElementById("e-telefono").value = e.target.value;
});

// Arma el mensaje y abre WhatsApp
document.getElementById("form-enviar").addEventListener("submit", (e) => {
  e.preventDefault();
  const mensaje = document.getElementById("mensaje-enviar");
  const r = rutinasPanel.find((x) => String(x.id) === document.getElementById("e-rutina").value);

  // Deja solo los números del teléfono
  let numero = document.getElementById("e-telefono").value.split("").filter((c) => c >= "0" && c <= "9").join("");
  if (!r || numero.length < 8) {
    mensaje.textContent = "Elegí una rutina y poné un WhatsApp válido.";
    return;
  }
  if (numero.startsWith("0")) numero = numero.slice(1);
  if (!numero.startsWith("54")) numero = "549" + numero;

  const renglones = ["💪 Japo Deportes · " + r.titulo, r.objetivo + " · " + r.grupo + " · " + r.nivel, ""];
  r.ejercicios.split(SALTO).join(";").split(";").forEach((linea) => {
    if (linea.trim() !== "") renglones.push("• " + linea.trim());
  });
  if (r.indicaciones) renglones.push("", r.indicaciones);
  renglones.push("", "Ante cualquier duda, consultá al profe. ¡Rendirse nunca fue una opción!");

  window.open("https://wa.me/" + numero + "?text=" + encodeURIComponent(renglones.join(SALTO)), "_blank");
  mensaje.textContent = "✅ Se abrió WhatsApp. Revisá el mensaje y tocá Enviar.";
});
revisarSesion();