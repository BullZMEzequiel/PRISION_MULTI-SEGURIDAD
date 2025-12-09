// Rutas corregidas para imágenes ficticias
const imagenes = [
  { src: "../imagenes/oficial.jpg", titulo: "PRISIÓN ESTATAL NO NAME", delito: "Sistema de Control y Vigilancia" },
  { src: "../imagenes/alan.jpg", titulo: "SE BUSCA", delito: "Peligrosidad Nivel 5 – Fuga reciente" },
  { src: "../imagenes/adam.jpg", titulo: "SE BUSCA", delito: "Robo mayor – 43 donas" },
  { src: "../imagenes/gabriel.jpg", titulo: "SE BUSCA", delito: "Hurto institucional" },
  { src: "../imagenes/yhair.jpg", titulo: "SE BUSCA", delito: "Fuga con equipos electrónicos" }
];

// Inyección de fondo
const cont = document.createElement("div");
cont.className = "global-bg-container";

imagenes.forEach((img, i) => {
  const div = document.createElement("div");
  div.className = "global-bg-slide";
  div.style.backgroundImage = `url('${img.src}')`;
  if (i === 0) div.classList.add("active");
  cont.appendChild(div);
});

document.body.prepend(cont);

// Overlay
const overlay = document.createElement("div");
overlay.className = "global-bg-overlay";
document.body.prepend(overlay);

// Animación
const slides = [...document.querySelectorAll(".global-bg-slide")];
let index = 0;

setInterval(() => {
  slides.forEach(s => s.classList.remove("active"));
  index = (index + 1) % slides.length;
  slides[index].classList.add("active");
}, 5000);
