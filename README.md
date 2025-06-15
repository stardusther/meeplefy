# Ejecución local de Meeplefy

Para poner en marcha el proyecto Meeplefy en tu entorno local, sigue estos pasos:

---

## 1. Clonar el repositorio

```bash
git clone git@bitbucket.org:meeplefy/meeplefy.git
cd meeplefy
```

---

## 2. Crear archivo `.env.local`

En la raíz del proyecto, crea un archivo llamado `.env.local` con el siguiente contenido:

```env
VITE_API_URL=http://localhost:8000
OPENROUTER_API_KEY=tu_clave_aquí
```

### ¿Dónde consigo la `OPENROUTER_API_KEY`?

Debes registrarte gratuitamente en [https://openrouter.ai](https://openrouter.ai) y generar tu API
Key desde tu perfil.  
Una vez generada, copia y pégala en el valor de `OPENROUTER_API_KEY`.

---

## 3. Construir los contenedores

Ejecuta el siguiente comando para construir los servicios en modo desarrollo:

```bash
make build
```

---

## 4. Levantar los servicios

Una vez construidos los contenedores, levanta los servicios:

```bash
make up
```

Esto iniciará todos los servicios necesarios (backend, frontend, base de datos, etc.) y el proyecto
estará disponible en tu navegador, normalmente en:

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend (API): [http://localhost:8000](http://localhost:8000)

---

