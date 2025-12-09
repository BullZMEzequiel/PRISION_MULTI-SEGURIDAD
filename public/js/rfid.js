// js/rfid.js
import { db } from "./firebase.js";
import {
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const uidLabel = document.getElementById("uidDetectado");
const btnUsar  = document.getElementById("btnUsar");
const msg      = document.getElementById("rfidMsg");

let ultimoUID = null;

// Escuchar rfid_ultimo en tiempo real
onValue(ref(db, "rfid_ultimo"), snap => {
  if (!snap.exists()) {
    uidLabel.textContent = "Esperando detección...";
    btnUsar.disabled = true;
    return;
  }

  const data = snap.val();
  const keys = Object.keys(data);

  if (keys.length === 0) {
    uidLabel.textContent = "Esperando detección...";
    btnUsar.disabled = true;
    return;
  }

  // Tomar el último nodo agregado
  const lastKey = keys[keys.length - 1];
  const registro = data[lastKey];

  if (!registro.uid) {
    uidLabel.textContent = "Esperando detección...";
    btnUsar.disabled = true;
    return;
  }

  ultimoUID = registro.uid;

  uidLabel.textContent = "UID Detectado: " + ultimoUID;

  if (registro.timestamp) {
    uidLabel.textContent += " (" + registro.timestamp + ")";
  }

  btnUsar.disabled = false;
});

// Guardar en sessionStorage
btnUsar.addEventListener("click", () => {
  if (!ultimoUID) {
    msg.textContent = "No hay RFID válido detectado.";
    return;
  }

  sessionStorage.setItem("rfid_detectado", ultimoUID);
  msg.textContent = "Llaverito guardado. Redirigiendo...";

  setTimeout(() => {
    window.location.href = "credenciales.html";
  }, 1200);
});
