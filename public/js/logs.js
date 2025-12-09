// js/logs.js
import { db } from "./firebase.js";
import {
  ref,
  onValue,
  remove,
  get
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

// ELEMENTOS HTML
const tabla = document.getElementById("tablaLogs");

const btnBorrarTodo = document.getElementById("btnBorrarTodo");
const btnBorrar12h  = document.getElementById("btnBorrar12h");
const btnBorrar7d   = document.getElementById("btnBorrar7d");

// Mapa de usuarios
let usuariosMap = {};

onValue(ref(db, "usuarios"), snap => {
  usuariosMap = {};
  snap.forEach(ch => {
    usuariosMap[ch.key] = ch.val().nombre;
  });
});

// Cargar logs en tabla
onValue(ref(db, "logs"), snap => {
  tabla.innerHTML = "";

  if (!snap.exists()) {
    tabla.innerHTML = "<tr><td colspan='6'>Sin registros</td></tr>";
    return;
  }

  const data = snap.val();
  const keys = Object.keys(data);

  // ordenar por timestamp descendente
  keys.sort((a, b) => {
    const t1 = data[a].timestamp || "";
    const t2 = data[b].timestamp || "";
    return t1 < t2 ? 1 : -1;
  });

  keys.forEach(k => {
    const log = data[k];
    const fecha     = log.timestamp || "-";
    const userId    = log.usuarioId || "DESCONOCIDO";
    const usuario   = usuariosMap[userId] ? `${usuariosMap[userId]} (${userId})` : userId;
    const puerta    = log.puerta || "-";
    const tipo      = log.evento || "-";
    const valor     = log.valor || "-";
    const resultado = tipo.includes("OK") ? "PERMITIDO" : "DENEGADO";

    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${fecha}</td>
      <td>${usuario}</td>
      <td>${puerta}</td>
      <td>${tipo}</td>
      <td>${valor}</td>
      <td>${resultado}</td>
    `;
    tabla.appendChild(fila);
  });
});


// ===============================
// BORRAR TODOS
// ===============================
btnBorrarTodo.addEventListener("click", async () => {
  if (!confirm("¿Eliminar TODOS los registros?")) return;

  await remove(ref(db, "logs"));
  alert("Todos los registros fueron eliminados.");
});


// ===============================
// BORRAR ÚLTIMAS 12 HORAS
// ===============================
btnBorrar12h.addEventListener("click", async () => {
  if (!confirm("¿Eliminar registros de las últimas 12 horas?")) return;

  const snap = await get(ref(db, "logs"));
  if (!snap.exists()) return;

  const data = snap.val();
  const ahora = new Date();

  for (let id in data) {
    const t = data[id].timestamp;
    if (!t) continue;

    const fecha = new Date(t.replace(" ", "T"));
    const diffH = (ahora - fecha) / 3600000;

    if (diffH <= 12) remove(ref(db, "logs/" + id));
  }

  alert("Registros recientes eliminados.");
});


// ===============================
// BORRAR MÁS ANTIGUOS DE 7 DÍAS
// ===============================
btnBorrar7d.addEventListener("click", async () => {
  if (!confirm("¿Eliminar registros con más de 7 días?")) return;

  const snap = await get(ref(db, "logs"));
  if (!snap.exists()) return;

  const data = snap.val();
  const ahora = new Date();

  for (let id in data) {
    const t = data[id].timestamp;
    if (!t) continue;

    const fecha = new Date(t.replace(" ", "T"));
    const diffD = (ahora - fecha) / 86400000;

    if (diffD > 7) remove(ref(db, "logs/" + id));
  }

  alert("Registros antiguos eliminados.");
});

