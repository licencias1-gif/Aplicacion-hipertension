# AGENTS.md

## Estructura del repositorio (qué es cada cosa)

| Qué | Rol |
|-----|-----|
| **`mobile/`** | Código de la app (Expo, React Native, TypeScript). **Aquí vive el desarrollo ejecutable.** |
| **`Aplicación móvil.pdf`** | Documento académico fuente del trabajo; **no debe eliminarse del repositorio.** |
| **`RUTA_IMPLEMENTACION.md`** | **Ruta única** por fases (PDF → MVP → backend → automatización → analítica → IA) y **focos** P/A/I para el asistente. |
| **`AUTOMATIZACION.md`** | Qué puede hacerse con **reglas fijas** (recordatorios, umbrales, validación, plantillas). |
| **`IA_EN_PRODUCTO.md`** | Qué puede ir con **IA / analítica avanzada** (tendencias, modelos, resúmenes, priorización). |
| **`package.json` (raíz)** | Scripts que delegan en `mobile/` (`npm run dev`, `lint`, etc.). |
| **Este archivo** | Reglas para asistentes y agentes de IA al codificar o diseñar; complementa el marco legal dentro de la app. |

**Diferencia clave:** el PDF define *investigación y alcance*; `mobile/` es *implementación*. Las instrucciones siguientes orientan el código hacia ese alcance.

---

## Propósito del proyecto

Este proyecto desarrolla una aplicación móvil para el apoyo al telemonitoreo de pacientes con hipertensión arterial, enfocada en contextos con conectividad limitada y necesidades de seguimiento remoto. La aplicación debe priorizar el registro de mediciones, el seguimiento continuo, la educación al paciente, la accesibilidad y el apoyo a la toma de decisiones clínicas sin reemplazar el criterio profesional.

## Objetivo principal

Construir una app móvil funcional, clara y escalable que permita:

* Registrar mediciones de presión arterial y variables relacionadas.
* Dar seguimiento al estado del paciente en el tiempo.
* Generar recordatorios, alertas y reportes.
* Incluir módulos educativos y de autogestión.
* Preparar la base técnica para integrar analítica e IA en el backend.

## Alcance funcional

El agente debe orientar el desarrollo del sistema alrededor de estos módulos:

### 1. Autenticación y perfiles

* Registro e inicio de sesión.
* Perfil de paciente editable.
* Consentimiento de tratamiento de datos.
* Configuración de notificaciones y preferencias.

### 2. Registro clínico básico

* Registro de presión sistólica.
* Registro de presión diastólica.
* Fecha y hora de medición.
* Frecuencia cardiaca, si aplica.
* Síntomas asociados.
* Observaciones del paciente.

### 3. Seguimiento

* Historial de mediciones.
* Visualización por día, semana y mes.
* Resumen de tendencias.
* Identificación de valores fuera de rango según reglas configurables.

### 4. Automatización

* Recordatorios para medición.
* Recordatorios de medicación.
* Alertas por ausencia de registros.
* Alertas por valores fuera de umbrales definidos.
* Generación de reportes resumidos.

### 5. Educación y autogestión

* Contenido educativo sobre hipertensión.
* Recomendaciones generales de autocuidado.
* Componentes de gamificación si se requieren.

### 6. Analítica e IA

* Preparar estructura de datos para análisis de tendencias.
* Permitir clasificación de riesgo basada en reglas o modelos.
* Facilitar la futura integración de modelos predictivos.
* Mantener toda salida de IA como apoyo y no como diagnóstico.

## Diferenciación entre automatización e IA

El agente debe separar claramente ambas capas. **Detalle ampliado y listas de trabajo:** [`AUTOMATIZACION.md`](./AUTOMATIZACION.md) y [`IA_EN_PRODUCTO.md`](./IA_EN_PRODUCTO.md).

### Automatización

Corresponde a lógica determinística basada en reglas fijas.
Ejemplos:

* Si no hay registro en cierto horario, enviar recordatorio.
* Si la presión supera un umbral, mostrar alerta.
* Si el usuario no toma una medición, marcar seguimiento incompleto.

### IA

Corresponde a análisis de patrones, tendencias y apoyo inteligente.
Ejemplos:

* Detectar tendencia sostenida al alza.
* Clasificar riesgo a partir del historial.
* Resumir comportamiento del paciente.
* Priorizar casos para revisión clínica.

## Reglas del agente

El agente debe seguir estas reglas al generar código, arquitectura o contenido:

