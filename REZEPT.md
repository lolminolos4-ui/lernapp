# Rezept für die Lernapp (Version 4.2.5)

Diese Datei ist die Bauanleitung für alle, die neue Inhalte, neue Übungen oder neue
Oberflächen für diese App bauen – Menschen wie KI-Assistenten.
Dasselbe Rezept steht in maschinenlesbarer Form in `manifest.webmanifest` unter
dem Schlüssel `x_rezept`.

**Wichtig:** Weder der Browser noch eine KI liest diese Datei von allein.
Sie wirkt erst, wenn jemand sie einer KI gibt, zum Beispiel so:
*„Halte dich beim Ergänzen an REZEPT.md im Projektordner."*

Die App besteht aus einer einzigen Datei `index.html`: oben das Design (CSS),
darunter die Lerninhalte (`const D = {subjects:[...]}`), darunter die Programmlogik.
Lerninhalte und Logik sind getrennt – neue Inhalte brauchen keine Änderung am Programm.

---

## 1. Rezept für die Fragengenerierung

### 1.1 Aufbau der Daten

```
D.subjects[]            Fach       { id, name, icon, exams[] }
  └ exams[]             Klausur    { id, title, topics[] }
      └ topics[]        Thema      { id, name, acts[] }
          └ acts[]      Übung      { type, title, ... }
```

* `id` ist kurz, klein geschrieben, ohne Leerzeichen und innerhalb der Ebene eindeutig
  (zum Beispiel `mus`, `man`, `takt`). **Eine einmal vergebene id nie ändern:**
  der Lernfortschritt wird unter dem Schlüssel `fach-id,klausur-id,thema-id,übungsnummer`
  gespeichert. Wird eine id geändert, ist der Fortschritt dieser Übung verloren.
* `icon` ist einer der vorhandenen Namen aus dem Objekt `I` (`book`, `cell`, `graph`,
  `music`, …). Ein neues Icon wird dort als SVG-Pfad in einem 24×24-Raster ergänzt.
* Neue Übungen werden **hinten** an `acts` angehängt. Die Reihenfolge bestimmt die
  Position im Lernpfad; ein Einschieben in der Mitte verschiebt den Fortschritt
  aller folgenden Übungen.

### 1.2 Wo eine Übung erscheint

* Die **ersten drei** Übungen eines Themas stehen im Lernpfad.
* **Alle weiteren** stehen unter „Wissen vertiefen“.
* Daraus folgt der bewährte Aufbau: Platz 1 zum Lernen (`cards` oder `explore`),
  Platz 2 zum Prüfen (`quiz`), Platz 3 zum Üben (`match`, `sort`, `order`, `fill` oder `label`),
  danach die weiteren Übungsformen als Vertiefung.
* **Jedes Thema sollte deshalb mindestens drei Übungen haben.** Hat es weniger,
  zeigt der Lernpfad entsprechend weniger Knoten.
* Die Zahl steht an einer einzigen Stelle im Programm: `const PATHN=3;`
* Eine Lektion gilt ab 50 % als geschafft und gibt die nächste frei.
* Alle `quiz`-Fragen einer Klausur landen automatisch in Prüfungssimulation und Endlos-Quiz.

### 1.3 Die acht Übungstypen

**Lernkarten**
```js
{type:'cards', title:'Karten: Takt und Tempo', items:[
  ['Gerade Taktarten','Zum Beispiel der Marsch im 4/4-Takt.'],
  ['Dreier-Takte','Menuett und Walzer im 3/4-Takt; die 1. Zählzeit wird betont.']]}
```
Vorderseite: ein Begriff oder eine kurze Frage. Rückseite: ein bis drei Sätze.

