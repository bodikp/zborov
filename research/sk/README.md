# Zborov a okolie v historických prameňoch

[English](../README.md) · **Slovenčina** · [Použitie prameňov pri tvorbe modelu (po anglicky)](../../docs/world-building.md#2-inspect-and-register-evidence)

Verejne dostupné pramene k dejinám Zborova, okresu Bardejov a Košíc aj podklady na porovnanie s ďalšími oblasťami. [Prehľad lokalít na Slovensku](../../places/sk/README.md) uvádza miestne zbierky aj [pravidlá zápisu](../../places/sk/README.md#source-records). Fotografie z Košíc hľadajte v [miestnej zbierke](../../kosice/README.md). Pri každom zázname nájdete pôvodné odkazy, poznámky a stále ID, ktoré je v oboch jazykoch rovnaké. Fotografie, skeny, videá a ďalšie súbory zostávajú u vydavateľov.

[Fotografie v Laboratóriu](https://zborov-lab.bodikp.chatgpt.site/photos.html) · [Register fotografií v angličtine](../../evidence/images/README.md)

## Prehľad podľa tém

| Téma | Kde začať |
| --- | --- |
| [Interiéry domov](interiors/README.md) | [Pramene z rokov 1900–1960 podľa obcí a rokov](interiors/1900-1960.md), [zamerané pôdorysy](interiors/README.md#zamerané-pôdorysy), [izby v skanzene v Bardejovských Kúpeľoch](interiors/skanzen.md) a [prehliadky skanzenu vo Svidníku](interiors/tours.md) |
| [Archívy](archives/README.md) | [Domové hárky z roku 1950](archives/README.md#záznamy-o-domoch-a-bývaní), sčítania, fotoarchívy a miestne publikácie |
| [Dejiny obce](village/README.md) | [Fotografie a pohľadnice](village/images.md), vojnové škody, ulice, remeslá a pamiatky |
| [Kostoly a kaštiele](landmarks/README.md) | [Rákociho kaštieľ na fotografiách a jeho stav v roku 1955](landmarks/rakoczi-manor.md), plány areálu, detaily kaplnky a expozície |
| [Hrad Makovica](castle/README.md) | [Plány a fotografie](castle/images.md), [videá](castle/README.md#videá), inventáre, listy, archeológia a predmety na porovnanie |
| [Mapy a terén](maps/README.md) | Vojenské mapovania, mapa z roku 1955, historické letecké snímky, ortofotomapy a LiDAR |
| [Ulice](streets/README.md) | Datované panorámy ulíc a objekty na mape OpenStreetMap |
| [Materiály v aplikácii](materials/README.md) | [59 povrchov a predlohy gazdovstva](materials/README.md), [obdobia a kontrola](materials/study.md) |
| [Metódy rekonštrukcie](methods/README.md) | [Návrh období a porovnanie v aplikácii Asset Lab](methods/periods.md), fotogrametria, geometria scény, osvetlenie a pohyb v scéne |

## Ako zistiť podobu domu okolo roku 1955

1. Nájdite pozemok na [mape z roku 1955](maps/README.md#historické-mapy). Na [leteckej snímke](maps/README.md#historické-letecké-snímky) overte rok snímkovania priamo na danom mieste. [Dve fotografie zo Zborova z roku 1955](village/images.md#roky-1944-až-1960) zachytávajú kaštieľ a hrad zvonku.
2. Overte dobové číslo domu a zistite, čo sa o stavbe dá vyčítať zo [sčítania v roku 1950](archives/README.md#záznamy-o-domoch-a-bývaní). Už podľa počtu izieb môžete vylúčiť niektoré pôdorysy.
3. Porovnajte polohu kuchyne, pece a vstupu na [pôdorysoch z Dlhej Lúky a Stebníka](interiors/README.md#zamerané-pôdorysy). Pri rozmiestnení nábytku pomôžu [fotografie z regiónu](interiors/README.md#nábytok-a-vykurovanie). Označte neisté prvky.
4. Overte [rok elektrifikácie v obci](interiors/1900-1960.md#osvetlenie-a-výstavba) a prezrite si [dobové fotografie](interiors/1900-1960.md#datované-fotografie). Porovnajte [pec a kolísku z Fričky](interiors/skanzen.md#frička) so [stolom a posteľami z Malcova](interiors/skanzen.md#malcov).

## Vyhľadávanie a export

Tabuľky si môžete pozrieť priamo na GitHube. V koreňovom adresári repozitára môžete spustiť aj nasledujúce príkazy. Stačí Node.js 22 alebo novší. Vyhľadávanie funguje bez internetu a bez ďalších balíkov.

```sh
node research/find.mjs --lang sk 1955
node research/find.mjs --lang sk --theme interiéry "Nizny Tvarozec"
node research/find.mjs --lang sk --type plán stebnik
node research/find.mjs --lang sk rakociho 1955
node research/find.mjs --lang sk fricka "spinning wheel"
node research/find.mjs --lang sk --theme interiéry 1957
node research/find.mjs --lang sk SAV-365
node research/find.mjs --lang sk --type video
node research/find.mjs --lang sk MK-A020
node research/find.mjs --lang sk --check
node research/find.mjs --lang sk --json
```

Vyhľadáva sa naraz v slovenčine aj angličtine. Každé ID sa vo výsledkoch zobrazí iba raz. Prepínač `--lang sk` zobrazí výsledky po slovensky. Predvolené nastavenie `--lang en` ich zobrazí po anglicky. Vyhľadávač nerozlišuje veľké a malé písmená ani diakritiku. Záznam musí obsahovať všetky hľadané výrazy. Slovné spojenie dajte do úvodzoviek. Skúste aj celú adresu URL alebo historické názvy Zboró, Makovicza a Bártfa.

Tému (`--theme`) možno zadať ako názov adresára alebo po slovensky. Témy sú `archívy`, `hrad`, `interiéry`, `pamiatky`, `mapy`, `metódy`, `ulice` a `obec`. Typ (`--type`) vyjadruje hlavné využitie prameňa. Pôdorys v súbore PDF má napríklad typ `plán`.

Voľbu `--json` môžete pridať ku každému vyhľadávaniu. Bez filtrov vypíše celý register. Každý záznam obsahuje `id`, `theme`, `section`, `type`, `date`, `links` (názov a adresa), `notes` a `file`. Kódy tém a typov zostávajú v oboch jazykoch rovnaké. Pri prepájaní s modelom alebo iným registrom používajte ID. Viaceré fotografie na tej istej strane PDF alebo v galérii môžu mať rovnaký odkaz.

Voľba `--check` skontroluje dvojice stránok, jedinečnosť ID, formát riadkov a odkazov aj zhodu ID, typov a adries medzi jazykmi. Dostupnosť stránok vydavateľov nekontroluje. Ak odkaz nefunguje, hľadajte podľa stránky vydavateľa, archívnej značky alebo čísla tlačenej strany.

## Ako pridať prameň

Upravte zodpovedajúce súbory v `research/sk/<téma>/` a `research/<téma>/`. Novú tému pridajte do oboch prehľadov, vytvorte v oboch adresároch `README.md` a prepojte obe verzie. V každom tematickom adresári sa prehľadávajú všetky súbory Markdown. Pod nadpisom druhej úrovne použite päť stĺpcov. Ukážka používa ilustračné adresy.

```md
## Pôdorysy domov

| ID | Typ | Dátum | Zdroj | Autorstvo a poznámky |
| --- | --- | --- | --- | --- |
| EX-01 | plán | Stavba z roku 1922 | [Pôdorys domu](https://example.org/plan) · [Obrázok 2](https://example.org/survey.pdf#page=4) | Uveďte múzeum, rok zamerania, číslo obrázka a neskoršie úpravy. |
```

- Každému prameňu vyhraďte jeden riadok s jedinečným ID. V oboch jazykoch zachovajte rovnaké ID, zodpovedajúci typ a rovnaké adresy URL v rovnakom poradí. Preložte názvy odkazov, vysvetlenia a poznámky. Zachovajte pôvodné názvy diel a mená autorov.
- Používajte typy `snímka`, `mapa`, `článok`, `panoráma`, `PDF`, `dokument`, `katalóg`, `údaje`, `plán`, `galéria`, `materiál`, `video` a `licencia`. Ďalšie odkazy v riadku oddeľte znakom ` · ` s medzerami. V bunkách nepoužívajte zvislú čiaru.
- Popri stránke vydavateľa pridajte podľa potreby priamy odkaz na fotografiu, stranu PDF, polohu na mape alebo čas vo videu. Pôvodnú adresu ponechajte aj po pridaní funkčnej náhrady.
- Rozlišujte dátum stavby, snímky, vydania a spomienky. Pri neznámom dátume použite `Bez dátumu`. Uveďte autora, miesto, dôležitý detail a mieru neistoty. Označte múzejné expozície a príklady z iných obcí.
- Pridávajte iba verejné odkazy a stručné vlastné poznámky. Osobné záznamy a rodinné väzby uchovávajte v súkromí. Pred použitím materiálov overte podmienky u vydavateľa.
- Spustite `node research/find.mjs --lang sk --check` a vyhľadajte nové ID v oboch jazykoch.
