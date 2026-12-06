const vistaLogin = document.getElementById("vista-login");
const vistaPanel = document.getElementById("vista-panel");
const contenido = document.getElementById("contenido");

function mostrarLogin() {
  vistaPanel.classList.add("d-none");
  vistaLogin.classList.remove("d-none");

  // Se limpia el formulario para que no quede la contraseña escrita
  document.getElementById("form-login").reset();
}

function mostrarPanel() {
  const usuario = obtenerUsuario();
  document.getElementById("nombre-usuario").textContent = usuario.name;

  vistaLogin.classList.add("d-none");
  vistaPanel.classList.remove("d-none");

  cargarModulo("dashboard");
}

// Cambia el contenido según el módulo que se elija
function cargarModulo(nombre) {

  // Resaltar el enlace del menú que corresponde
  enlacesMenu.forEach(function (enlace) {
    if (enlace.dataset.modulo === nombre) {
      enlace.classList.add("activo");
    } else {
      enlace.classList.remove("activo");
    }
  });

  if (nombre === "dashboard") {
    cargarDashboard();
  } else if (nombre === "productos") {
    cargarProductos();
  } else if (nombre === "categorias") {
    cargarCategorias();
  } else if (nombre === "paises") {
    cargarPaises();
  } else if (nombre === "usuarios") {
    cargarUsuarios();
  }
}

activarMenu();
activarNavbar();

// Esto va al final: si hay sesión guardada, entra directo al panel
if (obtenerToken() && obtenerUsuario()) {
  mostrarPanel();
} else {
  mostrarLogin();
}
