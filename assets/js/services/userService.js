// Servicio de usuarios: todo con Axios
// Todas las rutas de usuarios son solo para administrador, por eso llevan token

async function listarUsuarios() {
  const response = await axios.get(`${API_URL}/users`, cabeceraAxios());
  return response.data.data;
}

// Se llama "PorId" para no confundirse con obtenerUsuario() de api.js
async function obtenerUsuarioPorId(id) {
  const response = await axios.get(`${API_URL}/users/${id}`, cabeceraAxios());
  return response.data.data;
}

async function crearUsuario(datos) {
  const response = await axios.post(`${API_URL}/users`, datos, cabeceraAxios());
  return response.data;
}

async function actualizarUsuario(id, datos) {
  const response = await axios.put(`${API_URL}/users/${id}`, datos, cabeceraAxios());
  return response.data;
}

async function eliminarUsuario(id) {
  const response = await axios.delete(`${API_URL}/users/${id}`, cabeceraAxios());
  return response.data;
}
