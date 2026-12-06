// Muestra un aviso en la esquina que desaparece solo
// tipo puede ser: "success" (verde) o "danger" (rojo)
function mostrarNotificacion(mensaje, tipo) {
  const caja = document.getElementById("caja-notificaciones");

  const aviso = document.createElement("div");
  aviso.className = "alert alert-" + tipo;
  aviso.textContent = mensaje;

  caja.appendChild(aviso);

  // A los 3 segundos y medio se quita
  setTimeout(function () {
    aviso.remove();
  }, 3500);
}

// Devuelve el HTML del indicador de carga
function mostrarCargando() {
  return `
    <div class="text-center py-5">
      <div class="spinner-border text-primary"></div>
      <p class="mt-2">Cargando...</p>
    </div>
  `;
}