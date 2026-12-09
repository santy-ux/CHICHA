// Servicio de roles: solo consulta, con Fetch

async function listarRoles() {
  const response = await fetch(`${API_URL}/users/roles`, {
    headers: cabeceras()
  });
  const resultado = await leerRespuesta(response);
  return resultado.data;
}
