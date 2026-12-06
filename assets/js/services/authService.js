// Login con Fetch
async function loginRequest(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const resultado = await response.json();

  if (!response.ok) {
    throw new Error(resultado.message || `Error HTTP: ${response.status}`);
  }

  return resultado.data;
}

// Perfil del usuario logueado con Axios
async function obtenerPerfil() {
  const response = await axios.get(`${API_URL}/auth/profile`, cabeceraAxios());
  return response.data.data;
}
