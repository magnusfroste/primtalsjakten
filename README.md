# Primtalsjakten

Utmaning i matte för åk 7–9: primtal, primtalsfaktorisering, delbarhetsregler, SGD och MGM, Euklides algoritm – kluriga problem för dig som vill mer.

![Primtalsjakten](https://www.skolappar.org/images/237e0cb7d4d57f2bcafb356b0880b7de.png)

**Spela:** https://primtalsjakten.skolappar.org · **På Skolappar:** [skolappar.org/app/primtalsjakten](https://www.skolappar.org/app/primtalsjakten) · öppen källkod (MIT)

## Om appen

Primtalsjakten är en svårare matteapp för dig i åk 7–9 som vill mer än vanliga uppgifter. I fem stationer utforskar du först en modell: Eratosthenes såll, faktorträd, en siffermaskin som visar varför delbarhetsreglerna fungerar, en rektangel för SGD, MGM och Euklides algoritm, och Euklides bevis för att primtalen aldrig tar slut. Sedan klättrar uppgifterna från åk 7-nivå till Kluring, med problem i flera steg, motexempel och utmaningar som har flera lösningsvägar. Ledtrådar finns i tre steg, och efter varje svar visas varför, och vad som gick fel vid ett felsvar. Appen tränar primtal, primtalsfaktorisering i potensform, delbarhet, SGD och MGM, mönster och problemlösning enligt Lgr22. Den passar både för egen träning och för helklass på tavlan.

## Läroplanen

Primtalsjakten följer Lgr22 och tränar det här centrala innehållet:

- **Matematik, åk 7–9 – Taluppfattning och tals användning:** Reella tal och deras egenskaper samt talens användning i matematiska situationer. (MA.7-9.1.1)
- **Matematik, åk 7–9 – Taluppfattning och tals användning:** Matematiska lagar och regler samt deras användning vid beräkningar med tal i bråk-, decimal- och potensform. (MA.7-9.1.4)
- **Matematik, åk 7–9 – Algebra:** Mönster i talföljder och geometriska mönster samt hur de konstrueras, beskrivs och uttrycks generellt. (MA.7-9.2.4)
- **Matematik, åk 7–9 – Problemlösning:** Strategier för att lösa matematiska problem i olika situationer och inom olika ämnesområden samt värdering av valda strategier och metoder. (MA.7-9.6.1)

## Om Skolappar

Primtalsjakten är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Primtalsjakten körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

## Upplägg

Varje station börjar med en **modell att utforska** och en fråga där eleven förutsäger svaret. Sedan kommer sex
uppgifter som klättrar från **Nivå 1 (åk 7)** via Nivå 2 (åk 8) och Nivå 3 (åk 9) till **Kluring** (en försmak av
gymnasiet). Rätt på första försöket ger en nivå upp, två missar en nivå ned. Ledtrådar finns i tre steg
(knuff → metod → ett löst steg), en omgång utan ledtrådar ger en extra stjärna, missade uppgifter kommer
tillbaka som repetition, och fyra rätt i rad gör stationen "klar". Efter varje svar visas *varför*, och fel svar
får en förklaring av just det misstaget. Högsta nivå visas på startsidan.

## Stationer

1. **Sållet** – Eratosthenes såll på 1–100: sålla med 2, 3, 5, 7 och 11. Minsta primfaktor, varför sållet med p
   börjar på p², varför √N räcker, 6k ± 1.
2. **Faktorträdet** – bygg faktorträd genom att trycka på tal och välja delare. Potensform, minsta tal som gör ett
   tal till kvadrat eller kub, antal delare, minsta tal med exakt k delare (Utmaning).
3. **Siffermaskinen** – ändra ett fyrsiffrigt tal och se varför reglerna för 2, 3, 4, 5, 6, 8, 9, 10 och 11
   fungerar (tiopotenser = multipler + 1 eller − 1). Saknade siffror, sammansatta delare (12 = 3 · 4) och
   "sant eller falskt?" med motexempel.
4. **SGD och MGM** – en rektangel med kakel (största platta = SGD), Euklides algoritm som kvadrater som klipps
   bort, och två rytmer som möts (MGM). Problem i vardagen, a · b = SGD · MGM, förkortning med Euklides algoritm.
5. **Oändligt många** – Euklides bevis: välj en "komplett" lista primtal och se att produkten + 1 har nya
   primfaktorer (30 031 = 59 · 509). Motexempel till n² + n + 41 och luckor mellan primtal (Utmaningar med flera
   lösningsvägar).
6. **Blandad utmaning** – åtta uppgifter från alla stationer, från Nivå 2.

## Integritet

Inget konto, ingen reklam. Stjärnor, nivåer och ljudval sparas bara i `localStorage`. Den enda externa filen är
Skolappars `kotten.js` (anonyma räkningar av omgångar). Ingen talsyntes; ljuden görs i webbläsaren.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
