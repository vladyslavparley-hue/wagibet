const express = require('express');
const app = express();

app.use(express.json());

// Переменные окружения
const ONESIGNAL_API_KEY = process.env.ONESIGNAL_API_KEY || '';
const CUSTOMER_IO_TRACK_KEY = process.env.CUSTOMER_IO_TRACK_KEY || '';
const CUSTOMER_IO_ACCOUNT_ID = process.env.CUSTOMER_IO_ACCOUNT_ID || '';

// Вебхук для приёма событий от OneSignal
app.post('/api/webhook/onesignal', async (req, res) => {
  try {
    const { type, timestamp, data } = req.body;

    console.log('🔔 OneSignal Event:', type);
    console.log('Data:', JSON.stringify(data, null, 2));

    // Маппинг типов событий OneSignal
    const eventMap = {
      'notification.delivered': 'push_delivered',
      'notification.opened': 'push_opened',
      'notification.clicked': 'push_clicked',
      'notification.failed': 'push_failed'
    };

    const eventType = eventMap[type] || type;
    
    // Извлечение customer_id из external_id
    const customerId = data?.player?.external_user_id || data?.external_id;
    const messageId = data?.notification?.id || data?.message_id;

    if (!customerId) {
      console.warn('⚠️ Customer ID не найден в событии');
      return res.json({ success: false, error: 'Customer ID not found' });
    }

    // Отправить статус в Customer.io
    await sendToCustomerIO(customerId, eventType, messageId, timestamp);

    res.json({ success: true, event: eventType, customerId });
  } catch (error) {
    console.error('❌ Webhook Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Функция отправки статуса в Customer.io
async function sendToCustomerIO(customerId, eventType, messageId, timestamp) {
  try {
    const url = `https://track.customer.io/api/v1/customers/${customerId}`;

    const payload = {
      [eventType]: new Date(timestamp * 1000).toISOString(),
      [eventType + '_message_id']: messageId,
      push_last_event: eventType,
      push_last_event_at: new Date(timestamp * 1000).toISOString()
    };

    const auth = Buffer.from(
      `${CUSTOMER_IO_ACCOUNT_ID}:${CUSTOMER_IO_TRACK_KEY}`
    ).toString('base64');

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Customer.io API Error: ${response.status}`);
    }

    console.log(`✅ Customer.io updated: ${customerId} - ${eventType}`);
    return await response.json();
  } catch (error) {
    console.error('❌ Customer.io Error:', error.message);
    throw error;
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Главная страница с инструкциями
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>OneSignal → Customer.io Bridge</title>
      <style>
        body { font-family: Arial; margin: 40px; }
        code { background: #f0f0f0; padding: 10px; display: block; margin: 10px 0; }
      </style>
    </head>
    <body>
      <h1>OneSignal → Customer.io Bridge</h1>
      <p>✅ Сервер работает</p>
      
      <h2>Webhook URL для OneSignal:</h2>
      <code>${process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : 'http://localhost:3000'}/api/webhook/onesignal</code>
      
      <h2>Настроить в OneSignal Event Streams:</h2>
      <ol>
        <li>Settings → Event Streams → Add Event Stream</li>
        <li>Type: Webhook</li>
        <li>URL: скопируй выше</li>
        <li>Events: Delivered, Opened, Clicked, Failed</li>
        <li>Save</li>
      </ol>
      
      <h2>Переменные окружения (.env):</h2>
      <code>ONESIGNAL_API_KEY=your_api_key
CUSTOMER_IO_TRACK_KEY=your_track_key
CUSTOMER_IO_ACCOUNT_ID=your_account_id</code>
    </body>
    </html>
  `);
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Webhook: POST http://localhost:${PORT}/api/webhook/onesignal`);
});

module.exports = app;
