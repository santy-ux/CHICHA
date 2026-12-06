// Barra superior: perfil, cerrar sesión y botón del menú en celular

const modalPerfil = new bootstrap.Modal(document.getElementById("modal-perfil"));

function activarNavbar() {

  // Botón de cerrar sesión
  document.getElementById("boton-salir").addEventListener("click", function () {
    cerrarSesion();
    mostrarLogin();
  });

  // Nombre del usuario: abre el perfil
  document.getElementById("boton-perfil").addEventListener("click", verPerfil);

  // Botón de las tres rayas (solo se ve en pantallas pequeñas)
  document.getElementById("boton-menu").addEventListener("click", function () {
    document.querySelector(".menu-lateral").classList.toggle("menu-abierto");
  });
}

// Consulta el perfil a la API (GET /auth/profile con Axios)
async function verPerfil() {
  const cuerpo = document.getElementById("cuerpo-perfil");
  cuerpo.innerHTML = mostrarCargando();
  modalPerfil.show();

  try {
    const perfil = await obtenerPerfil();

    cuerpo.innerHTML = `
      <p class="m-0"><strong>Nombre:</strong> ${escaparHTML(perfil.name)}</p>
      <p class="m-0"><strong>Correo:</strong> ${escaparHTML(perfil.email)}</p>
      <p class="m-0"><strong>Teléfono:</strong> ${escaparHTML(perfil.phone) || "-"}</p>
      <p class="m-0"><strong>Rol:</strong> ${escaparHTML(perfil.role)}</p>
    `;
  } catch (error) {
    cuerpo.innerHTML = "";
    modalPerfil.hide();
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}
