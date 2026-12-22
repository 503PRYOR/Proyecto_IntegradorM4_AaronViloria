# Uso de IA y decisiones técnicas

## Registro de apoyo

Se usó un asistente de IA para convertir la rúbrica en una estructura inicial de aplicación y generar una primera implementación de formularios, autenticación, CRUD, reglas de Firestore, función serverless, pruebas y documentación.

Prompt de referencia registrado durante el desarrollo:

> Crear desde cero el proyecto siguiendo la guía técnica y la rúbrica. La entrega requiere una SPA React + TypeScript para tareas, autenticación y persistencia por usuario en Firestore, una función serverless de Vercel para email con AWS SES, pruebas y documentación. Se confirmó que el chat Gemini no pertenece al alcance.

## Decisiones que debe revisar el equipo

- Se eligió Vite + React + TypeScript para la SPA y Vercel Functions para el endpoint del email.
- Se separaron UI, servicios, hooks, contexto y tipos para que las vistas no accedan directamente a Firestore.
- Se asocia cada tarea al `userId` y las reglas de Firestore autorizan únicamente al propietario.
- Las credenciales AWS y Firebase Admin se reservan al servidor; el endpoint verifica un Firebase ID token y envía al correo de la sesión.
- Se excluyó el chat de Gemini tras confirmar que la rúbrica del proyecto es solo el gestor de tareas.

## Validación humana pendiente

Completar con información verdadera antes de entregar:

- Cambios realizados manualmente tras revisar la salida de IA: _pendiente_
- Pruebas reales ejecutadas contra Firebase/AWS: _pendiente_
- Decisiones corregidas o rechazadas y por qué: _pendiente_
- Integrantes que revisaron el código y fecha: _pendiente_
