# Ruta de implementación (cómo encaja todo)

Este documento **une en un solo camino** el PDF de investigación, el código en `mobile/`, la automatización y la IA. Los detalles de “qué es automatizable” y “qué es IA” siguen en [`AUTOMATIZACION.md`](./AUTOMATIZACION.md) y [`IA_EN_PRODUCTO.md`](./IA_EN_PRODUCTO.md). Las reglas generales del asistente, en [`AGENTS.md`](./AGENTS.md).

---

## ¿Ya está definido lo demás?

| Pregunta | ¿Dónde está? | Estado |
|----------|----------------|--------|
| ¿Qué es automatización vs IA? | `AGENTS.md` (resumen) + `AUTOMATIZACION.md` + `IA_EN_PRODUCTO.md` | **Sí, explícito** |
| ¿Orden sugerido de desarrollo? | `AGENTS.md` → “Prioridad de desarrollo” (10 pasos) | **Sí** |
| ¿Orden IA / analítica? | `IA_EN_PRODUCTO.md` → “Orden sugerido en el roadmap” | **Sí** |
| ¿Una sola ruta visual de principio a fin? | **Este archivo** | **Queda aquí** |
| ¿Varios “agentes” de software distintos? | No hay bots separados en el repo; hay **focos de trabajo** para el mismo asistente (tabla abajo) | **Aclarado abajo** |

---

## Ruta por fases (de extremo a extremo)

Cada fase indica **qué documento guía**, **qué capa del producto** toca y **qué no mezclar**.

```
[Fuentes]     [MVP cliente]        [Backend + reglas]     [Analítica]     [IA servicio]
   PDF    →    mobile sólido    →    API + motor reglas  →  métricas/ETL  →  modelos / LLM
AGENTS.md       AUTOMATIZACION.md      AUTOMATIZACION.md    IA_EN_* (desc)   IA_EN_PRODUCTO.md
```

| Fase | Nombre | Objetivo | Lee / respeta | Capa |
|------|--------|----------|----------------|------|
| **0** | Alineación | Congelar alcance con el PDF y `AGENTS.md` | `Aplicación móvil.pdf`, `AGENTS.md` | Documentación |
| **1** | Núcleo clínico mínimo | Registro PA, historial, perfil, consentimientos, educación básica | `AGENTS.md` § módulos 1–3, 5 | Frontend + persistencia local |
| **2** | Automatización en cliente | Umbrales, alertas, recordatorios (reglas), reportes simples | `AUTOMATIZACION.md` | **Solo reglas fijas** en app |
| **3** | Cuentas y sync | Auth real, API, cola offline → servidor | `AGENTS.md` § arquitectura | Backend + cliente |
| **4** | Motor de reglas servidor | Mismas ideas de F2 pero centralizadas, auditables, configurables | `AUTOMATIZACION.md` | **Automatización backend** |
| **5** | Analítica descriptiva | Dashboards, tendencias simples **sin ML** (promedios, gráficos, comparación semanas) | `IA_EN_PRODUCTO.md` (tramo “descriptivo”) | Datos / BI |
| **6** | IA / modelos | Tendencias multivariadas, scores, resúmenes asistidos, LLM con gobernanza | `IA_EN_PRODUCTO.md` | **Servicio IA separado** |

**Regla de oro entre fases:** no implementar F6 antes de tener **datos fiables y consentimiento** (F3) y **separación clara** entre alertas por umbral (F2/F4) y salidas de modelo (F6).

---

## “Agentes”: qué hace cada uno (en la práctica)

En Cursor no hay tres programas distintos; hay **un asistente** al que conviene dar **un mandato por tarea**. Use esta tabla para decirle explícitamente en qué foco trabaja:

| Foco | Nombre | Qué debe hacer el asistente | Documentos de verdad | Prohibido en este foco |
|------|--------|-----------------------------|----------------------|-------------------------|
| **P** | Producto / UX / datos | Pantallas, flujos, modelo de datos en app, accesibilidad | `AGENTS.md`, PDF | Introducir modelos ML o LLM “de paso” |
| **A** | Automatización | `if`/umbrales/cron/notificaciones/plantillas; alertas auditables | `AUTOMATIZACION.md` | Vender heurísticas opacas como “IA” |
| **I** | IA en producto | Endpoints, features de análisis, entrenamiento, explicabilidad, disclaimers | `IA_EN_PRODUCTO.md` | Mezclar código predictivo con el mismo módulo que alertas por tabla sin etiquetar |

**Ejemplo de instrucción clara:** “Trabaja en **foco A**: solo automatización según `AUTOMATIZACION.md`; no añadas llamadas a API de modelos.”

---

## Cómo comprobar que “ya está así” en el repo

1. **Automatización e IA desglosadas** → `AUTOMATIZACION.md` + `IA_EN_PRODUCTO.md`. **Sí.**
2. **Prioridad de tareas de software** → `AGENTS.md` lista 1–10. **Sí.**
3. **Ruta única que enlace fases + focos** → **Este archivo (`RUTA_IMPLEMENTACION.md`).**
4. **Agentes como personas separadas en código** → **No aplica**; los “agentes” son **focos de trabajo** para el asistente, definidos en la tabla anterior.

---

## Enlace rápido

* Ruta (este archivo): **`RUTA_IMPLEMENTACION.md`**
* Reglas del asistente: **`AGENTS.md`**
* Solo reglas fijas: **`AUTOMATIZACION.md`**
* Solo IA / analítica avanzada: **`IA_EN_PRODUCTO.md`**
