# Kontrola gazdovstva v aplikácii Asset Lab

[English](../../materials/study.md) · **Slovenčina** · [Fotografie a licencie](README.md) · [Datované pramene o bývaní](../interiors/1900-1960.md)

## Cieľ

Pri každom z 35 nových povrchov možno otvoriť fotografiu, pozrieť si použitie v stavebnom detaile v skutočnej mierke a z rovnakého miesta porovnať dve podoby gazdovstva. Vlastnú predlohu má aj pôvodných 24 povrchov ulíc. Umiestnenie objektov platí iba pre aplikáciu Asset Lab. Historická obec a vrstva roku 1955 zostávajú samostatné.

## Ako čítať pramene

- **1910.** ML-HEWN, ML-FARM-1910 a ML-BAYS ukazujú múzejné stavby z Fričky, Richvaldu a Kračúnoviec. Podiel drevených domov sa podľa YR-01 až YR-03 v obciach líšil. Jeden zrub je príkladom na porovnanie. ML-SHAKE ukazuje detail šindľov v Topoli. Presnú kombináciu pre Zborov nemáme doloženú.
- **1950.** Správa YR-08 o obnove Podhradia v roku 1916 uvádza tehlu na kamennom základe, drevené maštale a dočasnú lepenku. Preto skúšame zmenu konštrukcie. Druhý dom má omietnutú fasádu. Výmena krytiny, natretá brána, štrkový prístup a plech na hospodárskych stavbách sú hypotézy. Lepenka nad drevom je skúškou materiálu. Jej polohu ani zachovanie nepoznáme.
- **Spoločné prvky.** Plocha 36 × 40 m, poloha stromov, otvorená brána, stredová cesta, hlavné pôdorysy a kamery slúžia na porovnanie. Z toho nemožno vyvodiť historickú kontinuitu. YR-16 sa týka Stebníka a YR-18 Richvaldu. Pred priradením ku konkrétnemu pozemku overte [domové hárky z roku 1950](../archives/README.md) a rok snímkovania v [prehľade máp](../maps/README.md).
- **Dvor.** Porovnajte MF-GRANARY, MF-BARN, MF-WELL, MF-GATEWAY, MF-CART, MF-HAYSTACK a MF-WOODPILE. PH-01, PH-02, PH-07 a PH-09 ponúkajú neskoršie regionálne zábery sýpok, dopravy, hospodárskych stavieb a plotov. Múzejná studňa je drevená. V modeli je jej mechanizmus spojený s kamennou obrubou. Záhony, kovanie, zasklenie a usporiadanie sú ilustračné.

## Od povrchu k stavbe

Spustite `npm ci`, `npm run build` a `npm run serve`. Na stránke `/materials.html` sa pri porovnaní náhľady orezávajú do rovnakého rámca. **Compare in 3D** zobrazí celú snímku vedľa modelu. Meno autora otvorí záznam na Wikimedia Commons. **All studies** vráti príslušnú kartu.

1. V časti **Materials** porovnajte Sample, Detail a Top. Skúste A, B a C v rovnakej mierke pri dennom aj nízkom slnku. Vzorka má 1,2 m, samostatný obrubník má šírku 15 cm. Skontrolujte farbu, normály, drsnosť a výšku. Vlhkosť má povrch stmaviť bez posunu škár. Na spoj s iným materiálom použite Blend.
2. Zatvorte fotografiu a zvoľte **Inspect built detail**. V `#scenes/bays/orbit` porovnajte sokel, stenu, drevené prvky, strechu a prístup. Osem ukážok používa východiskové parametre. Úpravy vzorky nemenia pevné scény.
3. Otvorte `#scenes/farm-1910/orbit` a použite **Gate**, **Yard**, **House** a **Above**. Pri prepnutí roka v nastavení zostáva pohľad zachovaný. Prejdite cez bránu k stodole. Zopakujte skúšku pri nízkom slnku a pod mrakmi. Hľadajte prerušenie chodníka, medzery pod parapetom a strechou, trámy pred sklom a nápadné opakovanie vzoru v susedných radoch.

## Stavebné detaily

