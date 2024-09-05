import axios from 'axios';

// Crear una instancia de axios
const api = axios.create({
  baseURL: 'http://localhost:8000/api', // URL base de tu API
});

// Interceptor para adjuntar el token a cada solicitud
api.interceptors.request.use(
  (config) => {
    // Obtener el token de localStorage
    const token = localStorage.getItem('token');

    // Si existe el token, lo añade al header de Authorization
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }

    return config;
  },
  (error) => {
    // Manejar errores de la solicitud
    return Promise.reject(error);
  }
);

export default api;
