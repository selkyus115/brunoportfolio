# 🔧 Solución: Workflow de n8n que solo se ejecuta una vez

## 🎯 Problema Identificado
Tu workflow de n8n con AI Agent, Google Gemini y herramientas de citas solo se ejecuta una vez y luego no responde a nuevas solicitudes del webhook.

## 🚨 Causas Más Comunes

### 1. **Configuración Incorrecta del Webhook**
- El webhook no está configurado para responder inmediatamente
- Falta el nodo "Respond to Webhook"
- El workflow no está activado correctamente

### 2. **Problemas con Simple Memory**
- La memoria no se está limpiando correctamente
- Configuración incorrecta de TTL (Time To Live)
- Claves de sesión duplicadas o bloqueadas

### 3. **Error en el AI Agent**
- El agente se queda "colgado" esperando una respuesta
- Configuración incorrecta de las herramientas
- Timeout en las llamadas a la API de Gemini

## ✅ Solución Paso a Paso

### Paso 1: Verificar Configuración del Webhook

1. **Abrir el nodo Webhook en n8n**
2. **Configurar estos parámetros:**
   ```
   HTTP Method: POST
   Path: chat-assistant (o tu path preferido)
   Response Mode: "Respond Immediately" 
   Response Data: "All Entries"
   ```
3. **Activar el workflow** (toggle en ON)
4. **Copiar la URL de producción**

### Paso 2: Configurar Simple Memory Correctamente

1. **Nodo Simple Memory (Get):**
   ```json
   {
     "mode": "get",
     "sessionKey": "={{ $json.user_id || 'default' }}",
     "maxTokenLimit": 2000
   }
   ```

2. **Nodo Simple Memory (Set):**
   ```json
   {
     "mode": "set", 
     "sessionKey": "={{ $json.user_id || 'default' }}",
     "maxTokenLimit": 2000,
     "ttl": 3600
   }
   ```

### Paso 3: Configurar AI Agent

1. **En el nodo AI Agent:**
   ```json
   {
     "promptType": "auto",
     "systemMessage": "Eres un asistente virtual especializado en gestión de citas. Puedes agendar, consultar y cancelar citas. Siempre responde de forma completa y útil.",
     "options": {
       "maxIterations": 5,
       "returnIntermediateSteps": false
     }
   }
   ```

### Paso 4: Verificar Google Gemini Chat Model

1. **Configuración recomendada:**
   ```json
   {
     "model": "gemini-pro",
     "temperature": 0.7,
     "maxTokens": 1000,
     "timeout": 30000
   }
   ```

### Paso 5: Agregar Nodo de Respuesta

1. **Agregar nodo "Respond to Webhook" al final del flujo**
2. **Configurar:**
   ```json
   {
     "respondWith": "json",
     "responseBody": "={{ { \"response\": $json.output, \"status\": \"success\", \"timestamp\": new Date().toISOString() } }}"
   }
   ```

### Paso 6: Configurar Manejo de Errores

1. **Agregar nodo "On Error" conectado a todos los nodos principales**
2. **Configurar respuesta de error:**
   ```json
   {
     "respondWith": "json",
     "responseBody": "={{ { \"error\": \"Error interno del servidor\", \"status\": \"error\", \"timestamp\": new Date().toISOString() } }}"
   }
   ```

## 🧪 Probar la Solución

### Opción 1: Usar el Script de Prueba
1. **Editar `test-webhook.js`** y reemplazar `TU_WEBHOOK_URL_AQUI` con tu URL real
2. **Ejecutar:** `node test-webhook.js`
3. **Verificar** que todas las pruebas sean exitosas

### Opción 2: Prueba Manual con curl
```bash
# Prueba 1
curl -X POST "TU_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hola", "user_id": "test1"}'

# Esperar 2 segundos

# Prueba 2  
curl -X POST "TU_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{"message": "¿Qué citas tengo?", "user_id": "test1"}'
```

## 🔍 Diagnóstico de Problemas

### Si el webhook no responde nunca:
- ✅ Verificar que el workflow esté ACTIVADO
- ✅ Comprobar la URL del webhook
- ✅ Revisar logs de n8n para errores

### Si funciona solo la primera vez:
- ✅ Revisar configuración de Simple Memory
- ✅ Verificar que no haya loops infinitos
- ✅ Comprobar timeouts en Gemini API
- ✅ Asegurarse de que el nodo de respuesta esté conectado

### Si hay respuestas lentas:
- ✅ Reducir maxTokens en Gemini
- ✅ Optimizar prompt del sistema
- ✅ Configurar timeout apropiado

## 🎯 Configuración Óptima Final

```json
{
  "workflow": {
    "active": true,
    "settings": {
      "executionOrder": "v1",
      "saveManualExecutions": true,
      "callerPolicy": "workflowsFromSameOwner"
    }
  },
  "webhook": {
    "responseMode": "responseNode",
    "timeout": 30000
  },
  "memory": {
    "ttl": 3600,
    "maxTokenLimit": 2000
  },
  "gemini": {
    "temperature": 0.7,
    "maxTokens": 1000,
    "timeout": 30000
  }
}
```

## 📞 Siguientes Pasos

1. **Aplicar las configuraciones** mencionadas arriba
2. **Activar el workflow** si no está activo
3. **Probar con el script** o manualmente
4. **Monitorear los logs** de n8n para detectar errores
5. **Ajustar configuraciones** según el comportamiento observado

## 🆘 Si Persiste el Problema

Si después de aplicar estas soluciones el problema persiste:

1. **Revisar logs detallados** en n8n
2. **Verificar cuotas de API** de Google Gemini
3. **Simplificar el workflow** temporalmente para aislar el problema
4. **Considerar usar polling** en lugar de webhook si es necesario

¡Con estas configuraciones tu webhook debería funcionar correctamente para múltiples ejecuciones! 🚀