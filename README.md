# Primtalsjakten

Primtal och delbarhet för åk 7–9 – en **utmaning för dig som vill mer** (matematik). Ren HTML, CSS och
JavaScript utan byggsteg, byggd på Skolappars startmall "stationer" (`core.js` är motorn, `app.js` innehållet
och en uppgiftsmotor med nivåer, ledtrådar i steg och repetition).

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

## Lgr22 (matematik 7–9)
- **MA.7-9.1.1** Reella tal och deras egenskaper samt talens användning i matematiska situationer.
- **MA.7-9.1.4** Matematiska lagar och regler samt deras användning vid beräkningar med tal i bråk-, decimal- och
  potensform.
- **MA.7-9.2.4** Mönster i talföljder och geometriska mönster samt hur de konstrueras, beskrivs och uttrycks generellt.
- **MA.7-9.6.1** Strategier för att lösa matematiska problem i olika situationer och inom olika ämnesområden samt
  värdering av valda strategier och metoder.

Samma id:n står i `curriculum.json` och i appens vy "För läraren".

## Integritet
Inget konto, ingen reklam. Stjärnor, nivåer och ljudval sparas bara i `localStorage`. Den enda externa filen är
Skolappars `kotten.js` (anonyma räkningar av omgångar). Ingen talsyntes; ljuden görs i webbläsaren.
