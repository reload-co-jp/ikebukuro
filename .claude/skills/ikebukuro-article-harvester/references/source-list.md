# Ikebukuro Source List

Sources for recurring Ikebukuro article harvesting. Everything under "Script sources" is fetched by `pnpm harvest list all` / `pnpm harvest scan` (`SOURCES` in `../scripts/harvest.py`). "WebSearch sources" can't be fetched from the agent environment and must be checked by search.

## Script sources

### Local media (high hit rate)

- 池袋タイムズ — `ikebukuro_times`
  - https://ikebukuro-times.com/ (the `/archives/category/event` list was dropped: it returns 403 and repeated the home page's articles)
  - Local events, department-store fairs, openings/closures. Often links to the official page — use that as the primary source. Monthly/weekly roundup posts (`event2026xx.html`) are a good list of further candidates.
- 池袋パーク — `ikebukuropark`
  - https://www.ikebukuropark.info/
  - Event pages with dates/venue. Discovery source; confirm on the official page.
- 池袋経済新聞 — `keizai`
  - https://ikebukuro.keizai.biz/
  - Openings, local news, festivals.

### Venues / facilities

- サンシャインシティ イベント — `sunshinecity`
  - https://sunshinecity.jp/event/
  - Exhibition halls, 噴水広場, 展望台 (てんぼうパーク). Shop/restaurant news is filtered out (mostly product promos).
- 池袋PARCO — `parco_pr` (PR TIMES RSS of 株式会社パルコ)
  - https://prtimes.jp/companyrdf.php?company_id=3639
  - Official PARCO press releases; only items mentioning 池袋 are kept. Use the release as the primary source for 池袋PARCO / PARCO FACTORY / P'PARCO events. ikebukuro.parco.jp itself (and all of parco.jp) returns 503 from this environment, so it was dropped. Smaller P'PARCO pop-ups still surface via collabocafe — confirm them on the organizer's page.
- 東武百貨店 池袋本店 — `tobu_press` (財経新聞の東武百貨店プレスリリース一覧)
  - https://www.zaikei.co.jp/press/company/48667/p1.html
  - Official 東武百貨店 releases (@Press reposts) for 8階催事場の催事 and other fairs. Cite the atpress.ne.jp original linked from the release page first, then the zaikei page. tobu-dept.jp never connects from this environment, so it is no longer used.
- 西武池袋本店 — `seibu_pr` (PR TIMES RSS of 株式会社そごう・西武, company_id=31382)
  - https://prtimes.jp/companyrdf.php?company_id=31382
  - Official releases; only items mentioning 池袋 are kept. デパチカの催事, 美術・アート催事, renewals. Use the release as the primary source (sogo-seibu.jp is JS-rendered).
- 豊島区 報道発表 — `toshima_pr` (PR TIMES RSS of 豊島区, company_id=165139)
  - https://prtimes.jp/companyrdf.php?company_id=165139
  - The ward's own press releases (the same list as https://www.city.toshima.lg.jp/013/kuse/koho/hodo/hodo/index.html). Festivals, トキワ荘通り企画, new public facilities. Welfare/policy notices are low value.
- ナンジャタウン — `namja`
  - https://bandainamco-am.co.jp/tp/namja/event/
  - Official event list (anime collaboration 祭り, Balloon Art Collection). All in サンシャインシティ ワールドインポートマートビル2F; the event page is the primary source.
- 豊島区 イベントカレンダー — `toshima_city`
  - https://www.city.toshima.lg.jp/cgi-bin/event_cal/calendar.cgi?type=2 (current month)
  - Official ward events (目白庭園, 区の祭り・講座, 施設の企画展). Noisy: classes and lectures are low value. Also the official source for ward-run events that local media report.
- アニメ東京ステーション — `animetokyo`
  - https://animetokyo.jp/
  - Free anime facility run by 日本動画協会 (池袋). Special exhibitions (企画展), screenings, workshops, talk events. Exhibitions are the main article material; small workshops are low priority.
- コニカミノルタプラネタリウム 満天 — `manten`
  - https://planetarium.konicaminolta.jp/manten/
  - Sunshine City. New programs, collaboration screenings, seasonal events. `【全館】` items run at all halls — write them from the 池袋 angle only if 満天 is included.

### New shops (開店情報)

