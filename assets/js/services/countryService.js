// Servicio de países: todo con Axios

async function listarPaises() {
  const response = await axios.get(`${API_URL}/countries`);
  return response.data.data;
}

async function obtenerPais(id) {
  const response = await axios.get(`${API_URL}/countries/${id}`);
  return response.data.data;
}

// Categorías que tienen platos en ese país
async function categoriasDePais(id) {
  const response = await axios.get(`${API_URL}/countries/${id}/categories`);
  return response.data.data;
}

async function crearPais(datos) {
  const response = await axios.post(`${API_URL}/countries`, datos, cabeceraAxios());
  return response.data;
}

async function actualizarPais(id, datos) {
  const response = await axios.put(`${API_URL}/countries/${id}`, datos, cabeceraAxios());
  return response.data;
}

async function eliminarPais(id) {
  const response = await axios.delete(`${API_URL}/countries/${id}`, cabeceraAxios());
  return response.data;
}
