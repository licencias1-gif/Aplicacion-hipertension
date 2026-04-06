# Capa de automatización (reglas fijas)

**Ruta global del proyecto:** [`RUTA_IMPLEMENTACION.md`](./RUTA_IMPLEMENTACION.md).

## Qué es en este proyecto

La **automatización** es toda la lógica **determinística**: mismas entradas → mismas salidas, sin aprendizaje a partir de datos históricos. Se implementa con **condiciones explícitas**, **horarios**, **umbrales acordados** y **plantillas de texto** definidas por el equipo (y, cuando aplique, validadas con criterio clínico).

**No es IA:** no infiere patrones complejos ni “aprende” del comportamiento; solo ejecuta reglas que alguien programó o configuró.

**Documento hermano:** lo que **sí** corresponde a IA o analítica avanzada está en [`IA_EN_PRODUCTO.md`](./IA_EN_PRODUCTO.md).

---

## Criterio para decidir “¿va aquí?”

Si la funcionalidad puede describirse como **“si pasa X, entonces Y”** sin necesidad de entrenar un modelo ni resumir series largas con criterio subjetivo, pertenece a **automatización**.

---

## Qué puede automatizarse (lista de trabajo)

### Recordatorios y calendario

| Funcionalidad | Descripción |
|---------------|-------------|
| Recordatorio de medición | Notificación local o push a hora fija o intervalos configurados por el usuario. |
| Recordatorio de medicación | Misma idea, ligado a horarios declarados en perfil o configuración. |
| Recordatorio de meta semanal | Si la meta de registros no se cumple en el periodo, aviso automático. |
| Escalado simple | Tras N recordatorios ignorados, cambiar texto o frecuencia según reglas fijas (no “inteligencia”). |

### Alertas clínicas por umbrales (orientativas)

| Funcionalidad | Descripción |
|---------------|-------------|
| Clasificación instantánea de una lectura | Sistólica/diastólica comparadas con **tablas fijas** en código o configuración (ej. normal, elevada, tipo 1, tipo 2, crisis). |
| Alerta al paciente | Mostrar mensaje o modal cuando la lectura cae en una categoría definida. |
| Alerta al tutor / acompañante | Mismo disparador: valor en rango predefinido → notificación o tarjeta en app. |
| Sincronización de etiquetas | Recalcular `riskLevel` / `riskLabel` al cargar datos para que el texto siempre coincida con la tabla vigente. |

### Seguimiento y cumplimiento

| Funcionalidad | Descripción |
|---------------|-------------|
| Ausencia de registro | “Han pasado X días sin medición” según umbral configurable. |
| Historial incompleto | Marcar periodos sin datos según reglas (ej. fines de semana opcionales). |
| Objetivos numéricos | Contar lecturas en 7 días y comparar con meta fija. |

### Datos, validación y flujo

| Funcionalidad | Descripción |
|---------------|-------------|
| Validación de formularios | Rangos numéricos, campos obligatorios, formatos de fecha/hora. |
| Persistencia local | Guardar y leer mediciones, perfil, consentimientos en el dispositivo. |
| Cola de sincronización | Cuando exista backend: enviar lecturas pendientes cuando hay red (lógica de reintentos fija). |
| Roles y permisos | Paciente ve X, tutor ve Y según reglas de negocio explícitas. |

### Contenido y comunicación (sin modelo de lenguaje)

| Funcionalidad | Descripción |
|---------------|-------------|
| Plantillas de mensajes | Variantes de texto preescritas elegidas con regla simple (hash, rotación, o por categoría de riesgo). |
| Educación estática | Módulos, páginas y preguntas con contenido fijo o ramificado por “si eligió A, mostrar B”. |
| Gamificación simple | Puntos por acción contada, insignias por umbrales fijos (N lecturas, N días seguidos). |
| Exportación / reportes | Generar texto, CSV o PDF a partir de datos existentes y plantillas. |

### Seguridad y cumplimiento operativo

| Funcionalidad | Descripción |
|---------------|-------------|
| Registro de consentimiento | Guardar fecha y versión del texto aceptado. |
| Auditoría básica | Log de eventos tipo “alerta disparada”, “medición guardada” (sin análisis predictivo). |

---

## Qué **no** debe mezclarse aquí (sin separación técnica)

* Lógica que **combina muchas variables en el tiempo** para “sacar una conclusión” que no esté escrita como regla explícita → eso va hacia **IA / analítica** (ver `IA_EN_PRODUCTO.md`).
* **Generación libre** de texto médico o consejos que no provengan de plantillas revisadas → riesgo legal y de calidad; no es automatización pura.

---

## Estado actual en `mobile/` (referencia)

* Clasificación de PA por umbrales y mensajes de alerta con variantes fijas → **automatización**.
* Perfil, sesión demo, alertas paciente–tutor locales → **automatización**.
* Consentimiento IA en perfil → **solo captura de intención**; el uso real de IA sería otra capa.

---

## Reglas para quien implemente

1. Toda regla debe ser **legible en código o en configuración** (no “magia”).
2. Umbrales clínicos deben ser **trazables** a una guía o decisión documentada del equipo.
3. Priorizar **offline** donde el producto lo exija: la automatización local no depende de servidor.
4. Las alertas críticas deben ser **claras, repetibles y auditables**.

---

## Pregunta de comprobación

¿Esta función puede probarse diciendo *“con estos datos de entrada siempre obtengo exactamente esta salida”* sin entrenar ni afinar un modelo?  
→ **Sí** = automatización.  
→ **No** = revisar `IA_EN_PRODUCTO.md`.
