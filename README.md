# Aplicación hipertensión

Aplicación móvil (Expo / React Native) para apoyo al telemonitoreo de presión arterial en contextos con conectividad limitada. Incluye documentación de alcance para el equipo y el PDF académico fuente en la raíz del repositorio.

## Requisitos

- Node.js 20 o superior
- Cuenta npm (para dependencias)

## Puesta en marcha

1. Instalar dependencias **dentro de `mobile/`**:

```bash
cd mobile
npm install
```

2. Arrancar (desde `mobile/` o desde la raíz):

```bash
npm run dev
```

Si está en la raíz del repo, use `npm run dev` allí: los scripts delegan en `mobile/`.

La app web de desarrollo suele usar `http://localhost:8090` (detalle en `mobile/SETUP.txt`).

## Estructura

| Ruta | Contenido |
|------|-----------|
| `mobile/` | Código fuente de la app |
| `Aplicación móvil.pdf` | Documento académico de referencia |
| `AGENTS.md` | Reglas para asistentes de desarrollo |
| `AUTOMATIZACION.md` / `IA_EN_PRODUCTO.md` | Alcance automatización vs IA |
| `RUTA_IMPLEMENTACION.md` | Fases de implementación |

## Cuentas demo

Ver `mobile/cuentas_demo_acceso.txt` o `mobile/SETUP.txt`.

## Licencia y uso

Proyecto académico / investigación. El software no sustituye valoración médica profesional.
