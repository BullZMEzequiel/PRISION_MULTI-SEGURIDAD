import { auth } from "../js/firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";

document.getElementById("nombre").textContent = sessionStorage.getItem("nombre");

window.logout = function(){
  signOut(auth);
  sessionStorage.clear();
  window.location.href = "../login.html";
}

window.go = function(url){
  window.location.href = url;
}
