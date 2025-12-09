import { db } from "./firebase.js";
import { ref, get, child } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

// Total usuarios
async function metricUsuarios(){
  const snap = await get(child(ref(db), "usuarios"));
  document.getElementById("metricUsuarios").textContent = snap.numChildren();
}

// Total credenciales
async function metricCred(){
  const snap = await get(child(ref(db), "credenciales"));
  document.getElementById("metricCredActivas").textContent = snap.numChildren();
}

// Accesos últimas 24 horas
async function metricAcc24(){
  const logs = await get(child(ref(db), "logs"));
  let n = 0;
  const limite = Date.now() - 86400000;

  logs.forEach(log => {
    const x = log.val();
    if (x.timestamp >= limite) n++;
  });

  document.getElementById("metricAcc24h").textContent = n;
}

// Permitidos / Denegados HOY
async function metricPermDen(){
  const logs = await get(child(ref(db), "logs"));
  let p = 0, d = 0;
  const hoy = new Date().toDateString();

  logs.forEach(l => {
    const x = l.val();
    if (!x.timestamp) return;
    if (new Date(x.timestamp).toDateString() === hoy){
      if (x.estado === "permitido") p++;
      else d++;
    }
  });

  document.getElementById("metricPermDen").textContent = `${p} / ${d}`;
}

metricUsuarios();
metricCred();
metricAcc24();
metricPermDen();
