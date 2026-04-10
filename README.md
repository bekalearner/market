# Market

E-commerce platform: NestJS API + Next.js storefront + Next.js admin + Telegram bot.

```
market/
├── apps/
│   ├── api/          → NestJS API (порт 4000)
│   ├── web/          → Next.js магазин (порт 3000)
│   ├── admin/        → Next.js админка (порт 3001)
│   └── bot/          → Telegram бот
├── packages/
│   ├── shared-types/       → Общие TypeScript-типы
│   ├── shared-utils/       → Общие утилиты
│   └── shared-validators/  → Общие Zod-схемы
├── docker/                 → Dockerfiles + nginx.conf
├── docker-compose.yml      → Прод (все сервисы)
├── docker-compose.dev.yml  → Дев (только postgres + redis)
└── .env.example            → Шаблон переменных окружения
```

---

## Требования

| Требование              | Версия           | Зачем                              |
| ----------------------- | ---------------- | ---------------------------------- |
| Node.js                 | >= 20.0.0        | Среда выполнения (dev)             |
| Yarn                    | 1.x (classic)    | Менеджер пакетов (workspace)       |
| Docker + Docker Compose | Любая актуальная | PostgreSQL + Redis (и прод-деплой) |
| Git                     | Любая            | Клонирование проекта               |

---

## Переменные окружения

```bash
cp .env.example .env
```

| Переменная           | По умолчанию                                            | Описание                   |
| -------------------- | ------------------------------------------------------- | -------------------------- |
| `DATABASE_URL`       | `postgresql://market:market@localhost:5432/market` | Подключение к PostgreSQL   |
| `REDIS_URL`          | `redis://localhost:6379`                                 | Подключение к Redis        |
| `JWT_SECRET`         | `market-jwt-secret-change-me`                          | Секрет для JWT             |
| `JWT_REFRESH_SECRET` | `market-refresh-secret-change-me`                      | Секрет для refresh-токенов |
| `API_PORT`           | `4000`                                                   | Порт API                   |
| `ADMIN_URL`          | `http://localhost:3001`                                  | URL админки                |
| `TELEGRAM_BOT_TOKEN` | —                                                        | Токен Telegram бота        |
| `ADMIN_USERNAME`     | `admin`                                                  | Логин первого админа       |
| `ADMIN_PASSWORD`     | `admin123`                                               | Пароль первого админа      |
| `API_INTERNAL_KEY`   | `market-internal-key-change-me`                        | Ключ для внутреннего API   |

---

## DEV режим (локальная разработка)

### Быстрый старт

```bash
cp .env.example .env
yarn install
docker compose -f docker-compose.dev.yml up -d
yarn db:generate
yarn db:migrate
yarn db:seed
yarn dev
```

### Пошагово

**1. Поднять PostgreSQL + Redis:**

```bash
docker compose -f docker-compose.dev.yml up -d
```

**2. Подготовить базу данных:**

```bash
yarn db:generate    # Сгенерировать Prisma-клиент
yarn db:migrate     # Применить миграции
yarn db:seed        # Заполнить тестовыми данными (опционально)
```

**3. Запустить:**

```bash
yarn dev            # Все сервисы параллельно
```

Или по отдельности:

```bash
yarn dev:api        # http://localhost:4000
yarn dev:web        # http://localhost:3000
yarn dev:admin      # http://localhost:3001
yarn dev:bot        # Telegram бот
```

**4. Проверить:**

| Сервис | URL                          | Что проверить                    |
| ------ | ---------------------------- | -------------------------------- |
| API    | http://localhost:4000/api    | Swagger                          |
| Web    | http://localhost:3000        | Главная магазина                 |
| Admin  | http://localhost:3001        | Логин (admin / admin123)         |

### Последующие запуски

```bash
docker compose -f docker-compose.dev.yml up -d
yarn dev
```

---

## PROD режим (Docker Compose)

Все сервисы запускаются в Docker-контейнерах:

| Сервис   | Порт              | Описание                  |
| -------- | ----------------- | ------------------------- |
| postgres | 5432 (внутренний) | База данных (healthcheck) |
| redis    | 6379 (внутренний) | Кэш (healthcheck)        |
| api      | 4000 (внутренний) | NestJS API                |
| web      | 3000 (внутренний) | Next.js магазин           |
| admin    | 3001 (внутренний) | Next.js админка           |
| bot      | —                 | Telegram бот              |
| nginx    | **80**            | Reverse proxy             |

