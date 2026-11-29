# vk-case

Кейс «Что смотреть» для ВКонтакте. [Открыть опубликованный прототип](https://matvei.pro/vk-case/).

## Продолжить работу

- В ветке `main` лежит весь сайт. Точка входа — `index.html`, медиа — в папке `media/`.
- Новые сценарии собраны во вкладках «Что смотреть» и «Моё». Друзья, комментарии и уровни смоделированы, а действия в прототипе сохраняются в браузере.
- Для локального просмотра запусти `python3 -m http.server 8000` из корня проекта и открой [localhost:8000](http://localhost:8000/). Для проверки сценариев выполни `node tests/scenarios.cjs`.

## Публикация

Изменения в `main` публикует GitHub Actions. Если нужен повторный запуск, открой [Publish VK case](https://github.com/matttttthewy/vk-case/actions/workflows/import-case.yml) и выбери **Run workflow** для ветки `main`.

В настройках **Settings → Pages → Source** используется **GitHub Actions**. Адрес `matvei.pro` наследуется от основного сайта, поэтому поле **Custom domain** этого репозитория остаётся пустым.
