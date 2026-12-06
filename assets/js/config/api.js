// Dirección base de la API
const API_URL = "http://localhost:3001/api";

// ---------- Sesión: token y usuario ----------
// Nunca se guarda la contraseña, solo el token y los datos del usuario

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

// ---------- Ayudas para Fetch ----------

// Cabeceras para las peticiones que llevan datos y token
function cabeceras() {
  return {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + obtenerToken()
  };
}

// Fetch no lanza error cuando el servidor responde 400, 404, 409...
// por eso revisamos response.ok y lanzamos el error nosotros
async function leerRespuesta(response) {
  const resultado = await response.json();

  // 401 = token vencido o sin token: se cierra la sesión
  if (response.status === 401) {
    cerrarSesion();
    mostrarLogin();
  }

  if (!response.ok) {
    throw new Error(resultado.message || "Error HTTP: " + response.status);
  }

  return resultado;
}

// Mensaje claro cuando falla la conexión con Fetch
function textoError(error) {
  // Cada navegador escribe distinto el error de conexión
  const sinConexion = ["Failed to fetch", "NetworkError", "Load failed", "fetch failed"];

  for (let i = 0; i < sinConexion.length; i++) {
    if (error.message.includes(sinConexion[i])) {
      return "No se pudo conectar con la API";
    }
  }
  return error.message;
}

// ---------- Ayudas para Axios ----------

// Axios recibe el token dentro de un objeto de configuración
function cabeceraAxios() {
  return {
    headers: { Authorization: "Bearer " + obtenerToken() }
  };
}

// Axios guarda la respuesta del servidor en error.response
function textoErrorAxios(error) {
  if (error.response) {
    if (error.response.status === 401) {
      cerrarSesion();
      mostrarLogin();
    }
    if (error.response.data && error.response.data.message) {
      return error.response.data.message;
    }
    return "Error HTTP: " + error.response.status;
  }
  return "No se pudo conectar con la API";
}

// Sirve para cualquier error, sea de Fetch o de Axios
function textoDeError(error) {
  if (error.response || error.isAxiosError) {
    return textoErrorAxios(error);
  }
  return textoError(error);
}

// ---------- Otras ayudas ----------

// Evita que un texto con etiquetas rompa la página
function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto || "";
  return div.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function formatearPrecio(valor) {
  return "$ " + Number(valor).toLocaleString("es-CO");
}