- 開店閉店.com — `kaiten`
  - https://kaiten-heiten.com/?s=<地名> (one site search per 豊島区 place name: 池袋, サンシャイン, 大塚, 巣鴨, 目白, 駒込, 雑司が谷, 東長崎, 南長崎, 椎名町, 要町, 千川)
  - Restaurant, cafe and shop openings. Only Tokyo `【開店】` posts from the last 60 days are listed; the row shows the post date and shop category (飲食店 rows are the main article material). Same-named places in other wards (雪が谷大塚, 本駒込, 新大塚 ...) are filtered, but 駒込・千川・大塚 can still be 北区/文京区/練馬区/板橋区 — the detail page's og:description starts with the ward (`東京都豊島区 ...`), so check it.
  - Discovery source: many posts reprint the operator's press release. Cite the official store page or the operator's release first; the 開店閉店.com page may be listed after it. Without an official page, 池袋経済新聞 / 池袋タイムズ (also script sources) are enough for the opening date and address.
  - Chain shops in station buildings and department stores (Links池袋, 東武, 西武) are fine as shop articles when food; routine retail (convenience stores, supermarkets, 買取店) is `low_value`.

### Aggregators / discovery

- Collabo Cafe ikebukuro tag — `collabocafe`
  - https://collabo-cafe.com/events/tag/ikebukuro/
  - Collab cafes and pop-ups. Includes other cities' legs of tours — check the Ikebukuro venue (`detail` warns when the page never mentions 池袋).
- PR TIMES 池袋 — `prtimes`
  - https://prtimes.jp/topics/keywords/%E6%B1%A0%E8%A2%8B
- Enjoy Tokyo 池袋 — `enjoytokyo`
  - https://www.enjoytokyo.jp/event/list/area1303/
  - Listing row includes the date range.
- WalkerPlus 豊島区 — `walkerplus`
  - https://www.walkerplus.com/event_list/ar0313116/toshima/ (paged `2.html` ...)
  - Listing row includes dates and venue. Many long-running items; check end dates.
- Google News RSS「池袋 (開催 OR オープン OR 開店 OR ポップアップ OR コラボ)」 — `gnews`
  - The script resolves each Google News redirect to the publisher's article URL (`resolve_gnews`), so rows show the real URL and are deduped and excluded by it like any other source. Discovery only: cite the official page found from the article.

PR TIMES company feeds (`parco_pr`, `seibu_pr`, `toshima_pr`) only list releases from the last 45 days.

## Removed sources (2026-12)

Dropped after counting which sources led to articles: エソラ池袋 (2 rows, never cited), IKE・SUNPARK (every logged item low_value), 東京芸術劇場 listing (91 of 92 logged items low_value — concerts and year-long series) and Ceek.jp (reposts of the gnews stories).

## WebSearch sources (not fetchable by the script)

- 東京芸術劇場 — https://www.geigeki.jp/performance/ . Only for notable events (festivals, free events, 池袋西口公園 tie-ins); search `東京芸術劇場 <月> 無料` / `芸劇 フェスティバル`.

- 西武池袋本店 — https://www.sogo-seibu.jp/ikebukuro/ (Wix, JS-rendered). `seibu_pr` covers the press releases; search `西武池袋本店 催事` for pop-ups announced only by the brand.
- Hareza池袋 / 東京建物 Brillia HALL / 中池袋公園 — hareza-ikebukuro.com (403) and brillia-hall.jp (no connection) can't be fetched. Use the `toshima_city` calendar, which links Hareza events, or search `Hareza池袋 イベント`. Confirm on the organizer's page or press release.
- サンシャイン水族館 — https://sunshinecity.jp/aquarium/event_performance/event/ (JS-rendered).
- アニメイト池袋本店 — https://www.animate.co.jp/shop/ikebukuro/ (schedule page is JS-rendered).
- 池袋西口公園 GLOBAL RING THEATRE — https://globalring-music.com/ (single landing page, no event list). Search `GLOBAL RING THEATRE 池袋 <月>` / `池袋西口公園 イベント`.
- IWGPグルメ等の単発イベント公式サイト — e.g. https://iwgp-gourmet.com/ . One-event sites with no listing; search `池袋 グルメフェス <年>` / `池袋西口公園 フェス` and confirm on the event's own site.
- トキワ荘マンガミュージアム — mangamuseum.toshima.tokyo.jp never connects. Its exhibitions surface via 池袋経済新聞 and the `toshima_city` calendar; confirm on the ward's page.
- X.com — search `池袋 イベント`, `池袋 コラボカフェ`, `池袋 POP UP`, `池袋 オープン`, `乙女ロード`, `サンシャインシティ 開催`. Official accounts only; confirm on official pages.

## Quick Search Patterns

- `"<event title>" 池袋`
- `池袋 POP UP <年>年<月>月`
- `サンシャインシティ 展示ホール <月>月`
- `site:<official-domain> "<event keyword>"`
