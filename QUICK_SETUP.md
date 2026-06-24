# ⚡ Быстрая настройка (5 минут)

## Шаг 1: Подготовка ключей

### Откройте Customer.io

```
Settings → API Credentials → Tracking API Keys
```

Скопируй:
- **Tracking ID** → это твой Account ID
- **API Key** → это твой Track Key

Пример:
```
CUSTOMER_IO_ACCOUNT_ID=123456
CUSTOMER_IO_TRACK_KEY=abc123xyz789abc123xyz789
```

### OneSignal (опционально, если тебе интересно проверить)

```
Settings → Keys & IDs → REST API Key
```

---

## Шаг 2: Развёртывание на Vercel (самый быстрый способ)

### 2.1 Скачай файлы отсюда

У тебя должны быть:
- `index.js`
- `package.json`
- `vercel.json`
- `.env.example`

### 2.2 Загрузи на GitHub

```bash
# Создай новый репо на github.com
# Загрузи файлы:

git add .
git commit -m "Initial commit"
git push origin main
```

### 2.3 Подключи к Vercel

1. Перейди на https://vercel.com
2. Нажми **"New Project"**
3. Выбери репо из GitHub
4. Нажми **"Import"**
5. Перейди на **"Environment Variables"**
6. Добавь три переменные:

```
ONESIGNAL_API_KEY = (опционально)
CUSTOMER_IO_ACCOUNT_ID = 123456
CUSTOMER_IO_TRACK_KEY = abc123xyz789
```

7. Нажми **"Deploy"** ✅

### 2.4 Скопируй URL

После развёртывания ты увидишь:
```
https://onesignal-customer-io-bridge-xxx.vercel.app
```

Скопируй этот URL

---

## Шаг 3: Настрой в OneSignal

### Открой OneSignal

```
Параметры (Settings) → Event Streams → Add Event Stream
```

Заполни:
```
Name: Customer.io
URL: https://onesignal-customer-io-bridge-xxx.vercel.app/api/webhook/onesignal
Method: POST
```

Выбери события:
- ✅ Notification Delivered
- ✅ Notification Opened
- ✅ Notification Clicked
- ✅ Notification Failed

Нажми **"Save"** ✅

---

## Шаг 4: Проверь работу

### Тестовый запрос

Отправь это из терминала (замени URL):

```bash
curl -X POST https://your-vercel-url.vercel.app/api/webhook/onesignal \
  -H "Content-Type: application/json" \
  -d '{
    "type": "notification.opened",
    "timestamp": 1720266000,
    "data": {
      "player": {
        "external_user_id": "test_customer_123"
      },
      "notification": {
        "id": "test_message_456"
      }
    }
  }'
```

Ответ:
```json
{"success":true,"event":"push_opened","customerId":"test_customer_123"}
```

### Проверь в Customer.io

Перейди в профиль клиента и ищи поле `push_opened` 👀

---

## 🎉 Готово!

Теперь:
- OneSignal отправляет события
- Наш сервер получает их
- Customer.io сохраняет статусы

Можешь видеть все события в профилях клиентов!

---

## 🔧 Если что-то не работает

### Проверь логи Vercel:

```
Vercel Dashboard → Deployments → Logs
```

### Типичные ошибки:

**"404 Not Found"**
- Проверь, что URL точно `/api/webhook/onesignal`

**"Customer.io API Error"**
- Проверь Account ID и Track Key
- Убедись, что это правильные ключи

**"Customer ID not found"**
- Проверь, что в OneSignal external_id установлен правильно

---

## 📚 Документация

- [OneSignal Event Streams](https://documentation.onesignal.com/docs/en/event-streams)
- [Customer.io Track API](https://customer.io/docs/api/rest/customerio/)
