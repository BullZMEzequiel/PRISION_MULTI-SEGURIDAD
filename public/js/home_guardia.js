// home_guardia.js
import { db } from "./firebase.js";
import { ref, get, child } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

// ACCESOS HOY
async function cargarAccesosHoy() {
  const logsSnap = await get(child(ref(db), "logs"));
  let contador = 0;

  const hoy = new Date().toDateString();

  logsSnap.forEach(l => {
    const acceso = l.val();
    if (!acceso.timestamp) return;

    if (new Date(acceso.timestamp).toDateString() === hoy) {
      contador++;
    }
  });

  document.getElementById("metricAccHoy").textContent = contador;
}

// DENEGADOS HOY
async function cargarDenegadosHoy() {
  const logsSnap = await get(child(ref(db), "logs"));
  let den = 0;

  const hoy = new Date().toDateString();

  logsSnap.forEach(l => {
    const acceso = l.val();
    if (!acceso.timestamp) return;

    if (new Date(acceso.timestamp).toDateString() === hoy) {
      if (acceso.estado !== "permitido") den++;
    }
  });

  document.getElementById("metricDenHoy").textContent = den;
}

// START
cargarAccesosHoy();
cargarDenegadosHoy();
