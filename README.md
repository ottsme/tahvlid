# Tahvlid

Väike veebiäpp (PWA) telefonile: tekstid täisekraanil kirjutamise harjutamiseks.
Tahvlite vahel liigud pühkides, puudutus toob nähtavale pealkirja, seadete nupu ja täpid.

Avaldatud: https://ottsme.github.io/tahvlid/

## Seaded (⚙)
- **Kirja suurus** – iga tahvli jaoks eraldi. 100% on suurim kiri, mis veel ühele ekraanile mahub,
  seega üle ekraani tekst kunagi ei lähe.
- **Hoia ekraan sees** – Wake Lock API kaudu; kehtib kõigile tahvlitele.

## Uue tahvli lisamine
1. Tee fail `tahvlid/<nimi>.html`. Ülesehitus (vaata eeskujuks olemasolevaid):
   ```html
   <style> .t-<nimi> { ... teema ... } </style>
   <div class="tahvel t-<nimi>" data-title="Pealkiri" data-scale="1">
     ... kaunistused ...
     <div class="box"><div class="text" lang="ar" dir="rtl"> TEKST </div></div>
   </div>
   ```
   `data-scale` on vaikimisi kirja suurus (1 = 100%). Kirja suuruse arvutab äpp ise.
2. Lisa rida faili `tahvlid.json` (järjekord = tahvlite järjekord).
3. Kui tahvel vajab uut fonti, pane see kausta `fonts/`, kirjelda `app.css` alguses ja lisa `tahvlid.json` rea `fondid` hulka.

Telefon näitab alati vahemälus olevat versiooni ja uuendab taustal – uus sisu ilmub järgmisel avamisel.
Kui muudad `app.js`/`app.css`/`sw.js`, tõsta `sw.js` failis `CACHE` versiooni (`tahvlid-v2` jne).

## Fondid
Scheherazade New (SIL), Noto Serif Hebrew (Google), Gentium Book Plus (SIL), Bodoni Moda (indestructible type*), EB Garamond (Georg Duffner) – kõik SIL Open Font License 1.1.
Ikooni lähtefail: `icons/icon-source.html`.
