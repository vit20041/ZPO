# Simulátor pohonů ZPO

Interaktivní simulace a opakování k předmětu B1B14ZPO (ČVUT FEL): stejnosměrné, sériové, asynchronní, synchronní a speciální motory, regulace, mechanika a oteplení; laboratoř s animovaným rozběhem motoru a měřicími přístroji, interaktivní fázorové diagramy, přehled důležitých vztahů, schémata a průřezy, 3D modely strojů, kartičky k opakování a řešené příklady.

Živá stránka: https://vit20041.github.io/ZPO/

- `index.html` je hotová stránka (jeden soubor), otevře se v prohlížeči.
- `src/` obsahuje zdrojové části; `python3 src/build.py` z nich sestaví `index.html`.
- 3D modely: `src/g3.js` (společné díly a vykreslování) a `src/g3v.js` (jednotlivé pohledy). Three.js je přibalený v `src/vendor/three.bundle.js`; znovu se sestaví z `src/vendor/entry.js` příkazem `npx esbuild entry.js --bundle --minify --format=iife --global-name=T3D --outfile=three.bundle.js` (potřebuje `npm i three esbuild`).
- Živá schémata obvodů: `src/obvod.js`. Nové režimy a záložka Výkonové měniče: `src/nove.js`, modely v `src/core3.js` a `src/core4.js`, výklad v `src/add2.js`. Přímé řízení momentu (Takahashi, Depenbrock): model `src/core5.js`, zbytek `src/dtc.js`.
- Laboratoř počítá mechanické ztráty (tření 1 %, ventilace 2 % M_N); dají se vypnout volbou v zátěži.

Podklady: skripta Kobrle–Pavelka, *Elektrické pohony a jejich řízení*; Voženílek a kol., *Elektrické stroje* (ČVUT 1997). Otázky jsou přeformulované, obrázky jsou vlastní kresby.

## Novinky 22. 12. 2026
- 3D prohlídka strojů a měniče: celá obrazovka, průvodce, popis dílů, řezová rovina, rozložení (`g3m.js`, `g3x.js`, `g3c.js`)
- volba počtu pólů 2p = 2 až 8, skutečné zapojení stejnosměrného brzdění (`poly.js`, `core.js`)
- kompenzační vinutí a pomocné póly stejnosměrného stroje
- interaktivní měniče: posuvníky u schématu, klikací součástky, ruční spínání, vektorová modulace tažením (`mint.js`)
- nové záložky Magnetické pole, Charakteristiky, Měření a poruchy (`wdg.js`, `mag.js`, `char.js`, `mer.js`)
