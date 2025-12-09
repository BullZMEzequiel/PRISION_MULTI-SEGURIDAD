// js/auth.js
import { auth, db } from "./firebase.js";
import { signInWithEmailAndPassword } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { ref, get, child } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const btn = document.getElementById("loginBtn");
const msg = document.getElementById("msg");

btn.addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const pass  = document.getElementById("password").value.trim();

  if (!email || !pass) {
    msg.textContent = "Completa correo y contraseña.";
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, pass);

    // Obtener rol
    const usuariosSnap = await get(child(ref(db), "usuarios"));
    let rol = null, nombre = null;

    usuariosSnap.forEach(ch => {
      const u = ch.val();
      if (u.email === email) {
        rol = u.rol;
        nombre = u.nombre || "Usuario";
      }
    });

    if (!rol) {
      msg.textContent = "Usuario sin rol asignado.";
      return;
    }

    // Guardar variables
    sessionStorage.setItem("rol", rol);
    sessionStorage.setItem("email", email);
    sessionStorage.setItem("nombre", nombre);

    // REDIRECCIONES CORRECTAS
    if (rol === "admin") {
      window.location.href = "app/home.html";
    } 
    else if (rol === "jefe") {
      window.location.href = "app/home_jefe.html";
    } 
    else if (rol === "guardia") {
      window.location.href = "app/home_guardia.html";
    }
    else {
      msg.textContent = "Rol desconocido.";
    }

  } catch (err) {
    console.error(err);
    msg.textContent = "Error: " + err.message;
  }
});
