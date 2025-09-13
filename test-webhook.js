// Script para probar el webhook de n8n múltiples veces
// Ejecutar con: node test-webhook.js

const https = require('https');
const http = require('http');

// CONFIGURACIÓN - Reemplaza con tu URL de webhook real
const WEBHOOK_URL = 'TU_WEBHOOK_URL_AQUI'; // Ej: https://tu-instancia.app.n8n.cloud/webhook/chat-assistant
const NUM_TESTS = 5; // Número de pruebas a realizar
const DELAY_BETWEEN_TESTS = 2000; // Delay en milisegundos entre pruebas

// Mensajes de prueba
const testMessages = [
    {
        message: "Hola, ¿puedes ayudarme?",
        user_id: "user_001"
    },
    {
        message: "Quiero agendar una cita para mañana a las 10:00 AM",
        user_id: "user_001"
    },
    {
        message: "¿Qué citas tengo programadas?",
        user_id: "user_001"
    },
    {
        message: "Necesito cancelar mi cita de mañana",
        user_id: "user_001"
    },
    {
        message: "Gracias por tu ayuda",
        user_id: "user_001"
    }
];

// Función para realizar una solicitud HTTP
function makeRequest(data, testNumber) {
    return new Promise((resolve, reject) => {
        const url = new URL(WEBHOOK_URL);
        const isHttps = url.protocol === 'https:';
        const client = isHttps ? https : http;
        
        const postData = JSON.stringify(data);
        
        const options = {
            hostname: url.hostname,
            port: url.port || (isHttps ? 443 : 80),
            path: url.pathname,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData),
                'User-Agent': 'n8n-webhook-tester/1.0'
            }
        };

        console.log(`\\n🚀 Test ${testNumber}: Enviando solicitud...`);
        console.log(`📝 Mensaje: "${data.message}"`);
        console.log(`👤 Usuario: ${data.user_id}`);
        
        const req = client.request(options, (res) => {
            let responseData = '';
            
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            
            res.on('end', () => {
                console.log(`✅ Test ${testNumber} - Status: ${res.statusCode}`);
                
                try {
                    const jsonResponse = JSON.parse(responseData);
                    console.log(`📤 Respuesta: ${JSON.stringify(jsonResponse, null, 2)}`);
                } catch (e) {
                    console.log(`📤 Respuesta (texto): ${responseData}`);
                }
                
                resolve({
                    statusCode: res.statusCode,
                    data: responseData,
                    testNumber
                });
            });
        });
        
        req.on('error', (error) => {
            console.error(`❌ Test ${testNumber} - Error:`, error.message);
            reject(error);
        });
        
        req.setTimeout(10000, () => {
            console.error(`⏰ Test ${testNumber} - Timeout`);
            req.destroy();
            reject(new Error('Request timeout'));
        });
        
        req.write(postData);
        req.end();
    });
}

// Función para ejecutar todas las pruebas
async function runTests() {
    console.log('🎯 Iniciando pruebas del webhook de n8n...');
    console.log(`📊 Total de pruebas: ${NUM_TESTS}`);
    console.log(`⏱️  Delay entre pruebas: ${DELAY_BETWEEN_TESTS}ms`);
    console.log(`🔗 URL del webhook: ${WEBHOOK_URL}`);
    
    if (WEBHOOK_URL === 'TU_WEBHOOK_URL_AQUI') {
        console.error('❌ ERROR: Debes configurar tu URL de webhook real en la variable WEBHOOK_URL');
        process.exit(1);
    }
    
    const results = [];
    
    for (let i = 0; i < NUM_TESTS; i++) {
        try {
            const testData = testMessages[i] || testMessages[0];
            const result = await makeRequest(testData, i + 1);
            results.push(result);
            
            // Esperar antes de la siguiente prueba (excepto en la última)
            if (i < NUM_TESTS - 1) {
                console.log(`⏳ Esperando ${DELAY_BETWEEN_TESTS}ms antes de la siguiente prueba...`);
                await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_TESTS));
            }
            
        } catch (error) {
            console.error(`❌ Test ${i + 1} falló:`, error.message);
            results.push({
                statusCode: 'ERROR',
                error: error.message,
                testNumber: i + 1
            });
        }
    }
    
    // Resumen de resultados
    console.log('\\n📊 RESUMEN DE RESULTADOS:');
    console.log('========================');
    
    const successful = results.filter(r => r.statusCode >= 200 && r.statusCode < 300);
    const failed = results.filter(r => r.statusCode === 'ERROR' || r.statusCode >= 400);
    
    console.log(`✅ Pruebas exitosas: ${successful.length}/${NUM_TESTS}`);
    console.log(`❌ Pruebas fallidas: ${failed.length}/${NUM_TESTS}`);
    
    if (successful.length === NUM_TESTS) {
        console.log('\\n🎉 ¡Todas las pruebas fueron exitosas!');
        console.log('✅ Tu webhook está funcionando correctamente para múltiples ejecuciones.');
    } else if (successful.length > 0) {
        console.log('\\n⚠️  Algunas pruebas fallaron, pero el webhook responde parcialmente.');
        console.log('🔧 Revisa la configuración de n8n y los logs de errores.');
    } else {
        console.log('\\n💥 Todas las pruebas fallaron.');
        console.log('❌ Verifica que:');
        console.log('   - El workflow esté ACTIVADO en n8n');
        console.log('   - La URL del webhook sea correcta');
        console.log('   - n8n esté funcionando correctamente');
        console.log('   - No haya errores en los nodos del workflow');
    }
    
    console.log('\\n🔍 DIAGNÓSTICO:');
    if (successful.length === 1 && failed.length > 0) {
        console.log('⚠️  El webhook funciona la primera vez pero falla en ejecuciones posteriores.');
        console.log('🔧 Posibles causas:');
        console.log('   - Problema en el nodo Simple Memory');
        console.log('   - Error en el AI Agent que impide nuevas ejecuciones');
        console.log('   - Configuración incorrecta del webhook (responseMode)');
        console.log('   - Límites de rate limiting o cuotas de API');
    }
}

// Función para mostrar ayuda
function showHelp() {
    console.log('🔧 CONFIGURACIÓN DEL WEBHOOK:');
    console.log('============================');
    console.log('1. Ve a tu workflow de n8n');
    console.log('2. Copia la URL de producción del webhook');
    console.log('3. Reemplaza TU_WEBHOOK_URL_AQUI en este archivo');
    console.log('4. Ejecuta: node test-webhook.js');
    console.log('\\nEjemplo de URL: https://tu-instancia.app.n8n.cloud/webhook/chat-assistant');
}

// Verificar argumentos de línea de comandos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
    showHelp();
    process.exit(0);
}

// Ejecutar las pruebas
runTests().catch(console.error);