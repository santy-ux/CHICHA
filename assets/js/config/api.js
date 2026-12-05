// Dirección base de la API
const API_URL = "http://localhost:3001/api";


function guardarToken(token) {
  localStorage.setItem("token", token);
}


function obtenerToken() {
  return localStorage.getItem("token");
}

function guardarUsuario(usuario) {
  localStorage.setItem("usuario", JSON.stringify(usuario));
}

function obtenerUsuario() {
  return JSON.parse(localStorage.getItem("usuario"));
}

function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}