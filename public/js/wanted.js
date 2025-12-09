const slides = [...document.querySelectorAll('.wanted-slide')];
let index = 0;

function cambiarSlide() {
    slides.forEach(s => s.classList.remove('active'));

    index = (index + 1) % slides.length;
    slides[index].classList.add('active');

    const titulo = slides[index].getAttribute("data-titulo");
    const delito = slides[index].getAttribute("data-delito");

    document.getElementById("wantedTitulo").textContent = titulo;
    document.getElementById("wantedDelito").textContent = delito;
}

setInterval(cambiarSlide, 5000);