**Quiz / Multiple Choice**
```js
{type:'quiz', title:'Quiz: Rhythmik', n:6, items:[
  ['Was ist eine Synkope?',
   ['Eine vorgezogene Betonung auf einer unbetonten Zählzeit',
    'Die Aufteilung einer Note in 3 statt 2 Einheiten',
    'Die Überlagerung verschiedener rhythmischer Muster',
    'Eine durch einen Punkt verlängerte Note'],
   0,
   'Sie erzeugt oft „Drive“.']]}
```
* Reihenfolge im Eintrag: Frage, Antwortliste, Nummer der richtigen Antwort (ab 0), Erklärung.
* `n` ist die Zahl der Fragen pro Durchgang; im Lernpfad werden höchstens 6 gezogen.
* Die App mischt die Antworten bei jedem Durchgang. Die Nummer bezieht sich auf die
  Reihenfolge im Quelltext, nicht auf die Anzeige.
* Eine Frage darf optional auf ein Schaubild zeigen (siehe Abschnitt 3):
  `[..., 'Erklärung', ['ebola','q',2]]`

**Regeln für gute Fragen**
* Vier Antworten. Genau eine ist richtig, die anderen drei sind eindeutig falsch.
* Falsche Antworten sind fachlich verwandt und etwa gleich lang und gleich anspruchsvoll.
  Sie greifen typische Fehlvorstellungen oder Rechenfehler auf. Die richtige Antwort
  darf nicht die längste oder die einzige fachsprachliche sein.
* Keine Antwort wiederholt eine andere. Keine Verlegenheitsantworten wie „alle genannten“,
  „keine davon“, „weiß nicht“.
* Die Frage ist ohne die Antworten verständlich und nennt alle nötigen Angaben.
* Die Erklärung steht in ein bis zwei Sätzen und begründet, statt die Antwort zu wiederholen.
* Keine Verneinung in der Frage, außer sie ist fachlich nötig; dann wird sie betont
  („Welche Angabe trifft **nicht** zu?“).
* Sprache: dieselbe wie das übrige Fach (Englisch-Inhalte auf Englisch, sonst Deutsch),
  Fachbegriffe so, wie sie in der Prüfung erwartet werden.

**Zuordnen**
```js
{type:'match', title:'Spielweisen', items:[
  ['arco','mit Bogen gespielt'], ['pizzicato','gezupft']]}
```
Vier bis sechs Paare. Beide Spalten sind in sich eindeutig: kein Begriff darf zu zwei
Erklärungen passen. Kurze Texte, weil die Felder zweispaltig stehen.

**Sortieren in Felder**
```js
{type:'sort', title:'Dur, Moll oder Pentatonik?', buckets:['Dur','Moll','Pentatonik'],
 items:[['Lat. „hart“',0,'Dur = hart.'], ['5-Ton-Skala ohne Halbtonschritte',2,'Penta = fünf.']]}
```
Zwei bis drei Felder, sonst wird es auf dem Handy eng. Pro Eintrag: Kartentext,
Nummer des richtigen Felds (ab 0), kurze Begründung. Jede Karte passt nur in ein Feld.

**Reihenfolge**
```js
{type:'order', title:'Ablauf an der Synapse',
 why:'Jeder Schritt löst den nächsten aus: erst das Signal, dann der Einstrom, dann die Ausschüttung.',
 items:['Aktionspotenzial erreicht das Endknöpfchen','Spannungsabhängige Ca²⁺-Kanäle öffnen sich']}
```
Die Einträge stehen **in der richtigen Reihenfolge**; die App mischt sie. Fünf bis neun
Schritte, je Schritt höchstens etwa 60 Zeichen. `why` erklärt das Ordnungsprinzip.
Nur verwenden, wenn die Reihenfolge wirklich eindeutig ist.

**Lückentext**
```js
{type:'fill', title:'Lücken: Tonarten', items:[
  {s:'Die Pentatonik ist eine ___-Ton-Skala.', a:'5', o:['5','7','12'], w:'Penta = fünf.'}]}
```
Genau eine Lücke `___` pro Satz. Die richtige Antwort `a` muss auch in `o` stehen.
Drei Auswahlmöglichkeiten, die grammatisch alle in die Lücke passen.

