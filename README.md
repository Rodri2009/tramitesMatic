# Automatizaciones de Tramites

Proyecto de automatización con Puppeteer para gestionar trámites en general
por ejemplo:
1) pedido de reintegro de plan salud


## Uso

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Configura `.env` con las credenciales.
3. Ejecuta la acción deseada:
   ```bash
   npm start -- -h
   npm start -- -ps -l
   npm start -- -a -l
   npm start -- -a
   ```

## Opciones

- `-h`, `--help`: muestra la ayuda.
- `-ps`, `--plansalud`: ejecuta RRHH y abre `https://rrhh.agpsau.gob.ar/planSalud`.
- `-a`, `--asistencias`: ejecuta RRHH y abre `https://rrhh.agpsau.gob.ar/asistencias`.
- `-ac`, `--accord`: ejecuta Accord en `https://gestion.accordsalud.com.ar`.
- `-l`, `--list`: muestra el listado completo (usa con `-ps` o `-a`).
- `--visible`: abre el navegador en modo visible.

## Comportamiento por defecto

Si ejecutas `npm start` sin parámetros, el script:
- inicia sesión en `https://rrhh.agpsau.gob.ar/login`
- verifica que el usuario logged in sea el correcto buscando "RV"
- navega a la página principal `https://rrhh.agpsau.gob.ar/`

## Variables de entorno

- `rrhh_url_login`
- `rrhh_username`
- `rrhh_password`
- `rrhh_plan_url` (opcional)
- `accord_url_login`
- `accord_dni`
- `accord_password`
