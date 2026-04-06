# Capa de IA y analítica avanzada (producto)

**Ruta global del proyecto:** [`RUTA_IMPLEMENTACION.md`](./RUTA_IMPLEMENTACION.md).

## Qué es en este proyecto

**IA (inteligencia artificial)** y **analítica avanzada** designan funciones que **interpretan patrones**, **resumen series temporales**, **priorizan** o **predicen** usando:

* modelos entrenados (machine learning),
* reglas estadísticas complejas calibradas con datos,
* o modelos de lenguaje (LLM) bajo controles estrictos,

siempre con salida **solo como apoyo** al criterio clínico y al usuario, **nunca** como diagnóstico o prescripción definitivos.

**Documento hermano:** todo lo que sea **“si X entonces Y”** sin aprendizaje está en [`AUTOMATIZACION.md`](./AUTOMATIZACION.md).

---

## Criterio para decir “¿va aquí?”

Si hace falta **historial rico en el tiempo**, **comparar con patrones** no expresables como pocas líneas de `if`, o **salidas que dependen de entrenamiento / estadística / lenguaje natural generativo**, pertenece a esta capa.

---

## Qué puede ir con IA o analítica avanzada (lista de trabajo)

### Tendencias y series temporales

| Funcionalidad | Descripción |
|---------------|-------------|
| Tendencia sostenida al alza o a la baja | Evaluar semanas de lecturas (regresión simple, suavizado, o modelo serie temporal), no solo el último valor. |
| Estacionalidad o rutinas | Detectar “suele medir mal por las mañanas” vs tarde, si hay datos suficientes y consentimiento. |
| Anomalías contextuales | Valor atípico **respecto al propio historial** del paciente, no solo respecto a un umbral global. |

### Riesgo y priorización

| Funcionalidad | Descripción |
|---------------|-------------|
| Clasificación de riesgo multivariada | Combinar edad, comorbilidades declaradas, adherencia, frecuencia de medición y niveles de PA con modelo entrenado o puntuación estadística validada. |
| Priorización para revisión clínica | Ordenar lista de pacientes por “necesita atención pronto” según modelo o score (siempre explicable en versión clínica seria). |
| Estimación de abandono | Predecir probabilidad de dejar de registrar o dejar tratamiento (ética y ley de datos sensibles). |

### Resúmenes y lenguaje natural

| Funcionalidad | Descripción |
|---------------|-------------|
| Resumen del periodo para el paciente | Texto tipo “esta semana subió respecto a la anterior”, generado por plantilla enriquecida o LLM con hechos verificados contra datos. |
| Resumen para profesional | Vista ejecutiva del historial; si usa LLM, debe citar o anclar números reales y llevar disclaimer. |
| Chat educativo | Respuestas generativas sobre hipertensión **solo** con límites, fuentes aprobadas y aviso de no ser consejo médico personalizado. |

### Apoyo a decisiones (no decisión automática)

| Funcionalidad | Descripción |
|---------------|-------------|
| Sugerencia de franja horaria para medir | Basada en regularidad observada (heurística o modelo). |
| Recomendación de contenido educativo | “Siguiente tema” según lagunas en conocimiento (cuestionario + reglas o recomendación colaborativa). |

---

## Qué **no** debe hacer la IA en este producto (límites)

1. **No** emitir diagnóstico definitivo ni cambio de tratamiento sin profesional.
2. **No** sustituir urgencias: crisis hipertensiva sigue siendo protocolo y texto claro, no inferencia opaca.
3. **No** usar datos sin **finalidad informada** y consentimiento acorde (Ley 1581 y políticas institucionales).
4. **No** mezclar en el mismo módulo la **alerta por umbral fijo** y el **score predictivo** sin que el usuario o el clínico distingan el origen (trazabilidad).

---

## Requisitos técnicos y de gobernanza

| Área | Requisito |
|------|-----------|
| Datos | Esquema estable, calidad, minimización; preferir agregados cuando baste. |
| Modelo | Versionado, evaluación offline, sesgo y equidad si aplica a subpoblaciones. |
| Explicabilidad | Al menos: qué entradas influyeron (SHAP, coeficientes, o reglas equivalentes). |
| Despliegue | Backend separado de la app móvil; la app puede ser cliente ligero. |
| Conectividad | Muchas funciones IA **requieren red**; definir degradación (solo automatización local si no hay servidor). |

---

## Estado actual en `mobile/`

* **No hay** modelo de ML ni LLM integrado en el cliente.
* El campo de consentimiento **“uso de datos para análisis asistido (IA)”** en el perfil prepara el **marco ético/legal** futuro.
* La clasificación de una **sola** lectura por tablas fijas es **automatización**, no IA.

---

## Orden sugerido en el roadmap (alineado con `AGENTS.md`)

1. Consolidar **automatización** y datos estructurados en backend.
2. **Analítica descriptiva** (tendencias simples verificables sin ML).
3. **Modelos ligeros** (clasificación / riesgo) con validación clínica.
4. **LLM** solo donde aporte valor claro y con controles de alucinación y cumplimiento.

---

## Pregunta de comprobación

¿La salida depende de **aprender de datos**, de **muchas lecturas en el tiempo** con criterio no reducible a una tabla fija, o de **texto generado** no totalmente prefijado?  
→ **Sí** = capa IA / analítica avanzada (este documento).  
→ **No** = `AUTOMATIZACION.md`.