**Schaubild erkunden und beschriften**
```js
{type:'explore', title:'Schaubild: Neuron', fig:'neuron'}
{type:'label',   title:'Neuron beschriften', fig:'neuron'}
```
Beide greifen auf dieselben Markierungen zu (Abschnitt 3). `label` baut die
Antwortmöglichkeiten aus den Namen der Markierungen, braucht also **mindestens vier**.

### 1.4 Prüfliste vor dem Einbau
* Jede `id` eindeutig, bestehende ids unverändert.
* Jeder richtige Index liegt im gültigen Bereich; jede `fill`-Antwort steht in den Optionen.
* Keine doppelten Antwortoptionen, keine doppelten Zuordnungen.
* Sonderzeichen als echte Zeichen schreiben (`²`, `⁺`, `–`, `„“`), Apostroph in
  Texten als `’`, damit die umschließenden Hochkommas nicht brechen.
* Danach: Datei im Browser öffnen und die neue Übung einmal durchspielen.

---

## 2. Rezept für das Design

Grundsatz: Es gibt **ein** Designsystem im Kopf der Datei. Neue Oberflächen verwenden
vorhandene Klassen und Farbvariablen. Kein zweiter Stilblock, kein `!important`,
keine Farbe außerhalb der Palette, keine festen Pixelgrößen für Text.

### 2.1 Designs und Farben

Das Design besteht aus **zwei Entscheidungen**, die sich frei kombinieren lassen:

* **Ansicht:** `dark` oder `hell` – legt Hintergrund, Flächen, Schrift und Struktur fest.
* **Farbwelt:** `standard` (kräftig), `pastell` oder `ozean` – legt die Farben fest.

Das ergibt sechs Kombinationen. Beides steht im LocalStorage unter `mode` und `pal`;
am `<html>`-Element erscheinen sie als `data-mode` und `data-pal`. Ältere Einstellungen
aus der Zeit der Einzeldesigns werden beim Start einmalig übersetzt.

Im CSS gibt es dafür drei Arten von Blöcken:

1. `html[data-mode=dark]` und `html[data-mode=light]` – Flächen, Schrift, Rahmen, Schatten.
2. `html[data-pal=…][data-mode=…]` – die Farben; eine Farbwelt darf dabei auch die
   Flächen tönen (Pastell nutzt Grau, Ozean nutzt Marineblau).
3. `:root` – alles, was sich ableiten lässt: die Tönungen für richtig und falsch
   entstehen über `color-mix` aus `--g`, `--red` und `--b` und folgen damit jeder Farbwelt.

**Keine Farbe steht fest im Regelwerk** – auch nicht in der Programmlogik: die acht
Themenfarben liest die App zur Laufzeit aus `--uc1` bis `--uc8`. Eine neue Farbwelt entsteht
deshalb allein durch einen neuen Variablenblock plus einen Eintrag in der Liste `PALS`.

Wichtige Variablen eines Designs:

| Variable | Bedeutung |
| --- | --- |
| `--bg`, `--sf`, `--sf2`, `--sf3` | Hintergrund und Flächen (dunkel nach hell) |
| `--bd`, `--shd` | Rahmen und der harte Schatten unter Karten |
| `--tx`, `--mut` | Schrift und gedämpfte Schrift |
| `--uc1` … `--uc8` | die acht Themenfarben für Fächer und Lernpfad |
| `--on-uc` | Schriftfarbe **auf** einer Farbfläche (hell oder dunkel, je nach Design) |
| `--warm1/2`, `--warmd`, `--warm-ink` | Weiterlernen-Karte und aktueller Lernknoten |
| `--lock-*` | gesperrter Lernknoten |
| `--ok-*`, `--bad-*` | richtige und falsche Rückmeldung |
| `--dot`, `--tex`, `--noise` | Textur: Punktraster und Körnung |

Prüfe bei jedem neuen Design den Kontrast: Text auf Fläche mindestens 4,5:1,
große fette Schrift auf Farbflächen mindestens 3:1. Ist eine Farbfläche hell,
muss `--on-uc` dunkel sein – nicht weiß.

