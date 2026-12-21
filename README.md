# PerfumeMatch AI

[Открыть приложение](https://perfumematch-boutique.fernyfrog64.chatgpt.site)

Учебный сервис сравнения ароматов. Введите название или ноту, выберите аромат и попробуйте бюджетный режим. В нём и флакон, и миллилитр должны стоить дешевле исходного варианта. Стоимость в рублях рассчитана по архиву Sephora за март 2023 года при условном курсе 80 рублей за доллар. Для 126 из 1 479 ароматов есть цены. Оценки по описанию не гарантируют сходства запаха.

## Запуск

Откройте dist/index.html в браузере или выполните `python3 -m http.server 8000 --directory dist` и откройте http://localhost:8000. Никакие ключи не требуются. Избранное и оценка стиля хранятся в localStorage текущего браузера. На общем устройстве они доступны пользователям того же профиля. Фотографии запрашиваются с Fragrantica по идентификатору товара. При ошибке появляется иллюстрация.

## Как устроен подбор

1. python/build.py сопоставляет три исходных каталога. Чтобы повторить объединение, работайте из папки python с файлами perfumes.csv (Scento), product_info.csv (Sephora), fragrantica.csv (переименованный perfumes.csv Le Decanteur). Проверьте полученный catalog_rebuilt.csv перед обновлением catalog.csv. Для запуска готовой версии исходные выгрузки не нужны.
2. python/match.py кодирует ноты, характеристики и семью методом TF-IDF с весами 3, 2 и 2. После L2-нормализации скалярное произведение равно косинусному сходству. Порог выдачи 1%. python/boutique.py задаёт четыре сценария подбора по настроению. Совпадение ноты даёт 3 балла, характеристики 2, времени суток или сезона по 1.
3. Установите библиотеки командой `python3 -m pip install -r requirements.txt`. Из корня выполните `python3 export_catalog.py` для генерации dist/catalog.js. Словарь в python/ru.json рассчитан на текущий снимок каталога.
4. dist/app.js ранжирует ароматы в браузере. Для проверки с установленным Node.js выполните `python3 verify.py`. Сравниваются до пяти лучших значений сходства для каждого запроса, включая бюджетные. Это проверка вычислений, а не пользовательская оценка качества.

## Источники и права

- [Scento — Perfume Database](https://www.scento.com/perfume-database), [выгрузка](https://huggingface.co/datasets/scento/perfume-database), CC BY 4.0.
- [Nady Inky — Sephora](https://www.kaggle.com/datasets/nadyinky/sephora-products-and-skincare-reviews), CC BY 4.0.
- [Le Decanteur — Fragrantica](https://www.kaggle.com/datasets/ledecanteur/fragrantica-perfumes), CC BY-NC-SA 4.0.

Составы переведены, добавлены вычисленные признаки. При сопоставлении брендов и версий ароматов возможны ошибки. Данные использованы для учебного некоммерческого проекта. Условия в LICENSE.md. Веб-версия использует сгенерированные фон и декоративный флакон. Внешние фотографии в репозиторий не входят.

## Паспорт проекта

[PerfumeMatch_Passport.pdf](docs/PerfumeMatch_Passport.pdf) · [Сравнение двух ароматов](docs/PerfumeMatch_compare.jpg)

![Подбор аромата](docs/PerfumeMatch_home.jpg)

## Локальный прототип на Streamlit

Для одного пользователя. Избранное хранится в локальной базе SQLite. Для общего доступа используйте веб-версию по ссылке в начале страницы.

```bash
cd streamlit_app
python -m pip install -r requirements.txt
python -m streamlit run app.py
```