```bash
docker compose up --build -d
```

Что происходит автоматически:
- API ждёт готовности postgres/redis (healthcheck)
- Применяются миграции (`prisma migrate deploy`)
- Админка собирается с `basePath: /admin`
- Uploads хранятся в Docker volume (переживают пересоздание)

Nginx маршрутизация (порт 80):
- `http://your-ip/` → Web (магазин)
- `http://your-ip/admin` → Admin (админка)
- `http://your-ip/api` → API
- `http://your-ip/uploads` → Файлы

---

## Деплой на VPS (Ubuntu 22.04)

### 1. Установить Docker

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg

sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

sudo usermod -aG docker $USER
newgrp docker

docker --version
docker compose version
```

### 2. Файрвол

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 3. Клонировать и настроить

```bash
cd /opt
sudo git clone <your-repo-url> market
sudo chown -R $USER:$USER /opt/market
cd /opt/market

cp .env.example .env
nano .env
```

**Обязательно измените:**

```env
ADMIN_URL=http://YOUR_SERVER_IP/admin
JWT_SECRET=<openssl rand -hex 32>
JWT_REFRESH_SECRET=<openssl rand -hex 32>
API_INTERNAL_KEY=<openssl rand -hex 32>
ADMIN_PASSWORD=<надёжный-пароль>
TELEGRAM_BOT_TOKEN=<токен-от-BotFather>
```

### 4. Запустить

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api          # дождаться "Nest application successfully started"

# Заполнить данными (первый раз):
docker compose exec -w /app/apps/api api npx ts-node prisma/seed.ts
```

### 5. Проверить

| URL | Что должно быть |
|-----|-----------------|
| `http://YOUR_SERVER_IP` | Магазин |
| `http://YOUR_SERVER_IP/admin` | Админка |
| `http://YOUR_SERVER_IP/api/docs` | Swagger API |

---

## Обновление

```bash
cd /opt/market
git pull origin main
docker compose up --build -d
```

---

## Полезные команды

### Dev

| Команда            | Описание                                                     |
| ------------------ | ------------------------------------------------------------ |
| `yarn db:generate` | Перегенерировать Prisma-клиент                               |
| `yarn db:migrate`  | Применить миграции                                           |
| `yarn db:push`     | Применить схему напрямую (без миграций)                      |
| `yarn db:seed`     | Заполнить тестовыми данными                                  |
| `yarn build`       | Собрать все приложения                                       |

### Docker (prod)

```bash
docker compose ps                    # Статус контейнеров
docker compose logs -f api           # Логи API
docker compose restart api           # Перезапустить сервис
docker compose exec api sh           # Зайти в контейнер

# Остановить и поднять заново
docker compose down
docker compose up --build -d

# Seed (заполнить тестовыми данными)
docker compose exec -w /app/apps/api api npx ts-node prisma/seed.ts
docker compose build --no-cache      # Пересобрать без кэша
docker compose down                  # Остановить
docker compose down -v               # Остановить + удалить данные (!)
```

### Бэкап БД

```bash
# Создать
docker compose exec -T postgres pg_dump -U market market > backup.sql

# Восстановить
cat backup.sql | docker compose exec -T postgres psql -U market market
```

Автоматический бэкап (cron, каждый день в 3:00):

```bash
sudo mkdir -p /opt/backups
crontab -e
```

```
0 3 * * * cd /opt/market && docker compose exec -T postgres pg_dump -U market market | gzip > /opt/backups/market_$(date +\%Y\%m\%d).sql.gz
```

---

## Решение проблем

**API не запускается:**
```bash
docker compose -f docker-compose.dev.yml ps           # Проверить postgres
docker compose -f docker-compose.dev.yml logs postgres # Логи
```

**Ошибки типов / Prisma:**
```bash
yarn db:generate && yarn install
```

**Порт занят:**
```bash
lsof -i :4000 && kill -9 <PID>
```

**Чистая переустановка:**
```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
yarn install
yarn db:generate
```
