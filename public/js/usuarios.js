// js/usuarios.js
import { db } from "./firebase.js";
import {
  ref, set, push, update, remove, onValue
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const tabla = document.getElementById("tablaUsuarios");
const formBox = document.getElementById("formUsuarios");

let modo = "crear";  // "crear" o "editar"
let usuarioEditando = null;

// ==============================
// FORMULARIO HTML DINÁMICO
// ==============================
formBox.innerHTML = `
  <h3>Registrar / Editar Usuario</h3>
  <input id="nombre" placeholder="Nombre completo">
  <input id="emailUsuario" placeholder="Correo electrónico">
  <select id="rolUsuario">
    <option value="admin">Admin</option>
    <option value="jefe">Jefe</option>
    <option value="guardia">Guardia</option>
  </select>

  <button id="btnGuardar">Guardar usuario</button>
  <button id="btnCancelar" class="secondary" style="display:none;">Cancelar</button>
  <p id="msgUser"></p>
`;

const nombreInput = document.getElementById("nombre");
const emailInput  = document.getElementById("emailUsuario");
const rolInput    = document.getElementById("rolUsuario");
const msg         = document.getElementById("msgUser");
const btnGuardar  = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");

// ==============================
// GUARDAR USUARIO
// ==============================
btnGuardar.addEventListener("click", async () => {
  const nombre = nombreInput.value.trim();
  const email = emailInput.value.trim();
  const rol = rolInput.value;

  if (!nombre || !email) {
    msg.textContent = "Completa todos los campos";
    return;
  }

  if (modo === "crear") {
    const nuevo = push(ref(db, "usuarios"));
    await set(nuevo, {
      nombre,
      email,
      rol
    });
    msg.textContent = "Usuario creado correctamente.";
  } else {
    await update(ref(db, "usuarios/" + usuarioEditando), {
      nombre,
      email,
      rol
    });
    msg.textContent = "Usuario actualizado.";
  }

  // limpiar
  nombreInput.value = "";
  emailInput.value = "";
  rolInput.value = "guardia";
  modo = "crear";
  usuarioEditando = null;
  btnCancelar.style.display = "none";
});

// cancelar
btnCancelar.addEventListener("click", () => {
  nombreInput.value = "";
  emailInput.value = "";
  rolInput.value = "guardia";
  modo = "crear";
  usuarioEditando = null;
  btnCancelar.style.display = "none";
});

// ==============================
// LISTADO
// ==============================
onValue(ref(db, "usuarios"), snap => {
  tabla.innerHTML = "";
  snap.forEach(ch => {
    const id = ch.key;
    const u = ch.val();

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${id}</td>
      <td>${u.nombre}</td>
      <td>${u.email}</td>
      <td>${u.rol}</td>
      <td>
        <button onclick="editarUsuario('${id}')">Editar</button>
        <button class="secondary" onclick="borrarUsuario('${id}')">Eliminar</button>
      </td>
    `;

    tabla.appendChild(tr);
  });
});

// ==============================
// FUNCIONES GLOBALES
// ==============================
window.editarUsuario = (id) => {
  usuarioEditando = id;
  modo = "editar";

  btnCancelar.style.display = "inline-block";

  // cargar datos al form
  onValue(ref(db, "usuarios/" + id), snap => {
    const u = snap.val();
    nombreInput.value = u.nombre;
    emailInput.value = u.email;
    rolInput.value = u.rol;
  }, { onlyOnce:true });
};

window.borrarUsuario = async (id) => {
  if (!confirm("¿Eliminar este usuario?")) return;

  await remove(ref(db, "usuarios/" + id));
};