Identifikátory z katalógu sú v poradí stena, sokel, drevo, krytina a plocha pred stavbou.

1. limewash / fieldstone / hewn / shake / ruts
2. render / rubble / sawn / beaver / yard
3. smooth / sandstone / planed / pantile / macadam
4. cracks / cobble / split / thatch / litter
5. spall / handbrick / silver / seam / trampled
6. stucco / firedbrick / painted / corrugated / twin
7. mortar / rubble / endgrain / felt / macadam
8. limewash / fieldstone / peeling / diamond / yard

## Hranice porovnania

Geometria určuje sklon, rady krytiny, falce, odkvapy, otvory a drevené prvky. Väčšina detailov v rade vrátane okrajov škridiel pochádza z máp povrchu. Stopa kolesa sa opakuje po 1,2 m. Rozmery, farba, lesk a opotrebovanie sú odhady. Vidno opakovanie vzoru, jednoduchšie tiene, rovný terén a základné odrazy v oknách. Pri chôdzi nie sú kolízie so stenami. Ide o exteriéry. Nezmenené náhľady z Wikimedia Commons nevstupujú do generovania ani exportu máp.

Kontrolu zopakujte príkazmi `node research/find.mjs --check`, `node --test tests/materials.test.js tests/farm.test.js tests/scenes.test.js`, `npm test`, `npm run check:privacy` a `npm run build`. Testy overujú údaje, súbory fotografií, mapy, zostavy a stredovú trasu. Pri vizuálnej kontrole uveďte konkrétny znak z fotografie, uložený pohľad, pozorovanie a opravu alebo zostávajúcu odchýlku.

## Prvá vizuálna kontrola

Pri kontrole sa porovnalo 59 dvojíc náhľadov a potom vybrané detaily a zostavy v prehliadači Chromium. Poznámky zaznamenávajú úpravy aj zostávajúce rozdiely.

- **ML-SPALL, ML-CRACKS, ML-RENDER.** Odhalená tehla bola priveľmi oranžová a pri väčšom opotrebovaní sa vracala omietka. Farba tehly sa stlmila, smer opotrebovania sa opravil a v omietke pribudli plytké ťahy. Menej pravidelné trhliny sa lepšie odlišujú od škár muriva. Farby nie sú kalibrované.
- **ML-FIELDSTONE a ML-RUBBLE.** Múry vyzerali z diaľky takmer rovnako. Zmenil sa reliéf vrstiev a zmenšili sa kusy lomového kameňa. Na fotografii suchého múru sú menšie výplňové kamene ako v modeli.
- **ML-HEWN, ML-PEELING, ML-SHAKE.** Na kresanom dreve sa zmiernili pravidelné pásy. Náter sa odlupuje v dlhších pásoch pozdĺž vlákien. Posun radov šindľov o celé moduly obmedzuje opakovanie škvŕn. Na predlohe z Topole sa okraje šindľov líšia výraznejšie.
- **ML-BEAVER, ML-DIAMOND a ML-SEAM.** V ôsmich ukážkach možno oddeliť reliéf od sklonu a presahu strechy. Falce vystupujú z plechu. Oblé konce škridiel a presahy šablón zostávajú najmä v mapách normál a výšky.
- **ML-RUTS, ML-TWIN a ML-YARD.** Od brány vidno dve stopy kolies. Rozstup je voľbou modelu. Prechod hliny do trávy je v modeli ostrejší ako na predlohe. ML-TWO-TONE používa snímku upravenú na plynulé opakovanie.
- **ML-FARM-1910 a ML-FARM-1950.** Rovnaký pohľad od brány odhalil trám pred oknom a medzeru pod štítom. Obe chyby sa opravili. V pôdoryse sa ukázalo, že drevo na kúrenie bolo vnútri domu. Teraz je pri vonkajšej stene smerom k ceste. Porast a počasie možno meniť bez posúvania budov.

Základom je funkčné prepojenie fotografie a detailu, osem zostáv so všetkými 35 novými povrchmi a priechodná cesta od brány v oboch obdobiach. Vernosť pri rôznych vzdialenostiach, presné historické priradenie a plynulosť na tablete vyžadujú ďalšie posúdenie.
