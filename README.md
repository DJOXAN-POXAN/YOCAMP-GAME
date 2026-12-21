# YOCAMP GAME

Зимний сезон YO CAMP. Три героя, шесть мини-игр и девять финалов.

## Файлы

- `dist/` содержит готовую игру для статического хостинга.
- [YOCAMP-GAME.zip](./YOCAMP-GAME.zip) содержит ту же версию для ручной установки. После распаковки файл `index.html` лежит в корне.

## Cloudflare Pages

Подключите этот репозиторий через [интеграцию с GitHub](https://developers.cloudflare.com/pages/get-started/git-integration/).

| Настройка | Значение |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `dist` |
| Root directory | Оставьте пустым |
| Environment variables | Не нужны |

Для обновления сайта измените файлы в `dist/` и отправьте изменения в `main`. ZIP хранится отдельно от сайта. Чтобы обновить скачиваемую версию, заново упакуйте содержимое `dist/` в `YOCAMP-GAME.zip`.

Игра сохраняет прогресс в браузере на текущем домене.
