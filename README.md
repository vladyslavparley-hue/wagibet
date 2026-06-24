# OneSignal → Customer.io Bridge

Простой webhook для передачи статусов пушей от OneSignal в Customer.io.

## 🚀 Быстрый старт

### 1. Клонируй репо или скачай файлы

```bash
git clone https://github.com/yourname/onesignal-customer-io-bridge.git
cd onesignal-customer-io-bridge
```

### 2. Установи зависимости локально (для тестирования)

```bash
npm install
```

### 3. Создай файл `.env`

Скопируй `.env.example` и заполни значения:

```bash
cp .env.example .env
```

Заполни:
```
ONESIGNAL_API_KEY=your_key
CUSTOMER_IO_ACCOUNT_ID=your_account_id
CUSTOMER_IO_TRACK_KEY=your_track_key
```

### 4. Запусти локально для тестирования

```bash
npm run dev
```

Сервер запустится на `http://localhost:3000`

Тестовый URL webhook: `http://localhost:3000/api/webhook/onesignal`

---

## 📦 Развёртывание на Vercel (РЕКОМЕНДУЕТСЯ)

### Шаг 1: Загрузи на GitHub

```bash
git push origin main
```

### Шаг 2: Подключи к Vercel

1. Перейди на [vercel.com](https://vercel.com)
2. Нажми "New Project"
3. Выбери репо с GitHub
4. Нажми "Deploy"

### Шаг 3: Добавь Environment Variables

В Vercel Dashboard:
```
Settings → Environment Variables
```

Добавь:
```
ONESIGNAL_API_KEY = your_key
CUSTOMER_IO_ACCOUNT_ID = your_account_id
CUSTOMER_IO_TRACK_KEY = your_track_key
```

Нажми "Deploy"

### Шаг 4: Скопируй URL

После развёртывания у тебя будет URL вроде:
```
https://onesignal-customer-io-bridge.vercel.app
```

---

## 📍 Настроить в OneSignal

### Где найти Event Streams:

```
OneSignal Dashboard 
  → Settings 
  → Event Streams 
  → Add Event Stream
```

### Заполни форму:

```
Name: Customer.io
URL: https://onesignal-customer-io-bridge.vercel.app/api/webhook/onesignal
Method: POST
```

### Выбери события:

- ✅ Notification Delivered
- ✅ Notification Opened
- ✅ Notification Clicked
- ✅ Notification Failed

Нажми Save ✅

---

## 📊 Что происходит

```
1. OneSignal отправляет event (opened, clicked, delivered, failed)
   ↓
2. Наш webhook получает event
   ↓
3. Извлекаем customer_id из event
   ↓
4. Отправляем в Customer.io (Track API)
   ↓
5. Customer.io сохраняет статус в профиле клиента
```

---

## 🔍 Проверка работы

### 1. Health check

```bash
curl https://your-vercel-url.vercel.app/api/health
```

Ответ: `{"status":"ok","timestamp":"..."}`

### 2. Отправь тестовый вебхук

```bash
curl -X POST https://your-vercel-url.vercel.app/api/webhook/onesignal \
  -H "Content-Type: application/json" \
  -d '{
    "type": "notification.opened",
    "timestamp": '$(date +%s)',
    "data": {
      "player": {
        "external_user_id": "customer_123"
      },
      "notification": {
        "id": "message_456"
      }
    }
  }'
```

### 3. Проверь в Customer.io

Перейди в профиль клиента и ищи поля:
- `push_opened`
- `push_delivered`
- `push_clicked`
- `push_failed`

---

## 🔑 Где найти API ключи

### OneSignal API Key:
```
Settings → Keys & IDs → REST API Key
```

### Customer.io Account ID & Track Key:
```
Settings → API Credentials → App API keys (или Tracking API)
```

---

## 🛠️ Устранение проблем

**Ошибка 404**
- Проверь URL - должен быть `/api/webhook/onesignal`

**Ошибка авторизации в Customer.io**
- Проверь Account ID и Track Key
- Убедись, что это **Track API keys**, а не App API

**События не приходят**
- Включен ли Event Stream в OneSignal?
- Отправляешь ли реальные пуши?
- Проверь логи Vercel

---

## 📈 Что дальше

После этого в Customer.io будут доступны:
- ✅ Статусы доставки пушей
- ✅ Информация об открытиях
- ✅ Информация о кликах
- ✅ История ошибок

Можно использовать эти данные в:
- Фильтрах journey
- Сегментации
- Аналитике

---

## 💬 Если что-то не работает

Проверь:
1. Логи Vercel: Dashboard → Deployments → Logs
2. Events в OneSignal: Settings → Event Streams → Test
3. Переменные окружения заполнены?

Готово! 🚀
