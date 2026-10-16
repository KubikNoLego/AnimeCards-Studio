# Anime Card Studio

Редактор коллекционных аниме-карт на React, Vite и Tauri. Интерфейс включает браузер изображений, предпросмотр апскейла, настройку шаблона и свойства карты.

## Запуск

```sh
npm install
npm run dev
```

Для desktop-приложения с Tauri:

```sh
npm run tauri dev
```

Production-сборка веб-интерфейса:

```sh
npm run build
```

Изображения в текущем макете загружаются из Unsplash, поэтому для них требуется подключение к интернету.

## Шаблоны карт

Шаблоны загружаются из папки `templates/` (в dev — `src-tauri/templates/`, в собранном приложении — из ресурсов бандла). Каждый шаблон — ZIP-архив с расширением `.card`, внутри которого лежит `manifest.json` и PNG-изображения слоёв.

При старте приложение распаковывает архивы во временную папку `app_data_dir/templates/` и удаляет её при выходе. Пути к PNG отдаются на фронтенд как абсолютные и подключаются через asset-протокол (`convertFileSrc`), доступ к которому ограничен scope `$APPDATA/templates/**/*` в `tauri.conf.json`.

### manifest.json

Файл описывает размер холста, набор ассетов (сырые PNG) и порядок слоёв с их `zIndex`:

```json
{
    "id": "default",
    "name": "Стандартный шаблон",
    "author": "Kubik",
    "version": 1,
    "canvas": { "width": 800, "height": 1200 },
    "assets": {
        "rarities": { "C": "card__rarity__c.png", "B": "card__rarity__b.png", "S": "card__rarity__s.png", "SR": "card__rarity_sr.png", "SSR": "card__rarity__ssr.png" },
        "shiny": "card__shiny.png",
        "border": "card__border.png"
    },
    "layers": [
        { "id": "character", "type": "image", "source": "selected", "zIndex": 0, "bounds": { "x": 0, "y": 0, "width": 100, "height": 100 }, "objectFit": "cover" },
        { "id": "rarity", "type": "rarity", "zIndex": 10 },
        { "id": "shiny", "type": "shine", "zIndex": 20, "optional": true },
        { "id": "border", "type": "frame", "zIndex": 30 }
    ]
}
```

- `canvas.width/height` — размер карты (используется для соотношения сторон).
- `assets.rarities` — карта «редкость → имя PNG» (выбирается по текущей редкости карты).
- `assets.shiny` / `assets.border` — имена PNG для shiny-эффекта и рамки.
- `layers` — слои, которые накладываются в порядке возрастания `zIndex`.

### Типы слоёв

| `type`         | Источник изображения                                             | Условие отображения        |
| -------------- | --------------------------------------------------------------- | -------------------------- |
| `image`        | `source: "selected"` — выбранное в браузере изображение; иначе `asset` (абсолютный путь) | `asset`/изображение есть   |
| `rarity`       | `assets.rarities[текущая редкость]`                             | PNG для редкости найден    |
| `shine`        | `assets.shiny`                                                  | включён shiny (`optional`) |
| `frame`        | `assets.border`, иначе CSS-рамка                                 | включена рамка             |
| `overlay`      | CSS-затемнение                                                  | включён эффект             |

`bounds` заданы в процентах от размеров карты (`x`, `y` — от левого верхнего угла, `width`, `height` — размер слоя). Если `bounds` не указан, слой занимает весь холст. `objectFit` (`cover`/`fill`/…) и `objectPosition` настраивают отображение изображения.

Новый шаблон добавляется просто: положите `<имя>.card` в `templates/` и перезапустите приложение — перекомпиляция не требуется.