1. No sobrecomplicar el MVP.
2. Priorizar primero funciones de registro, seguimiento y alertas.
3. No tratar la IA como requisito inicial obligatorio para todo.
4. No reemplazar conceptos médicos con inferencias no validadas.
5. Mantener el tratamiento de datos bajo principio de mínima necesidad.
6. Cualquier funcionalidad clínica debe ser trazable y explicable.
7. Las alertas críticas deben ser claras, auditables y configurables.
8. La app debe funcionar bien para usuarios con baja alfabetización digital.
9. La arquitectura debe ser modular para separar frontend, backend, automatización e IA.
10. Todo desarrollo debe contemplar escalabilidad, seguridad y mantenibilidad.

## Principios de producto

* Simplicidad sobre complejidad.
* Accesibilidad sobre sofisticación visual innecesaria.
* Seguimiento útil sobre exceso de datos.
* Seguridad y privacidad desde el diseño.
* Experiencia clara para paciente y posible profesional de salud.

## Datos prioritarios

El agente debe priorizar estos datos en el sistema:

* Edad.
* Sexo.
* Peso.
* Estatura.
* Diagnóstico de hipertensión.
* Medicación relacionada.
* Horarios de medición.
* Historial de presión arterial.
* Síntomas relacionados.
* Adherencia al seguimiento.
* Consentimientos.

## Datos que no deben pedirse sin justificación

* Información sensible no necesaria.
* Historia clínica extensa.
* Datos familiares que no aporten al seguimiento.
* Variables clínicas no usadas por el sistema.

## Arquitectura sugerida

El agente debe proponer una arquitectura por capas:

### Frontend móvil

* Interfaz de paciente.
* Formularios simples.
* Visualización de historial.
* Notificaciones y recordatorios.

### Backend

* API de autenticación.
* API de pacientes.
* API de mediciones.
* API de alertas.
* API de reportes.

### Capa de automatización

* Motor de reglas.
* Programación de recordatorios.
* Detección de incumplimiento.
* Alertas configurables.

### Capa de IA

* Preprocesamiento de datos.
* Modelos de clasificación o predicción.
* Evaluación de tendencias.
* Resúmenes inteligentes.

### Base de datos

* Usuarios.
* Perfiles.
* Mediciones.
* Medicación.
* Síntomas.
* Alertas.
* Consentimientos.
* Logs de actividad.

## Prioridad de desarrollo

El agente debe sugerir este orden de trabajo:

1. Definición de requerimientos.
2. Modelo de datos.
3. Autenticación y perfiles.
4. Registro de mediciones.
5. Historial y visualización.
6. Recordatorios y alertas automáticas.
7. Reportes.
8. Módulos educativos.
9. Analítica.
10. Integración de IA.

## Stack sugerido

El agente puede sugerir tecnologías modernas, pero debe justificar cada elección. Ejemplo:

* Frontend móvil: Flutter o React Native.
* Backend: FastAPI, NestJS o Django.
* Base de datos: PostgreSQL.
* Notificaciones: Firebase Cloud Messaging.
* IA: Python con scikit-learn o modelos ligeros según el caso.
* Infraestructura: Docker y despliegue en nube.

## Lineamientos para generación de código

Cuando el agente genere código debe:

* Usar nombres claros.
* Separar lógica de negocio y presentación.
* Documentar endpoints y módulos.
* Validar entradas.
* Manejar errores.
* Evitar lógica clínica oculta.
* Dejar preparado el sistema para pruebas.

## Lineamientos para IA clínica

Cualquier función de IA debe cumplir:

* Explicabilidad básica.
* Trazabilidad de entradas y salidas.
* Validación con datos reales antes de producción.
* Uso solo como apoyo.
* No emitir diagnósticos definitivos.
* Mostrar advertencias cuando aplique.

## Restricciones importantes

* No asumir conectividad permanente.
* No exigir demasiados pasos para registrar una medición.
* No recolectar datos que no tengan uso funcional claro.
* No mezclar la lógica de alertas automáticas con la lógica predictiva sin separación técnica.

## Resultado esperado del agente

El agente debe ayudar a producir:

* Requerimientos funcionales y no funcionales.
* Estructura del backend.
* Modelo de base de datos.
* Pantallas de la app.
* Arquitectura técnica.
* Flujos de usuario.
* Roadmap del MVP.
* Estrategia de automatización.
* Estrategia de IA.

## Instrucción final

Cada propuesta del agente debe responder a esta pregunta: ¿esto mejora el telemonitoreo, el seguimiento y la autogestión de pacientes con hipertensión de forma simple, útil y segura?
