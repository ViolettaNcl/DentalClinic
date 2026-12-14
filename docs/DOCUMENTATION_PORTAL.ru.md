# Портал документации

[Документация](README.ru.md) · [English](DOCUMENTATION_PORTAL.md) · [Cookbook](cookbook/README.ru.md) · [Атлас](ARCHITECTURE_ATLAS.ru.md)

Material for MkDocs: поиск по английским и русским документам, разделы, тёмная/светлая темы, копирование кода, Mermaid. Сайт собирается из существующих Markdown-файлов, не дублирует документацию. Render и БД клиники не затрагиваются.

## Локальный запуск (PowerShell)

```powershell
python -m venv .venv-docs
.venv-docs\Scripts\Activate.ps1
python -m pip install -r portal/requirements.txt
npm ci --prefix portal --ignore-scripts
python scripts/prepare-docs-portal.py
mkdocs serve -f .portal-mkdocs.yml
```

Открыть http://127.0.0.1:8000. После редактирования исходного документа повторить prepare. Сборка: `mkdocs build --strict -f .portal-mkdocs.yml`.

## Публикация

[Workflow Documentation portal](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/docs-portal.yml) собирает портал и сохраняет артефакт. Для публичного сайта владелец должен выбрать Settings → Pages → Source: GitHub Actions, затем запустить workflow вручную с publish=true на main. Адрес проекта https://violettancl.github.io/DentalClinic/ считается рабочим только после успешных заданий deploy и Verify published handbook revision. В каждую сборку включается детерминированный `revision.json`: workflow сверяет его с SHA checkout, а после публикации проверяет тот же SHA на публичном сайте, главную страницу и поисковый индекс. Артефакт сборки или устаревший публичный SHA не подтверждают публикацию. Затем запустить [Portfolio release preflight](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/release-preflight.yml) на том же main. Если Pages отключён, не считать релиз готовым.

Изменять исходники docs/, а не сгенерированный сайт. Навигация: [navigation.json](../portal/navigation.json). Проверять ссылки, два языка, диаграммы и адаптив. README, Showcase и Case Study остаются самостоятельными материалами GitHub.

## Браузерная проверка

В workflow добавлена проверка Chromium: главная страница, поиск, семь диаграмм атласа, тема, Cookbook, русское руководство и мобильная ширина. Скриншоты портала сохраняются отдельным артефактом.

## Локальный движок диаграмм

Mermaid 12.4.1 закреплён в отдельном npm-пакете портала (Node.js 22). Prepare копирует браузерную сборку и лицензию; диаграммы загружаются с того же домена, без CDN, в strict-режиме. При ошибке исходный код схемы остаётся видимым. Material может обращаться к двум публичным endpoint GitHub за метаданными репозитория и последнего релиза; другие внешние ресурсы запрещены браузерной проверкой. Прямые и транзитивные зависимости зафиксированы в `portal/package-lock.json`; CI использует `npm ci` с проверкой integrity. Браузерный сценарий дожидается готовности поискового индекса и переходит по найденным результатам на компьютере и телефоне. Проверка Chromium выполняется также на pull request.

## Совместимость поискового ввода

Material 9.8.2 отслеживает keyup, а не input. Локальный bridge передаёт обычный input и завершение IME-композиции в существующий поиск; промежуточный текст композиции не отправляется. Material дедуплицирует одинаковые значения. Браузерная проверка специально использует ввод без keyup, дожидается индекса и переходит по найденной странице. Поиск не подменяется тестовой реализацией.
