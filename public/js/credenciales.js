import { db } from "./firebase.js";
import {
  ref, get, set, update, push, remove, child
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const formDiv  = document.getElementById("formCredenciales");
const tablaDiv = document.getElementById("tablaCredenciales");

// ======================================================
// Cargar usuarios
// ======================================================
async function cargarUsuarios() {
  const snap = await get(child(ref(db), "usuarios"));
  const lista = [];
  snap.forEach(ch => lista.push({ id: ch.key, ...ch.val() }));
  return lista;
}

// ======================================================
// Renderizar formulario de creación
// ======================================================
async function renderForm() {
  const usuarios = await cargarUsuarios();

  formDiv.innerHTML = `
    <label>Usuario:</label>
    <select id="usuarioSelect"></select>

    <label>Tipo de credencial:</label>
    <select id="tipoSelect">
      <option value="rfid">RFID – Puerta 1</option>
      <option value="pin">PIN – Puerta 2</option>
      <option value="color">Color – Puerta 3</option>
    </select>

    <label>Valor:</label>
    <input type="text" id="valorInput" placeholder="Ej: A1B2C3 ó 1234 ó R,R,B,A">

    <label>Activo:</label>
    <select id="activoSelect">
      <option value="true">Activo</option>
      <option value="false">Inactivo</option>
    </select>

    <button id="btnGuardar">Crear</button>
    <p id="msg" style="color:white;margin-top:10px;"></p>
  `;

  const sel = document.getElementById("usuarioSelect");
  usuarios.forEach(u => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = `${u.nombre} (${u.email})`;
    sel.appendChild(opt);
  });

  document.getElementById("btnGuardar").onclick = guardarCredencial;
}

// ======================================================
// Crear credencial
// ======================================================
async function guardarCredencial() {
  const usuarioId = document.getElementById("usuarioSelect").value;
  const tipo      = document.getElementById("tipoSelect").value;
  const valor     = document.getElementById("valorInput").value.trim();
  const activo    = document.getElementById("activoSelect").value === "true";

  const msg = document.getElementById("msg");

  if (!usuarioId || !valor) {
    msg.textContent = "Complete todos los campos.";
    msg.style.color = "red";
    return;
  }

  let puerta = "";
  if (tipo === "rfid")  puerta = "puerta1";
  if (tipo === "pin")   puerta = "puerta2";
  if (tipo === "color") puerta = "puerta3";

  const nuevaRef = push(ref(db, "credenciales"));

  await set(nuevaRef, {
    usuarioId, tipo, valor, puerta, activo
  });

  msg.textContent = "Credencial creada.";
  msg.style.color = "lightgreen";

  document.getElementById("valorInput").value = "";

  renderTabla();
}

// ======================================================
// Renderizar tabla completa
// ======================================================
async function renderTabla() {
  const credSnap = await get(child(ref(db), "credenciales"));
  const users    = await cargarUsuarios();

  tablaDiv.innerHTML = "";

  credSnap.forEach(ch => {
    const c = ch.val();
    const id = ch.key;

    const usuario = users.find(u => u.id === c.usuarioId);
    const nombre = usuario ? usuario.nombre : "??";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${nombre}</td>
      <td>${c.tipo}</td>
      <td>${c.valor}</td>
      <td>${c.puerta}</td>
      <td>
        <label class="switch">
          <input type="checkbox" ${c.activo ? "checked" : ""} 
                 onchange="toggleActivo('${id}', this.checked)">
          <span class="slider"></span>
        </label>
      </td>

      <td>
        <button onclick="editarCredencial('${id}')">Editar</button>
        <button onclick="eliminarCredencial('${id}')">Eliminar</button>
      </td>
    `;

    tablaDiv.appendChild(tr);
  });
}

// ======================================================
// Activar / desactivar
// ======================================================
window.toggleActivo = async function(id, estado) {
  await update(ref(db, "credenciales/" + id), { activo: estado });
  renderTabla();
};

// ======================================================
// Editar credencial (modal)
// ======================================================
window.editarCredencial = async function(id) {
  const snap = await get(ref(db, "credenciales/" + id));
  const c = snap.val();
  const usuarios = await cargarUsuarios();

  const modal = document.createElement("div");
  modal.className = "modal";

  modal.innerHTML = `
    <div class="modal-content">

      <h3>Editar Credencial</h3>

      <label>Usuario:</label>
      <select id="editUsuario"></select>

      <label>Tipo:</label>
      <select id="editTipo">
        <option value="rfid">RFID</option>
        <option value="pin">PIN</option>
        <option value="color">Color</option>
      </select>

      <label>Valor:</label>
      <input type="text" id="editValor">

      <label>Activo:</label>
      <select id="editActivo">
        <option value="true">Activo</option>
        <option value="false">Inactivo</option>
      </select>

      <button id="btnUpdate">Guardar cambios</button>
      <button onclick="this.parentElement.parentElement.remove()">Cerrar</button>

    </div>
  `;

  document.body.appendChild(modal);

  // rellenar selects
  const userSel = modal.querySelector("#editUsuario");
  usuarios.forEach(u => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = u.nombre;
    if (u.id === c.usuarioId) opt.selected = true;
    userSel.appendChild(opt);
  });

  modal.querySelector("#editTipo").value = c.tipo;
  modal.querySelector("#editValor").value = c.valor;
  modal.querySelector("#editActivo").value = c.activo;

  modal.querySelector("#btnUpdate").onclick = async () => {
    const usuarioId = modal.querySelector("#editUsuario").value;
    const tipo      = modal.querySelector("#editTipo").value;
    const valor     = modal.querySelector("#editValor").value.trim();
    const activo    = modal.querySelector("#editActivo").value === "true";

    let puerta = "";
    if (tipo === "rfid") puerta = "puerta1";
    if (tipo === "pin")  puerta = "puerta2";
    if (tipo === "color") puerta = "puerta3";

    await update(ref(db, "credenciales/" + id), {
      usuarioId, tipo, valor, activo, puerta
    });

    modal.remove();
    renderTabla();
  };
};

// ======================================================
// Eliminar credencial
// ======================================================
window.eliminarCredencial = async function(id) {
  if (confirm("¿Eliminar credencial?")) {
    await remove(ref(db, "credenciales/" + id));
    renderTabla();
  }
};

// ======================================================
// Inicialización
// ======================================================
renderForm();
renderTabla();
