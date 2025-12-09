import { db } from "./firebase.js";
import {
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const metricUsuarios   = document.getElementById("metricUsuarios");
const metricCredAct    = document.getElementById("metricCredActivas");
const metricAcc24h     = document.getElementById("metricAcc24h");
const metricPermDen    = document.getElementById("metricPermDen");

let logs = [];

// Usuarios
onValue(ref(db, "usuarios"), snap => {
  if (!snap.exists()) {
    metricUsuarios.textContent = "0";
    return;
  }
  metricUsuarios.textContent = snap.size || Object.keys(snap.val()).length;
});

// Credenciales activas
onValue(ref(db, "credenciales"), snap => {
  if (!snap.exists()) {
    metricCredAct.textContent = "0";
    return;
  }
  let countAct = 0;
  snap.forEach(ch => {
    const c = ch.val();
    if (c.activo) countAct++;
  });
  metricCredAct.textContent = countAct;
});

// Logs
onValue(ref(db, "logs"), snap => {
  logs = [];
  if (!snap.exists()) {
    metricAcc24h.textContent = "0";
    metricPermDen.textContent = "-";
    return;
  }

  snap.forEach(ch => logs.push(ch.val()));
  actualizarMetricaLogs();
});

function actualizarMetricaLogs() {
  const ahora = new Date();
  let acc24h = 0;
  let okHoy = 0;
  let failHoy = 0;

  logs.forEach(l => {
    if (!l.timestamp) return;
    const fecha = new Date(l.timestamp.replace(" ", "T"));
    const diffH = (ahora - fecha) / 3600000;

    if (diffH <= 24) acc24h++;

    const mismoDia = fecha.toDateString() === ahora.toDateString();
    if (mismoDia) {
      if (l.evento && l.evento.includes("OK")) okHoy++;
      else failHoy++;
    }
  });

  metricAcc24h.textContent = acc24h;
  metricPermDen.textContent = `${okHoy} / ${failHoy}`;
}
