# Meeplefy

[English](README.md) · **Español**

Meeplefy es una aplicación web para llevar el registro de tu afición a los juegos de mesa: tu colección, las partidas que juegas y las estadísticas que salen de ellas.

> Meeplefy fue mi Trabajo Fin de Grado (TFG), calificado con Matrícula de Honor.

![Tablero de Meeplefy](docs/screenshots/dashboard.png)

## Qué puedes hacer

- **Registrar partidas** con sus jugadores, puntuación por rondas y ganador. Las partidas pueden aparecer en tu Google Calendar.
- **Ver tus estadísticas**: partidas jugadas y ganadas, mejor puntuación, tasa de victorias, juegos más jugados, con quién juegas más y partidas por mes.
- **Organizar tu colección** en bibliotecas: juegos que tienes, que quieres, que has prestado o que te gustan, y bibliotecas propias como «Para dos» o «Noche de amigos».
- **Explorar juegos** del catálogo de [BoardGameGeek](https://boardgamegeek.com), con su ficha y precios en tiendas españolas (vía [preciosjuegosdemesa.es](https://preciosjuegosdemesa.es)).
- **Recibir recomendaciones** de juegos según lo que tienes, lo que te gusta y lo que más juegas, generadas con un modelo de lenguaje a través de [OpenRouter](https://openrouter.ai).
- **Lanzar dados** de varios tipos (d4, d6, d8, d10, d12, d20) desde el propio tablero.

## Capturas

| Explorar | Ficha del juego y precios en tiendas |
| --- | --- |
| ![Explorar](docs/screenshots/explore.png) | ![Ficha del juego y precios en tiendas](docs/screenshots/game-detail.png) |
| **Recomendaciones** | **Bibliotecas** |
| ![Recomendaciones](docs/screenshots/recommendations.png) | ![Bibliotecas](docs/screenshots/libraries.png) |
| **Una biblioteca** | **Detalle de una partida** |
| ![Una biblioteca](docs/screenshots/library.png) | ![Detalle de una partida](docs/screenshots/play.png) |
| **Perfil** | **Inicio de sesión** |
| ![Perfil](docs/screenshots/profile.png) | ![Inicio de sesión](docs/screenshots/login.png) |

La interfaz se rediseñó en 2026. Puedes ver [las capturas del diseño original](docs/original-design/).

## Tecnología

| Parte | Herramientas |
| --- | --- |
| Frontend | React 18, Vite, Material UI |
| Backend | Django 5.1, Django REST Framework |
| Tareas en segundo plano | Celery y Redis (importación del catálogo y precios) |
| Base de datos | MariaDB |
| Servicios externos | API XML de BoardGameGeek, Google Calendar, OpenRouter |
| Despliegue | Docker Compose |

## Cómo ejecutarlo en local

Necesitas [Docker](https://docs.docker.com/get-docker/) y `make`.

1. Clona el repositorio:

   ```bash
   git clone https://github.com/stardusther/meeplefy.git
   cd meeplefy
   ```

2. Crea tu archivo de configuración a partir del ejemplo y rellénalo:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Para qué sirve |
   | --- | --- |
   | `VITE_API_URL` | Dirección del backend. En local, `http://localhost:8000`. |
   | `BGG_ACCESS_TOKEN` | Opcional: importar juegos de BoardGameGeek y su lista en directo de «Populares hoy». Sin ella, Explorar usa los juegos que ya hay en tu base de datos. Se pide en [boardgamegeek.com/applications](https://boardgamegeek.com/applications). |
   | `OPENROUTER_API_KEY` | Recomendaciones de juegos. Gratis en [openrouter.ai](https://openrouter.ai) (Perfil → API Keys). |
   | `OPENROUTER_MODELS` | Opcional: modelos separados por comas, que se prueban en orden. Por defecto usa modelos gratuitos; cámbialo si alguno deja de estarlo. |
   | `GOOGLE_OAUTH2_CLIENT_ID`, `GOOGLE_OAUTH2_CLIENT_SECRET` | Opcional: sincronización con Google Calendar. Se crean en [Google Cloud Console](https://console.cloud.google.com/apis/credentials). |
   | `DJANGO_SECRET_KEY` | Obligatoria en producción. En local puede quedar vacía. |
   | `DATABASE_PASSWORD` | Obligatoria en producción (`.env.prod`). En local la base de datos usa `meeplefy`. |

3. Construye y arranca los contenedores:

   ```bash
   make build
   make up
   ```

4. Abre la aplicación:

   - Frontend: <http://localhost:3000>
   - API: <http://localhost:8000>

5. (Opcional) Carga el catálogo de juegos de BoardGameGeek:

   ```bash
   make api-populate-dev
   ```

Para ver todos los comandos disponibles: `make help`.

### Tests

```bash
make api-test
```

## Estructura

```
backend/        API en Django
  src/boardgame       catálogo de juegos, precios y recomendaciones
  src/plays           partidas, jugadores, rondas y puntuaciones
  src/library         bibliotecas de cada usuario
  src/user            cuentas, perfil y estadísticas
  src/google_calendar_api  sincronización con Google Calendar
frontend/       aplicación en React
docs/screenshots/  capturas de este README
```

## Licencia

Copyright © 2025 Esther García. Todos los derechos reservados.

Este código se publica como parte de un portfolio para que se pueda leer. No se permite copiarlo, modificarlo, distribuirlo ni usarlo, total o parcialmente, sin permiso por escrito. Consulta [LICENSE](LICENSE).
