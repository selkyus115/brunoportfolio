# Configuración del Webhook para Ejecución Continua en n8n

## Problema Identificado
Tu workflow de n8n solo se ejecuta una vez, probablemente debido a configuración incorrecta del webhook o problemas de memoria.

## Soluciones

### 1. Verificar Configuración del Webhook

**En el nodo Webhook:**
- Asegúrate de que esté configurado como "Production URL" 
- El webhook debe estar ACTIVO (activado)
- Configuración recomendada:
  - HTTP Method: POST (o el método que necesites)
  - Path: /webhook/tu-path-unico
  - Response Mode: "Respond Immediately" o "Respond When Last Node Finishes"

### 2. Configuración del Nodo Simple Memory

**Problema común:** El nodo de memoria puede estar causando bloqueos.

**Solución:**
- En el nodo "Simple Memory", verifica:
  - Mode: "Get" o "Set" según corresponda
  - Key: Usa claves únicas para cada ejecución
  - TTL (Time To Live): Configura un tiempo de vida apropiado

### 3. Configuración del AI Agent

**En el nodo "AI Agent":**
- Asegúrate de que el Chat Model esté correctamente configurado
- Verifica que las herramientas (Tools) estén activas
- El Memory debe permitir múltiples interacciones

## Configuración Paso a Paso

### Paso 1: Webhook
```json
{
  "httpMethod": "POST",
  "path": "/webhook/chat-assistant",
  "responseMode": "responseNode",
  "options": {}
}
```

### Paso 2: Simple Memory
```json
{
  "mode": "get",
  "key": "user_{{ $json.user_id || 'default' }}",
  "ttl": 3600
}
```

### Paso 3: Google Gemini Chat Model
- API Key: Configurada correctamente
- Model: gemini-pro o gemini-pro-vision
- Temperature: 0.7 (ajustable)
- Max Tokens: Suficientes para respuestas completas

### Paso 4: Nodos de Herramientas
- "Agendar cita": Debe retornar al flujo principal
- "Obtener citas": Debe retornar al flujo principal  
- "Cancelar cita": Debe retornar al flujo principal

## Verificaciones Importantes

1. **El workflow debe estar ACTIVADO** (toggle en ON)
2. **El webhook debe tener una URL de producción activa**
3. **Todos los nodos deben estar conectados correctamente**
4. **No debe haber errores en ningún nodo**

## Pruebas

1. Activa el workflow
2. Copia la URL del webhook de producción
3. Envía múltiples solicitudes POST con herramientas como:
   - Postman
   - curl
   - Desde tu aplicación

```bash
curl -X POST "TU_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hola, ¿puedes ayudarme?",
    "user_id": "test_user_123"
  }'
```

## Configuración Avanzada para Ejecución Continua

Si necesitas que el workflow se ejecute de forma continua o programada:

1. **Usar Cron Node** en lugar de webhook:
   - Agrega un nodo "Cron" como trigger
   - Configura la frecuencia (ej: cada 5 minutos)

2. **Usar Polling Trigger:**
   - Para verificar APIs externas periódicamente
   - Configura intervalo de polling

3. **Usar Wait Node:**
   - Para pausas entre ejecuciones
   - Útil en workflows con loops