### 2.1b Farbwerte des Standarddesigns
| Zweck | Wert |
| --- | --- |
| Hintergrund | `#0b1016` mit zwei weichen Farbschleiern |
| Flächen / Karten | `#141e28`, hellere Stufe `#1d2a36`, Rand `#2a3b49` |
| Schatten unter Karten | `#05080b` |
| Grün (Erfolg, Hauptaktion) | `#58cc02`, Knopf `#3a9f00`, Schatten `#2b7a00` |
| Blau | `#1cb0f6` | 
| Orange (aktuelle Lektion, Weiterlernen) | `#ff9600` |
| Gelb (XP, Sterne) | `#ffc800` |
| Violett | `#ce82ff` |
| Rot (falsch) | `#ff4b4b` |
| Schrift | Weiß, gedämpft `#9fb2c1` |

Themen und Fächer bekommen ihre Farbe automatisch reihum aus der Liste `UC`.
Der dunklere Schatten einer farbigen Fläche entsteht rechnerisch
(`color-mix(in srgb,var(--uc) 60%,#000)`) und wird nie von Hand gesetzt.

### 2.2 Form und Schrift
* Abgerundete Systemschrift, Überschriften 900, Fließtext 700.
* Alle Größen mit `clamp()`, damit sie von 320 px bis Desktop mitwachsen.
* Radien: große Flächen 22–24 px, Knöpfe 18 px, Lernknoten rund.
* Tiefe entsteht durch einen harten Schatten nach unten (`0 4–7px 0 <dunkler>`),
  nicht durch Weichzeichner. Beim Drücken wandert das Element um denselben Betrag
  nach unten und der Schatten schrumpft.

### 2.3 Bausteine
| Klasse | Verwendung |
| --- | --- |
| `.bar` | große Farbkarte mit Icon, Text, Fortschrittsbalken (Fächer, Klausuren) |
| `.ub` | farbige Themenleiste über einem Lernpfad-Abschnitt |
| `.nd` in `.pn` | runder Lernknoten; `.cur` aktuell (orange, pulsiert, Fahne „START“), `.lock` gesperrt (grau) |
| `.card` | dunkle Inhaltskarte mit Rand und Schatten |
| `.btn` | Standardknopf; `.pri` grün für die Hauptaktion, `.ghost` für die Nebenaktion, `.opt` für Antworten |
| `.bkt` | gestricheltes Ablagefeld beim Sortieren |
| `.oi` in `.olist` | Zeile der Reihenfolge-Übung mit Griff, Nummer, Text |
| `.ring`, `.stars` | Fortschrittsring und Sternebewertung |

### 2.4 Regeln, die immer gelten
* Jede Tippfläche ist mindestens 44 px hoch.
* Nichts wird abgeschnitten: lange Wörter werden getrennt (`overflow-wrap:break-word`
  mit `hyphens:auto`), nicht gequetscht; es gibt nie einen waagerechten Scrollbalken.
* Nur der Inhaltsbereich scrollt. Kopfzeile und der Knopf unten bleiben stehen.
  Unten bleibt Abstand frei, damit die Android-Navigationsleiste den Knopf nicht verdeckt.
* Der Scrollbalken ist ausgeblendet; gescrollt wird durch Wischen oder mit dem Mausrad.
* Jede Kennzahl steht genau einmal. XP, Lernserie und Fortschritt stehen oben rechts in der
  Kopfzeile, nicht zusätzlich als Kacheln auf der Startseite.
* Der runde Knopf oben rechts führt ins Profil; die Einstellungen stehen dort und
  nicht in einem eigenen Pop-up.
* Rückmeldung ist farbig **und** sprachlich: grün mit „Richtig.“, rot mit „Nicht ganz.“
  Farbe allein genügt nicht.
* `prefers-reduced-motion` schaltet alle Bewegung ab.
* Texte: Du-Form, kurze Sätze, kein Ausrufezeichen-Jubel außer auf der Ergebnisseite.

### 2.5 Desktop

Die Handy-Ansicht ist die Grundform und bleibt unangetastet. Alles für große
Bildschirme steht ausschließlich in zwei Blöcken am Ende der Stilvorlage:

