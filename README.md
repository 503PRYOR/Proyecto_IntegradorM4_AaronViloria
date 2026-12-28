# Mis tareas

Aplicación SPA para gestionar tareas de forma privada por usuario. El frontend usa React, TypeScript, Firebase Authentication y Cloud Firestore; el resumen de tareas se envía mediante una función serverless de Vercel y AWS SES.

## Requisitos

- Node.js 20.19+ y npm
- Proyecto Firebase con Email/Password Authentication y Cloud Firestore habilitados
- Cuenta AWS con SES configurado y un remitente verificado
- Cuenta Vercel para el deploy

## Ejecutar localmente

1. Instala dependencias: `npm install`.
2. Copia `.env.example` a `.env.local` y completa la configuración de Firebase.
3. Inicia el frontend: `npm run dev`.
4. Ejecuta las pruebas: `npm test`.
5. Valida tipos y build: `npm run build`.

La función `/api/send-summary` necesita variables de servidor y debe probarse con Vercel CLI (`vercel dev`) una vez configuradas sus variables. No agregues `.env.local` ni credenciales al repositorio.

## Variables de entorno

En `.env.local`, configura las seis variables `VITE_FIREBASE_*` con la configuración de la aplicación web de Firebase. Esos valores identifican el proyecto cliente; las reglas de Firestore son las que protegen los datos.

En Vercel, configura por separado:

| Variable | Uso | Exposición |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Configuración del cliente Firebase | Frontend |
| `VITE_FIREBASE_AUTH_DOMAIN` | Configuración del cliente Firebase | Frontend |
| `VITE_FIREBASE_PROJECT_ID` | Configuración del cliente Firebase | Frontend |
| `VITE_FIREBASE_STORAGE_BUCKET` | Configuración del cliente Firebase | Frontend |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Configuración del cliente Firebase | Frontend |
| `VITE_FIREBASE_APP_ID` | Configuración del cliente Firebase | Frontend |
| `AWS_REGION` | Región AWS SES | Solo servidor |
| `AWS_ACCESS_KEY_ID` | Usuario IAM restringido a SES | Solo servidor |
| `AWS_SECRET_ACCESS_KEY` | Secreto del usuario IAM | Solo servidor |
| `SES_FROM_EMAIL` | Remitente verificado en SES | Solo servidor |
| `FIREBASE_SERVICE_ACCOUNT` | JSON de cuenta de servicio para verificar ID tokens | Solo servidor |

No uses prefijo `VITE_` para secretos. En AWS, crea credenciales IAM con permisos mínimos para enviar desde SES; no uses credenciales root. En SES sandbox solo puedes enviar a destinatarios verificados.

## Firebase y seguridad

Despliega las reglas y el índice compuesto con Firebase CLI antes de usar la aplicación:

```bash
firebase deploy --only firestore
```

[`firestore.rules`](./firestore.rules) requiere sesión, restringe cada lectura/escritura al `userId` autenticado, valida el esquema y protege `userId`/`createdAt` ante cambios. [`firestore.indexes.json`](./firestore.indexes.json) define el índice de `userId` + `createdAt` que usa la consulta ordenada de tareas. La creación del índice puede tardar unos minutos.

Verificación manual recomendada para evidenciar el aislamiento:

1. Registra dos usuarios independientes (A y B).
2. Crea una tarea con A y comprueba que aparece en Firestore con `userId` de A.
3. Inicia sesión como B y comprueba que la tarea de A no aparece.
4. Intenta leer o actualizar el documento de A con el contexto de B usando Rules Playground; la operación debe ser denegada.
5. Revisa que la aplicación no pueda leer tareas al cerrar sesión.

La función valida el payload, verifica el ID token con Firebase Admin y envía el resumen al correo asociado a la sesión. Las credenciales de Firebase Admin y AWS existen solo en el entorno serverless. En autenticación, el usuario puede solicitar un enlace de recuperación de contraseña; la respuesta no revela si el correo está registrado.

## Estructura

```text
api/                 Funciones serverless de Vercel
src/components/      Formularios, lista de tareas y controles reutilizables
src/config/          Inicialización y acceso a Firebase
src/context/         Estado global de autenticación
src/hooks/           Suscripción y acciones de tareas
src/pages/           Vistas de autenticación y panel privado
src/services/        Adaptadores de Firebase y traducción de errores
src/types/           Tipos del dominio
firestore.rules      Autorización y validación de datos
```

Cada tarea guarda `title`, `description`, `completed`, `userId`, `createdAt` y `updatedAt`. La descripción es opcional para el usuario y se persiste como texto vacío cuando no se completa. La UI no contiene las consultas de Firestore: `taskService` las implementa y `useTasks` gestiona suscripción, carga y errores. `AuthProvider` escucha `onAuthStateChanged`, y `ProtectedRoute` espera a que Firebase resuelva la sesión antes de redirigir.

## Pruebas y calidad

- `npm test`: pruebas de componentes (validación de tarea vacía y error de la función de email).
- `npm run lint`: análisis estático.
- `npm run build`: verificación TypeScript y build de producción.

## Deploy en Vercel

1. Importa el repositorio en Vercel.
2. Añade las variables de entorno de frontend y servidor en Project Settings → Environment Variables.
3. Despliega las reglas de Firestore y confirma que Email/Password está habilitado.
4. Despliega el proyecto y prueba registro, login, CRUD, aislamiento de usuarios y email.
5. Revisa los logs de funciones de Vercel y la consola del navegador.

El archivo `vercel.json` conserva las rutas de React Router al abrir `/login` o `/register` directamente. El correo solo funcionará en producción o con Vercel CLI y credenciales AWS/Firebase válidas.

## Uso de IA

Consulta [`AI_USAGE.md`](./AI_USAGE.md) para el registro de apoyo de IA, decisiones revisables y espacios para documentar las pruebas reales realizadas por el equipo.

## Estado de entrega

El código y la documentación inicial están preparados. El deploy, la configuración real de Firebase/AWS/Vercel y la evidencia de pruebas con dos cuentas dependen de credenciales y servicios del equipo; no se consideran verificados hasta ejecutarlos.
