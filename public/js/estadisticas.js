import { db } from "./firebase.js";
import {
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

// ELEMENTOS HTML
let logs = [];
let usuariosMap = {};

// Cargar usuarios
onValue(ref(db, "usuarios"), snap => {
  usuariosMap = {};
  snap.forEach(ch => {
    usuariosMap[ch.key] = ch.val().nombre;
  });
});

// Cargar logs
onValue(ref(db, "logs"), snap => {
  logs = [];
  if (!snap.exists()) return;

  snap.forEach(ch => {
    logs.push(ch.val());
  });

  generarEstadisticas();
});

// ===============================
// GENERAR ESTADÍSTICAS
// ===============================
function generarEstadisticas() {

  const ahora = new Date();

  let ult24h = 0;
  let ok = 0;
  let fail = 0;

  let metodoPIN = 0;
  let metodoRFID = 0;

  let usuariosCount = {};

  logs.forEach(log => {
    const dateObj = new Date(log.timestamp?.replace(" ", "T"));

    // últimas 24 horas
    if ((ahora - dateObj) / 3600000 <= 24) {
      ult24h++;
    }

    // permitidos vs denegados
    if (log.evento.includes("OK")) ok++;
    else fail++;

    // método
    if (log.puerta === "puerta1") metodoRFID++;
    if (log.puerta === "puerta2") metodoPIN++;

    // usuarios
    const uid = log.usuarioId || "DESCONOCIDO";
    const realName = usuariosMap[uid] || uid;

    usuariosCount[realName] = (usuariosCount[realName] || 0) + 1;
  });

  // Graficos
  chart24h(ult24h);
  chartOKFail(ok, fail);
  chartMetodo(metodoRFID, metodoPIN);
  chartUsuarios(usuariosCount);
}


// ===============================
// CHARTS
// ===============================
function chart24h(total) {
  new Chart(document.getElementById("chart24h"), {
    type: "bar",
    data: {
      labels: ["Últimas 24h"],
      datasets: [{
        label: "Accesos",
        data: [total]
      }]
    }
  });
}

function chartOKFail(ok, fail) {
  new Chart(document.getElementById("chartOKFail"), {
    type: "pie",
    data: {
      labels: ["Permitidos", "Denegados"],
      datasets: [{
        data: [ok, fail]
      }]
    }
  });
}

function chartMetodo(rfid, pin) {
  new Chart(document.getElementById("chartTipo"), {
    type: "doughnut",
    data: {
      labels: ["RFID", "PIN"],
      datasets: [{
        data: [rfid, pin]
      }]
    }
  });
}

function chartUsuarios(usuariosCount) {
  new Chart(document.getElementById("chartUsuarios"), {
    type: "bar",
    data: {
      labels: Object.keys(usuariosCount),
      datasets: [{
        label: "Accesos",
        data: Object.values(usuariosCount)
      }]
    }
  });
}