* `@media(min-width:1000px)` – alles, was mit Breite zu tun hat.
* `@media(hover:hover) and (pointer:fine)` – alles, was mit der Maus zu tun hat.

Wer am Desktop etwas ändert, schreibt es in diese Blöcke und nirgendwo sonst.
Eine Regel, die auch unterhalb von 1000 px wirkt, ist ein Fehler.

Was der Desktop anders macht:

| Stelle | Handy | Desktop |
| --- | --- | --- |
| Lernpfad `.pth` | Kette untereinander, seitlich versetzt (`--ox`) | Raster mit drei Knoten je Reihe, `--ox:0` |
| Zurück-Knopf `#bk` | volle Breite, am unteren Rand | kompakt links, direkt unter dem Inhalt |
| Inhaltsbereich `#main` | füllt die Resthöhe (`flex:1`) | schrumpft auf den Inhalt (`flex:0 1 auto`) |
| Antworten `.btn.opt` | nur antippen | zusätzlich Ziffer 1–9 im Feld davor |
| Klickflächen | kein Hover | Hover hellt auf, Mauszeiger wird zur Hand |

Tastatur (nur ab 1000 px und nur mit Maus, siehe `DESK` in der Logik):

* `1`–`9` wählt eine Antwort, beim Sortieren ein Ablagefeld.
* `Enter` bestätigt „Weiter“ beziehungsweise die grüne Hauptaktion.
* `Leertaste` dreht eine Lernkarte um.
* `Esc` geht eine Ebene zurück.

In einem Eingabefeld greift nichts davon; dort landen die Zeichen im Feld.
Nach jeder Desktop-Änderung wird gegengeprüft, dass die Handy-Ansicht Pixel für
Pixel dieselbe geblieben ist (`tests/t_handy.py`).

---

## 3. Rezept für die Grafiken

Alle Schaubilder sind SVG, das die App selbst zeichnet. Es gibt zwei Sorten.

### 3.1 Gezeichnete Schaubilder (`B`)
```js
B.synapse = '<rect class="f" x="14" y="40" width="126" height="130" rx="30"/>' +
            '<path class="s" d="M10 90H350"/>';
HT.synapse = 215;   // Höhe; die Breite ist immer 360
```
* Zeichenfläche: `viewBox="0 0 360 <HT>"`, also **360 Einheiten breit**. Die Höhe in `HT`
  so wählen, dass das Bild gefüllt ist, üblich sind 160–230.
* Nur diese Klassen verwenden, damit die Farben zum Design passen und auch in hellen
  Umgebungen stimmen:
  * `class="s"` – Linie (Kontur, Achse, Pfeil)
  * `class="f"` – gefüllte Form mit Kontur
  * `class="t"` – kleiner Beschriftungstext
* Keine eigenen Farbwerte im Pfad. Einzige Ausnahme sind Ionen, die über die
  Hilfsfunktion `ion(x,y,'Na⁺')` gesetzt werden und ihre feste Bedeutungsfarbe behalten.
* Strichstärke 2, runde Enden. Formen großzügig anlegen: auf dem Handy ist 1 Einheit
  weniger als 1 Pixel.
* Keine Schrift kleiner als 10 Einheiten, keine Beschriftung, die sich mit Linien kreuzt.

### 3.2 Funktionsgraphen (`GR`)
```js
GR.tan = {f:[x=>x**2, x=>2*x-1], x:[-2,3], y:[-2,6], tx:1, ty:2,
          leg:['farbig: f(x)=x²','gestrichelt: Tangente bei x=1']};
```
* `f` sind echte JavaScript-Funktionen; die erste wird farbig gezeichnet, jede weitere
  gestrichelt. Achsen, Gitter, Beschriftung und Höhe entstehen automatisch.
* `x` und `y` sind die dargestellten Wertebereiche, `tx`/`ty` die Schrittweite des Gitters
  (so wählen, dass etwa 4–8 Striche je Achse entstehen).
