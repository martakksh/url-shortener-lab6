# URL Shortener Service (Express.js 5 + OpenAPI 3 + PostgreSQL)

Веб-сервіс скорочення посилань, розроблений за підходом design-first.

## Швидкий запуск

1. Створіть файл `.env` на основі шаблону `.env.sample`:
   `cp .env.sample .env`

2. Запустіть сервіс і базу даних PostgreSQL у Docker:
   `docker compose up -d --build`

3. Інтерактивна документація Swagger UI буде доступна за адресою:
   `http://localhost:8080/api-docs`

4. Зупинка сервісу (зі збереженням даних у volume):
   `docker compose down`