* `leg` beschreibt die Kurven in Worten, weil Farbe allein nicht reicht.
* `fy` ist optional und skaliert die Achsenbeschriftung, wenn die Werte sehr groß sind.

### 3.3 Markierungen (`PT`) – die Grundlage von „Erkunden“ und „Beschriften“
```js
PT.neuron = [{i:1, x:24, y:36, n:'Dendriten', d:'Nehmen Signale anderer Zellen auf.'}];
```
* `i` ist die angezeigte Nummer, beginnend bei 1 und lückenlos.
* `x`/`y` bedeuten je nach Sorte etwas anderes:
  * bei einem gezeichneten Schaubild (`B`) die Koordinaten **im 360er-Raster**,
  * bei einem Funktionsgraphen (`GR`) echte **Datenkoordinaten**; die App rechnet um.
* `n` ist der Name, der beim Beschriften als Antwort erscheint: kurz, eindeutig,
  ohne erklärenden Zusatz. Namen dürfen sich nicht überschneiden
  („Zellkern“ und „Zellkörper (Soma)“ sind in Ordnung, „Kern“ und „Zellkern“ nicht.)
* `d` erklärt in ein bis zwei Sätzen, was dort geschieht, und erscheint beim Antippen.
* Mindestens vier Markierungen, sonst fehlen beim Beschriften die Antwortmöglichkeiten.
  Höchstens etwa acht, sonst liegen die Nummern zu dicht.
* Markierungen nicht übereinander setzen: Mindestabstand etwa 20 Einheiten.

### 3.4 Einbauen
```js
{type:'explore', title:'Schaubild: Synapse', fig:'synapse'}   // zum Lernen
{type:'label',   title:'Synapse beschriften', fig:'synapse'}  // zum Prüfen
```
Eine Quizfrage zeigt dasselbe Bild mit einer hervorgehobenen Stelle über das fünfte
Feld des Eintrags: `['Welcher Punkt ist markiert?', [...], 0, 'Begründung', ['synapse','q',2]]`
– `'q'` zeigt nur die Markierung mit dieser Nummer, `'all'` zeigt alle.

---

## 3b. Fehlerbox und Feedback

**Fehlerbox:** Jede falsch beantwortete Quizfrage wird unter ihrem Fragetext in `P.box`
gemerkt (`{s:Stufe, f:Fehlerzahl, d:Fälligkeitsdatum}`) und nach 1, 3, 7 und 21 Tagen erneut
vorgelegt; nach vier richtigen Wiederholungen fällt sie heraus. Auf der Startseite erscheint
dafür eine rote Karte, sobald etwas fällig ist. Fragen, die es im Inhalt nicht mehr gibt,
werden beim Aufräumen entfernt – Fragetexte zu ändern heißt also, dass die Merkliste
für diese Frage neu beginnt.

**Feedback:** Der Bereich im Profil baut aus Art, Text und Kontext eine vorbereitete
GitHub-Meldung (`issues/new?labels=…&title=…&body=…`) und öffnet sie. Mitgesendet werden
eine anonyme Nutzerkennung, der Anzeigename (falls gesetzt), Stand, Design, Fortschritt
und die zuletzt geöffnete Lektion. Es gibt bewusst **keinen Zugangsschlüssel in der App**:
Das Projekt ist öffentlich, ein Schlüssel wäre für jeden lesbar. Wer ohne GitHub-Konto
senden können soll, braucht einen kleinen Vermittler-Dienst, der den Schlüssel geheim hält.

## 4. Nach jeder Änderung prüfen
1. `index.html` im Browser öffnen, Konsole auf Fehler ansehen.
2. Die neue Übung einmal vollständig durchspielen, auch die Ergebnisseite.
3. Fenster auf 320 px Breite ziehen: nichts wird abgeschnitten, nichts scrollt waagerecht.
4. Die Versionsnummer in `sw.js` erhöhen (`const V='lernapp-v…'`), sonst laden
   installierte Geräte die alte Fassung weiter.
5. Änderungen in `LIES-MICH.txt` notieren.
