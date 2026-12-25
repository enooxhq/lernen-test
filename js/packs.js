// Fertige Lernpakete. Profile: q = Quali, r = Realschule 9, k = Kinderpflege
// Kurzformen: K Karteikarte, M Auswahl (erste Antwort ist richtig), I Eingabe, G Rechenaufgabe mit immer neuen Zahlen, A offene Aufgabe
const K=(q,a,ex='')=>({type:'card',q,a,ex});
const M=(q,o,ex)=>({type:'mc',q,a:o[0],opts:o,ex});
const I=(q,a,ex)=>({type:'input',q,a:[].concat(a)[0],alt:[].concat(a),ex});
const G=g=>({type:'gen',g});
const A=(q,a,ex='')=>({type:'task',q,a,ex});
const T=(id,kinds,subject,title,summary,simple,example,items)=>({id:'p-'+id,kind:'pack',kinds,subject,title,summary,simple,example,items:items.map((x,i)=>({...x,id:`p-${id}-${i}`}))});

export const PACKS=[
T('prozent','qrk','Mathe','Prozentrechnung',
['Prozent heißt „von hundert“. 1 % ist ein Hundertstel.','Grundwert = das Ganze (100 %). Prozentwert = der Teil. Prozentsatz = die Zahl mit %.','Sicherer Weg: Erst 1 % ausrechnen (durch 100), dann mal nehmen.'],
['Stell dir 100 Gummibärchen vor. 20 % davon sind 20 Stück. Hast du 200 Gummibärchen, sind 20 % doppelt so viele: 40 Stück.','Rechne immer über 1 %: Teile das Ganze durch 100. Jetzt weißt du, was 1 % ist. Nimm das mal die Prozentzahl. Fertig.','Merke dir einfache Werte: 50 % ist die Hälfte. 25 % ist ein Viertel. 10 % ist ein Zehntel. Damit kannst du dein Ergebnis prüfen.'],
'Eine Jacke kostet 80 €. Es gibt 25 % Rabatt. 1 % sind 0,80 €. 25 % sind 20 €. Die Jacke kostet jetzt 60 €.',
[K('Was ist der Grundwert?','Das Ganze. Er entspricht immer 100 %.'),K('Was ist der Prozentwert?','Der Teil vom Ganzen, zum Beispiel 20 € von 80 €.'),M('Wie rechnest du 1 % aus?',['Das Ganze durch 100 teilen','Das Ganze durch 10 teilen','Das Ganze mal 100 nehmen'],'Prozent heißt „von hundert“. Deshalb teilst du durch 100.'),G('pw'),G('ps'),G('gw'),G('rabatt'),M('Was ist 50 % von etwas?',['Die Hälfte','Ein Viertel','Das Doppelte'],'100 % ist alles. 50 % ist genau die Hälfte davon.')]),

T('zins','q','Mathe','Zinsrechnung',
['Zinsen sind Geld, das du fürs Sparen bekommst oder fürs Leihen zahlst.','Zinsrechnung ist Prozentrechnung mit Geld: Kapital = Grundwert, Zinsen = Prozentwert, Zinssatz = Prozentsatz.','Jahreszinsen = Kapital · Zinssatz : 100. Für Monate: mal Anzahl der Monate, geteilt durch 12.'],
['Du leihst der Bank dein Geld. Als Dankeschön bekommst du etwas dazu. Das sind Zinsen.','Rechne erst die Zinsen für ein ganzes Jahr aus. Brauchst du nur 6 Monate, nimmst du die Hälfte.','In der Schule hat ein Jahr 360 Tage und jeder Monat 30 Tage. Das macht das Rechnen leichter.'],
'Du sparst 500 € zu 2 %. 1 % sind 5 €. 2 % sind 10 €. Nach einem Jahr bekommst du 10 € Zinsen.',
[K('Was ist das Kapital?','Das Geld, das du sparst oder leihst.'),K('Was ist der Zinssatz?','Die Prozentzahl, zum Beispiel 3 %.'),G('zins'),G('zinsmonat'),M('Wie viele Tage hat ein Zinsjahr in der Schule?',['360','365','300'],'Man rechnet mit 12 Monaten zu je 30 Tagen. Das sind 360 Tage.')]),

T('gleichung','qr','Mathe','Gleichungen lösen',
['Eine Gleichung ist wie eine Waage. Beide Seiten sind gleich schwer.','Was du links machst, machst du auch rechts.','Ziel: x steht am Ende allein.'],
['Stell dir eine Waage vor. Nimmst du links 3 weg, kippt sie. Also nimmst du rechts auch 3 weg.','Mach immer das Gegenteil: Aus + wird −. Aus · wird :. So wird x frei.','Reihenfolge: 1. Klammern weg. 2. Zusammenfassen. 3. Alle x auf eine Seite. 4. Zahlen auf die andere Seite. 5. Durch die Zahl vor x teilen.'],
'2x + 6 = 14. Erst minus 6: 2x = 8. Dann durch 2: x = 4. Probe: 2 · 4 + 6 = 14. Stimmt!',
[M('Was machst du bei x + 5 = 12 zuerst?',['Auf beiden Seiten minus 5','Auf beiden Seiten plus 5','Auf beiden Seiten mal 5'],'Das Gegenteil von + 5 ist − 5.'),K('Was ist eine Probe?','Du setzt dein x in die Gleichung ein und schaust, ob beide Seiten gleich sind.'),G('gl1'),G('gl2'),G('gl3'),M('Was ist 3 · (x + 2)?',['3x + 6','3x + 2','x + 6'],'Die 3 wird mit allem in der Klammer mal genommen.')]),

T('pythagoras','qr','Mathe','Satz des Pythagoras',
['Gilt nur in Dreiecken mit einem rechten Winkel (90°).','a² + b² = c². c ist die längste Seite, die Hypotenuse.','Die Hypotenuse liegt gegenüber vom rechten Winkel.'],
['Die zwei kurzen Seiten bilden die Ecke. Nimm jede mal sich selbst und zähl beides zusammen. Dann ziehst du die Wurzel. Das ist die lange Seite.','Suchst du die lange Seite, rechnest du plus. Suchst du eine kurze Seite, rechnest du minus.','Denk an eine Leiter an der Wand: Boden und Wand sind die kurzen Seiten. Die Leiter ist die lange Seite.'],
'Kurze Seiten 3 cm und 4 cm. 3 · 3 = 9. 4 · 4 = 16. 9 + 16 = 25. Die Wurzel aus 25 ist 5. Die lange Seite ist 5 cm.',
[K('Wie heißt die längste Seite im rechtwinkligen Dreieck?','Hypotenuse'),K('Wie heißen die zwei kurzen Seiten?','Katheten'),M('Wann darfst du den Satz des Pythagoras benutzen?',['Nur bei einem rechten Winkel','In jedem Dreieck','Nur wenn alle Seiten gleich sind'],'Ohne rechten Winkel gilt die Formel nicht.'),G('pyc'),G('pya'),M('Du suchst eine kurze Seite a. Was rechnest du?',['a² = c² − b²','a² = c² + b²','a = c − b'],'Die lange Seite ist schon bekannt. Du ziehst die andere kurze Seite ab.')]),

T('flaechen','qrk','Mathe','Flächen und Umfang',
['Umfang = einmal außen herum. Einheit: cm oder m.','Fläche = der Platz innen. Einheit: cm² oder m².','Rechteck: a · b. Dreieck: Grundseite · Höhe : 2. Kreis: π · r².'],
['Umfang ist der Zaun um den Garten. Fläche ist der Rasen im Garten.','Ein Dreieck ist ein halbes Rechteck. Darum teilst du am Ende durch 2.','Beim Kreis ist der Radius r der Weg von der Mitte zum Rand. Der Durchmesser d geht ganz durch: d = 2 · r.'],
'Ein Zimmer ist 4 m lang und 3 m breit. Fläche: 4 · 3 = 12 m². Umfang: 4 + 3 + 4 + 3 = 14 m.',
[G('rfl'),G('rum'),G('dfl'),G('kfl'),G('kum'),K('Was ist der Unterschied zwischen Radius und Durchmesser?','Der Radius geht von der Mitte zum Rand. Der Durchmesser ist doppelt so lang.'),M('Du willst einen Zaun bauen. Was brauchst du?',['Den Umfang','Die Fläche','Das Volumen'],'Der Zaun geht einmal außen herum. Das ist der Umfang.')]),

T('koerper','qr','Mathe','Körper und Volumen',
['Volumen = wie viel in einen Körper hineinpasst. Einheit: cm³, m³ oder Liter.','Gerade Körper: Grundfläche · Höhe.','Spitze Körper (Pyramide, Kegel): Grundfläche · Höhe : 3.'],
['Stell dir vor, du füllst Wasser hinein. Wie viel passt rein? Das ist das Volumen.','Erst den Boden ausrechnen. Dann mal die Höhe nehmen. Hat der Körper eine Spitze, teilst du noch durch 3.','1 Liter ist genau ein Würfel mit 10 cm Kantenlänge. Das sind 1000 cm³.'],
'Eine Kiste ist 5 cm lang, 4 cm breit und 3 cm hoch. 5 · 4 · 3 = 60 cm³.',
[G('quader'),G('zyl'),G('pyr'),M('Wie viele cm³ sind 1 Liter?',['1000','100','10'],'10 · 10 · 10 = 1000.'),M('Warum teilst du bei der Pyramide durch 3?',['Weil sie eine Spitze hat','Weil sie drei Ecken hat','Weil sie drei Seiten hat'],'Eine Pyramide passt genau dreimal in den Quader mit gleichem Boden und gleicher Höhe.')]),

T('dreisatz','qrk','Mathe','Dreisatz',
['Mit dem Dreisatz rechnest du von einer Menge auf eine andere um.','Drei Schritte: bekannt → auf 1 → auf die gesuchte Menge.','Je mehr, desto mehr: erst teilen, dann mal. Je mehr, desto weniger: erst mal, dann teilen.'],
['Rechne immer zuerst auf 1 Stück herunter. Von 1 kommst du überall hin.','Frag dich: Wird es mehr oder weniger? Mehr Brötchen kosten mehr Geld. Aber mehr Helfer brauchen weniger Zeit.','Schreib es untereinander: links die Stückzahl, rechts der Preis. Was du links machst, machst du auch rechts.'],
'3 Brötchen kosten 1,50 €. 1 Brötchen kostet 0,50 €. 5 Brötchen kosten 2,50 €.',
[G('ds1'),G('ds2'),G('rezept'),M('4 Helfer brauchen 6 Stunden. Wie lange brauchen 8 Helfer?',['3 Stunden','12 Stunden','6 Stunden'],'Doppelt so viele Helfer brauchen halb so lange.'),K('Was ist der wichtigste Schritt beim Dreisatz?','Auf 1 herunterrechnen.')]),

T('brueche','qrk','Mathe','Brüche und Kommazahlen',
['Oben steht der Zähler, unten der Nenner.','Plus und minus geht nur mit gleichem Nenner.','Mal: oben mal oben, unten mal unten. Geteilt: mit dem Kehrbruch mal nehmen.'],
['Der Nenner sagt, in wie viele Stücke die Pizza geschnitten ist. Der Zähler sagt, wie viele Stücke du hast.','Bei plus müssen die Stücke gleich groß sein. Darum brauchst du unten die gleiche Zahl.','Aus einem Bruch wird eine Kommazahl, wenn du oben durch unten teilst: 3 : 4 = 0,75.'],
'1/2 + 1/4: Mach aus 1/2 erst 2/4. Dann 2/4 + 1/4 = 3/4.',
[G('bradd'),G('brmal'),G('brdez'),M('Was ist 1/2 geteilt durch 1/4?',['2','1/8','1/2'],'Kehrbruch: 1/2 · 4/1 = 4/2 = 2.'),K('Was ist der Nenner?','Die Zahl unten im Bruch. Sie sagt, in wie viele Teile geteilt wird.')]),

T('potenz','q','Mathe','Zehnerpotenzen und große Zahlen',
['10³ heißt 10 · 10 · 10 = 1000. Die kleine Zahl sagt die Anzahl der Nullen.','Große Zahlen schreibt man kurz: 4 500 000 = 4,5 · 10⁶.','Kleine Zahlen haben ein Minus: 0,001 = 10⁻³.'],
['Die Hochzahl ist ein Zähler für Nullen. 10⁶ hat 6 Nullen: eine Million.','Schieb das Komma. Nach links schieben: Hochzahl plus. Nach rechts schieben: Hochzahl minus.','Vorne steht immer eine Zahl von 1 bis unter 10. Also 4,5 und nicht 45.'],
'32 000 = 3,2 · 10⁴. Das Komma ist 4 Stellen nach links gewandert.',
[G('zp'),M('Wie schreibt man 1 000 000?',['10⁶','10⁵','6¹⁰'],'Die Zahl hat 6 Nullen.'),M('Was ist 10⁻²?',['0,01','−100','0,001'],'Minus in der Hochzahl heißt: kleine Zahl. 1 : 100 = 0,01.'),M('Wie viel ist eine Milliarde?',['10⁹','10⁶','10¹²'],'Eine Milliarde hat 9 Nullen.')]),

T('funktion','qr','Mathe','Lineare Funktionen',
['Eine lineare Funktion ist eine gerade Linie: y = m · x + t.','m ist die Steigung: wie steil die Linie ist.','t ist der Startwert: wo die Linie die y-Achse trifft.'],
['Denk an ein Taxi. t ist die Grundgebühr. m ist der Preis pro Kilometer.','Steigung heißt: Geh 1 nach rechts. Wie viel gehst du hoch? Das ist m. Gehst du runter, ist m negativ.','Zeichnen: Punkt bei t auf der y-Achse machen. Von dort 1 nach rechts und m nach oben. Punkte verbinden.'],
'Taxi: 4 € Grundgebühr, 2 € pro km. y = 2x + 4. Bei 5 km: 2 · 5 + 4 = 14 €.',
[G('lf'),G('lfx'),M('Was ist t bei y = 3x + 5?',['5','3','8'],'t ist die Zahl ohne x.'),M('Was ist m bei y = −2x + 1?',['−2','1','2'],'m steht direkt vor dem x. Das Minus gehört dazu.'),K('Was bedeutet eine negative Steigung?','Die Linie fällt von links nach rechts.')]),

T('lgs','r','Mathe','Lineare Gleichungssysteme',
['Zwei Gleichungen, zwei Unbekannte: x und y.','Die Lösung muss in beiden Gleichungen stimmen.','Drei Wege: Einsetzen, Gleichsetzen, Addieren.'],
['Zwei Rätsel mit denselben zwei Zahlen. Du suchst das Zahlenpaar, das beide Rätsel löst.','Addieren: Zähl beide Gleichungen zusammen, sodass y verschwindet. Dann bleibt nur x übrig.','Im Bild sind es zwei Linien. Die Lösung ist der Punkt, an dem sie sich kreuzen.'],
'x + y = 10 und x − y = 4. Zusammen: 2x = 14, also x = 7. Dann ist y = 3.',
[G('lgsx'),G('lgsy'),M('Zwei Linien sind parallel und verschieden. Wie viele Lösungen gibt es?',['Keine','Genau eine','Unendlich viele'],'Parallele Linien treffen sich nie.'),K('Was ist das Einsetzungsverfahren?','Du löst eine Gleichung nach x oder y auf und setzt das in die andere ein.')]),

T('quadrat','r','Mathe','Wurzeln und quadratische Gleichungen',
['Die Wurzel ist das Gegenteil vom Quadrat: √25 = 5, weil 5 · 5 = 25.','x² = 25 hat zwei Lösungen: 5 und −5.','x² = −4 hat keine Lösung in den reellen Zahlen.'],
['Frag dich: Welche Zahl mal sich selbst ergibt das?','Minus mal minus ist plus. Darum geht auch die negative Zahl: (−5) · (−5) = 25.','Mach x² erst allein. Dann ziehst du auf beiden Seiten die Wurzel. Denk an plus und minus.'],
'x² − 9 = 0. Plus 9: x² = 9. Wurzel: x = 3 oder x = −3.',
[G('wurzel'),G('xq'),M('Wie viele Lösungen hat x² = 0?',['Eine','Zwei','Keine'],'Nur 0 · 0 ergibt 0.'),M('Wie viele Lösungen hat x² = −9?',['Keine','Eine','Zwei'],'Eine Zahl mal sich selbst ist nie negativ.')]),

T('dass','qrk','Deutsch','das oder dass',
['„das“ mit einem s: Du kannst „dieses“, „jenes“ oder „welches“ einsetzen.','„dass“ mit zwei s: Ersetzen geht nicht. Es leitet einen Nebensatz ein.','Vor „dass“ steht meistens ein Komma.'],
['Mach den Test: Setz „welches“ oder „dieses“ ein. Klingt es richtig? Dann nur ein s.','Nach Wörtern wie denken, glauben, hoffen, wissen und sagen kommt oft „dass“.','Das kleine „das“ zeigt auf etwas: das Auto, das ich sehe. Das lange „dass“ zeigt auf nichts. Es verbindet nur.'],
'„Ich hoffe, dass du kommst.“ – „welches du kommst“ klingt falsch. Also dass mit zwei s.',
[M('Ich glaube, ___ es regnet.',['dass','das'],'„Ich glaube, welches es regnet“ geht nicht. Also „dass“.'),M('Das Buch, ___ ich lese, ist spannend.',['das','dass'],'„Das Buch, welches ich lese“ passt. Also „das“.'),M('___ ist mein Fahrrad.',['Das','Dass'],'„Dieses ist mein Fahrrad“ passt. Also „das“.'),M('Sie sagt, ___ sie krank ist.',['dass','das'],'Nach „sagen“ kommt oft „dass“. „Welches“ passt nicht.'),M('Das Kind, ___ dort spielt, heißt Ben.',['das','dass'],'„Das Kind, welches dort spielt“ passt.'),M('Es ist schön, ___ du da bist.',['dass','das'],'„Welches du da bist“ passt nicht.'),K('Mit welchem Test findest du „das“ mit einem s?','Mit dem Ersatz-Test: „dieses“, „jenes“ oder „welches“ einsetzen.')]),

T('komma','qrk','Deutsch','Kommas richtig setzen',
['Komma bei Aufzählungen. Aber nicht vor „und“ oder „oder“ in der Aufzählung.','Komma zwischen Hauptsatz und Nebensatz: vor weil, dass, wenn, obwohl, damit …','Komma vor aber, sondern und denn.'],
['Such die gebeugten Verben (Tun-Wörter). Gibt es zwei im Satz? Dann ist dazwischen oft ein Komma.','Im Nebensatz steht das Verb ganz hinten: „…, weil ich müde bin.“ Vor dem Wort „weil“ kommt das Komma.','Liste im Laden: Milch, Brot, Käse und Eier. Zwischen den Dingen Komma, vor „und“ nicht.'],
'„Ich bleibe zu Hause, weil ich krank bin.“ Das Komma steht vor „weil“.',
[M('Welcher Satz ist richtig?',['Ich komme, wenn ich Zeit habe.','Ich komme wenn ich Zeit habe.','Ich komme wenn, ich Zeit habe.'],'Vor „wenn“ beginnt ein Nebensatz. Dort steht das Komma.'),M('Welcher Satz ist richtig?',['Ich kaufe Äpfel, Birnen und Brot.','Ich kaufe Äpfel, Birnen, und Brot.','Ich kaufe Äpfel Birnen und Brot.'],'Vor „und“ in einer Aufzählung steht kein Komma.'),M('Wo fehlt das Komma? „Er ist klein aber stark.“',['vor „aber“','nach „aber“','nirgends'],'Vor „aber“ steht immer ein Komma, wenn es einen Gegensatz zeigt.'),M('Welcher Satz ist richtig?',['Obwohl es regnet, gehen wir raus.','Obwohl es regnet gehen wir raus.','Obwohl, es regnet gehen wir raus.'],'Der Nebensatz steht vorne. Das Komma kommt an sein Ende.'),K('Nenne vier Wörter, die einen Nebensatz einleiten.','Zum Beispiel: weil, dass, wenn, obwohl.'),K('Wo steht das Verb im Nebensatz?','Am Ende.')]),

T('gross','qrk','Deutsch','Groß- und Kleinschreibung',
['Nomen (Namenwörter) schreibt man groß.','Auch Verben und Adjektive werden groß, wenn sie zu Nomen werden: das Lesen, etwas Schönes.','Signalwörter: der, die, das, ein, beim, zum, vom, etwas, nichts, viel.'],
['Kannst du „der, die oder das“ davor setzen? Dann schreib es groß.','Wörter mit -ung, -heit, -keit, -schaft, -nis und -tum am Ende sind immer Nomen. Also groß.','Pass auf bei „beim“ und „zum“. Darin steckt „dem“: beim Laufen = bei dem Laufen. Also groß.'],
'„Beim Essen spricht man nicht.“ In „beim“ steckt „dem“. Darum schreibst du „Essen“ groß.',
[M('Beim ___ höre ich Musik.',['Lernen','lernen'],'„beim“ heißt „bei dem“. Danach schreibst du groß.'),M('Ich möchte heute ___.',['schwimmen','Schwimmen'],'Hier ist es ein normales Verb. Also klein.'),M('Ich wünsche dir alles ___.',['Gute','gute'],'Nach „alles“ wird das Adjektiv zum Nomen.'),M('Das ist etwas ___.',['Besonderes','besonderes'],'Nach „etwas“ schreibst du groß.'),M('Welche Endung zeigt immer ein Nomen?',['-ung','-ig','-lich'],'Wörter auf -ung sind Nomen: die Zeitung.'),M('Wir treffen uns ___.',['heute Abend','Heute abend','heute abend'],'„heute“ klein, „Abend“ groß.')]),

T('zeiten','qr','Deutsch','Zeitformen',
['Präsens = jetzt: ich gehe. Präteritum = Vergangenheit beim Schreiben: ich ging.','Perfekt = Vergangenheit beim Sprechen: ich bin gegangen. Plusquamperfekt = davor: ich war gegangen.','Futur I = Zukunft: ich werde gehen.'],
['Stell dir eine Linie vor: ganz links Plusquamperfekt, dann Präteritum und Perfekt, in der Mitte Präsens, rechts Futur.','Perfekt braucht zwei Teile: haben oder sein + Partizip. „Ich habe gegessen.“','Plusquamperfekt = hatte oder war + Partizip. Es war noch früher: „Nachdem ich gegessen hatte, ging ich.“'],
'„Nachdem sie gelernt hatte, schrieb sie eine gute Note.“ Erst lernen (Plusquamperfekt), dann Note (Präteritum).',
[M('Welche Zeit ist das? „Ich bin gelaufen.“',['Perfekt','Präteritum','Futur I'],'„bin“ + „gelaufen“: zwei Teile. Das ist Perfekt.'),M('Welche Zeit ist das? „Sie schrieb einen Brief.“',['Präteritum','Präsens','Perfekt'],'„schrieb“ ist ein einzelnes Verb in der Vergangenheit.'),M('Welche Zeit ist das? „Er hatte geschlafen.“',['Plusquamperfekt','Perfekt','Präteritum'],'„hatte“ + Partizip ist Plusquamperfekt.'),I('Setze ins Präteritum: ich gehe → ich ___','ging','gehen, ging, gegangen. Das musst du auswendig lernen.'),I('Setze ins Präteritum: wir sind → wir ___','waren','sein, war, gewesen.'),I('Setze ins Perfekt: ich esse → ich habe ___','gegessen','essen, aß, gegessen.')]),

T('argument','qr','Deutsch','Argumentieren und Erörtern',
['Ein gutes Argument hat drei Teile: Behauptung, Begründung, Beispiel.','Aufbau: Einleitung, Hauptteil, Schluss.','Das stärkste Argument kommt meistens zum Schluss des Hauptteils.'],
['Drei B: Behauptung (Was meinst du?), Begründung (Warum?), Beispiel (Zeig es!).','Tu so, als willst du deine Eltern überzeugen. „Ich will länger wegbleiben“ reicht nicht. Du brauchst ein „weil“ und ein Beispiel.','Einleitung: Worum geht es? Hauptteil: deine Argumente. Schluss: deine Meinung in ein bis zwei Sätzen.'],
'Handys im Unterricht helfen beim Lernen (Behauptung), weil man schnell nachschlagen kann (Begründung). Zum Beispiel findet man im Englischunterricht sofort eine Vokabel (Beispiel).',
[K('Was sind die drei B?','Behauptung, Begründung, Beispiel'),M('„… weil Bewegung gesund ist.“ Was ist das?',['Begründung','Behauptung','Beispiel'],'„weil“ zeigt eine Begründung.'),M('Was gehört in den Schluss?',['Deine eigene Meinung','Ein neues Argument','Eine lange Geschichte'],'Im Schluss kommt nichts ganz Neues mehr.'),M('„Mein Bruder fährt zum Beispiel jeden Tag Rad.“ Was ist das?',['Beispiel','Begründung','Behauptung'],'„zum Beispiel“ verrät es.'),A('Schreibe ein Argument für längere Pausen. Benutze die drei B.','Behauptung: Die Pausen sollten länger sein. Begründung: weil man sich dann besser erholt. Beispiel: Nach einer langen Pause kann ich mich zum Beispiel in Mathe besser konzentrieren.')]),

T('text','qr','Deutsch','Texte verstehen und zusammenfassen',
['Erst Überschrift und Bilder ansehen. Dann einmal ganz lesen.','W-Fragen beantworten: Wer? Was? Wann? Wo? Warum? Wie?','Zusammenfassung: Präsens, eigene Worte, keine Meinung, keine wörtliche Rede.'],
['Lies Absatz für Absatz. Gib jedem Absatz eine kurze Überschrift. Diese Überschriften sind schon deine Zusammenfassung.','Stell dir vor, du erzählst den Text in 30 Sekunden einer Freundin. Nur das Wichtigste.','Fragen zum Text: Unterstreiche das wichtigste Wort in der Frage. Such es im Text. Die Antwort steht meistens in der Nähe.'],
'Text: Eine Klasse sammelt im Park Müll. Zusammenfassung: „Der Text handelt von einer Klasse, die in einem Park Müll sammelt.“',
[M('In welcher Zeit schreibst du eine Zusammenfassung?',['Präsens','Präteritum','Futur'],'Zusammenfassungen stehen in der Gegenwart.'),M('Was gehört NICHT in eine Zusammenfassung?',['Deine Meinung','Das Thema','Die wichtigsten Ereignisse'],'Du gibst nur wieder, was im Text steht.'),K('Nenne die W-Fragen.','Wer? Was? Wann? Wo? Warum? Wie?'),K('Was gehört in den ersten Satz einer Inhaltsangabe?','Titel, Autor, Textart und Thema.')]),

T('stil','qr','Deutsch','Sprachliche Mittel',
['Vergleich: mit „wie“ – stark wie ein Bär.','Metapher: ein Bild ohne „wie“ – ein Meer aus Blumen.','Personifikation: Dinge tun, was sonst Menschen tun – der Wind flüstert.'],
['Such das Wort „wie“. Ist es da und vergleicht etwas? Dann ist es ein Vergleich. Fehlt es, ist es oft eine Metapher.','Alliteration: Mehrere Wörter fangen gleich an. „Milch macht müde Männer munter.“','Übertreibung heißt Hyperbel: „Ich habe dir das schon tausendmal gesagt.“'],
'„Die Sonne lacht.“ Die Sonne hat keinen Mund. Sie tut etwas Menschliches. Das ist eine Personifikation.',
[M('„Er ist schnell wie der Blitz.“',['Vergleich','Metapher','Personifikation'],'Das Wort „wie“ zeigt den Vergleich.'),M('„Die Bäume tanzen im Wind.“',['Personifikation','Vergleich','Alliteration'],'Tanzen ist etwas Menschliches.'),M('„Fischers Fritz fischt frische Fische.“',['Alliteration','Metapher','Hyperbel'],'Alle Wörter fangen mit F an.'),M('„Ich sterbe vor Hunger.“',['Hyperbel (Übertreibung)','Vergleich','Personifikation'],'Das ist stark übertrieben.'),M('„Du bist mein Sonnenschein.“',['Metapher','Vergleich','Alliteration'],'Ein Bild ohne „wie“.')]),

T('faelle','qr','Deutsch','Satzglieder und die vier Fälle',
['Nominativ: Wer oder was? Genitiv: Wessen?','Dativ: Wem? Akkusativ: Wen oder was?','Subjekt steht im Nominativ. Das Prädikat ist das Verb.'],
['Such zuerst das Verb. Dann frag: Wer macht das? Das ist das Subjekt.','Mach den Umstell-Test: Was zusammen wandert, ist ein Satzglied. „Heute | esse | ich | einen Apfel.“','Denk an ein Geschenk: Ich (wer?) schenke dir (wem?) ein Buch (wen oder was?).'],
'„Der Hund gibt dem Kind den Ball.“ Wer? der Hund. Wem? dem Kind. Wen oder was? den Ball.',
[M('Mit welcher Frage findest du den Dativ?',['Wem?','Wen oder was?','Wessen?'],'Dativ = Wem?'),M('„Ich sehe den Mann.“ Welcher Fall ist „den Mann“?',['Akkusativ','Dativ','Nominativ'],'Wen sehe ich? Den Mann. Also Akkusativ.'),M('„Das Auto des Lehrers“: Welcher Fall ist „des Lehrers“?',['Genitiv','Dativ','Akkusativ'],'Wessen Auto? Des Lehrers.'),M('„Morgen fährt meine Oma nach Berlin.“ Was ist das Subjekt?',['meine Oma','Morgen','nach Berlin'],'Wer fährt? Meine Oma.'),K('Nenne die vier Fälle mit ihrer Frage.','Nominativ: Wer oder was? Genitiv: Wessen? Dativ: Wem? Akkusativ: Wen oder was?')]),

T('epresent','qr','Englisch','Simple Present und Present Progressive',
['Simple Present: immer, oft, jeden Tag. „I play tennis.“','Present Progressive: gerade jetzt. am/is/are + Verb + -ing. „I am playing.“','he, she, it – das s muss mit!'],
['Frag dich: Passiert es genau jetzt? Dann -ing. Passiert es immer wieder? Dann ohne -ing.','Signalwörter: always, often, every day = Simple Present. now, at the moment, look! = Progressive.','Stell dir ein Foto vor. Was machen die Leute auf dem Foto? They are laughing. Alles auf dem Foto hat -ing.'],
'„She drinks tea every morning.“ (jeden Morgen) „She is drinking tea now.“ (jetzt gerade)',
[M('She ___ to school every day.',['goes','go','is going'],'every day = immer wieder. Bei „she“ kommt ein s oder es dazu.'),M('Look! The dog ___.',['is running','runs','run'],'„Look!“ heißt: Es passiert jetzt.'),I('He (play) ___ football every Friday.','plays','he, she, it – das s muss mit.'),I('They (watch) ___ TV now.',['are watching',"'re watching"],'now = jetzt. Also are + watching.'),M('___ you like pizza?',['Do','Are','Does'],'Fragen im Simple Present mit „you“ beginnen mit Do.'),M('He ___ like fish.',["doesn't","don't","isn't"],'Bei he, she, it heißt es doesn’t.')]),

T('epast','qr','Englisch','Simple Past und Present Perfect',
['Simple Past: vorbei, mit Zeitpunkt. „I saw him yesterday.“','Present Perfect: have/has + 3. Form. Es hat noch mit jetzt zu tun. „I have lost my key.“','yesterday, last week, ago, in 2020 = Simple Past. ever, never, just, already, yet, since, for = oft Present Perfect.'],
['Weißt du, wann es war? Dann Simple Past. Ist egal, wann es war? Dann Present Perfect.','Simple Past ist eine geschlossene Tür. Present Perfect ist eine Tür, die noch offen ist.','Fragen im Simple Past: Did you …? Danach steht das Verb in der Grundform.'],
'„I went to London in 2024.“ (Zeitpunkt) „I have been to London.“ (irgendwann schon mal)',
[M('I ___ my homework yesterday.',['did','have done','do'],'yesterday ist ein fester Zeitpunkt. Also Simple Past.'),M('Have you ever ___ sushi?',['eaten','ate','eat'],'have + 3. Form: eat, ate, eaten.'),I('Simple Past von „go“: ___','went','go, went, gone'),I('Simple Past von „buy“: ___','bought','buy, bought, bought'),I('3. Form von „write“: write, wrote, ___','written','write, wrote, written'),I('3. Form von „see“: see, saw, ___','seen','see, saw, seen'),M('Did you ___ the film?',['see','saw','seen'],'Nach „did“ steht die Grundform.'),M('I have lived here ___ 2020.',['since','for','ago'],'since + Zeitpunkt. for + Zeitraum.')]),

T('eif','qr','Englisch','If-Sätze',
['Typ 1 (gut möglich): If + Simple Present, will + Verb.','Typ 2 (nur vorgestellt): If + Simple Past, would + Verb.','Merksatz: In den if-Teil gehört kein will und kein would.'],
['Typ 1: Es kann echt passieren. If it rains, I will stay at home.','Typ 2: Du träumst nur. If I had a million euros, I would buy a house.','Zwei Paare zum Merken: Present + will. Past + would.'],
'„If I win, I will be happy.“ kann passieren. „If I were a bird, I would fly.“ ist nur ein Traum.',
[M('If it rains, we ___ at home.',['will stay','would stay','stayed'],'Im if-Teil steht Present (rains). Also will.'),M('If I ___ rich, I would travel.',['were','am','will be'],'Hier steht „would“. Also Past im if-Teil.'),M('If you learn, you ___ the test.',['will pass','would pass','passed'],'Present + will.'),M('What would you do if you ___ a dog?',['had','have','will have'],'would + Past.'),K('Wie baut man If-Sätze Typ 1?','If + Simple Present, will + Verb')]),

T('efragen','qr','Englisch','Fragen und wichtige Wörter',
['who = wer, what = was, where = wo, when = wann, why = warum, how = wie.','Vorsicht: who heißt „wer“, where heißt „wo“.','Aufbau: Fragewort + do/does/did + Person + Verb.'],
['who und wo klingen ähnlich, sind aber verschieden. who = wer. where = wo.','Baue Fragen wie mit Bausteinen: Where | do | you | live?','Beim Schreiben hilft: although = obwohl, because = weil, however = jedoch, for example = zum Beispiel.'],
'„Where do you live?“ Das heißt: Wo wohnst du? „Who are you?“ Das heißt: Wer bist du?',
[I('Was heißt „warum“ auf Englisch?','why','why = warum'),I('Was heißt „wer“ auf Englisch?','who','who = wer. Nicht verwechseln mit where = wo.'),M('___ did you go? – To Berlin.',['Where','Who','When'],'Die Antwort ist ein Ort. Also where.'),M('Was heißt „although“?',['obwohl','außerdem','deshalb'],'although = obwohl'),M('Was heißt „I would like to …“?',['Ich möchte gern …','Ich mag …','Ich wollte …'],'would like = möchte gern'),A('Schreibe drei Sätze über dich auf Englisch: Name, Alter, Hobby.','My name is … I am … years old. In my free time I like …')]),

T('epassive','r','Englisch','Passiv',
['Passiv: Es ist wichtig, was passiert. Nicht, wer es macht.','Bau: be + 3. Form. „The car is washed.“','Vergangenheit: was/were + 3. Form. „The car was washed.“'],
['Aktiv: Tom washes the car. Passiv: The car is washed (by Tom). Das Ding steht jetzt vorne.','Zwei Teile merken: eine Form von be und die 3. Form.','Wer es macht, kommt mit „by“ dazu. Oft lässt man es weg.'],
'„English is spoken in many countries.“ Das heißt: Englisch wird in vielen Ländern gesprochen.',
[M('The house ___ in 1990.',['was built','built','is built'],'1990 ist vorbei: was + 3. Form.'),M('Football ___ all over the world.',['is played','plays','played is'],'is + 3. Form.'),M('Was heißt „by“ im Passiv?',['von','für','mit'],'by Tom = von Tom'),I('The letters (write) were ___ by Anna.','written','write, wrote, written')]),

T('strom','qr','Natur und Technik','Elektrischer Strom',
['Spannung U: der Antrieb, in Volt (V).','Stromstärke I: wie viel Strom fließt, in Ampere (A).','Widerstand R: wie stark gebremst wird, in Ohm (Ω). Formel: U = R · I.'],
['Denk an einen Wasserschlauch. Spannung ist der Wasserdruck. Stromstärke ist die Wassermenge. Widerstand ist ein Knick im Schlauch.','Strom fließt nur im geschlossenen Kreis. Ist der Schalter offen, ist die Brücke hochgeklappt.','Reihenschaltung: Geht eine Lampe kaputt, sind alle aus. Parallelschaltung: Die anderen leuchten weiter.'],
'Eine Lampe hat 20 Ω. Es fließen 0,5 A. Spannung: 20 · 0,5 = 10 V.',
[G('ohmu'),G('ohmi'),K('In welcher Einheit misst man die Spannung?','In Volt (V)'),K('In welcher Einheit misst man die Stromstärke?','In Ampere (A)'),M('Eine Lampe geht kaputt, die andere leuchtet weiter. Welche Schaltung?',['Parallelschaltung','Reihenschaltung','Kurzschluss'],'Bei der Parallelschaltung hat jede Lampe ihren eigenen Weg.'),M('Welcher Stoff leitet Strom gut?',['Kupfer','Gummi','Holz'],'Metalle leiten Strom gut.')]),

T('atom','qr','Natur und Technik','Atome und Stoffe',
['Alles besteht aus winzigen Teilchen: Atomen.','Im Kern: Protonen (+) und Neutronen (neutral). In der Hülle: Elektronen (−).','Verbinden sich Atome, entsteht ein Molekül, zum Beispiel Wasser: H₂O.'],
['Atome sind wie Legosteine. Aus wenigen Sorten kann man alles bauen.','Protonen sind positiv. Merkhilfe: P wie Plus.','H₂O heißt: 2 Wasserstoff-Atome und 1 Sauerstoff-Atom.'],
'CO₂ besteht aus 1 Kohlenstoff-Atom und 2 Sauerstoff-Atomen.',
[M('Welche Ladung hat ein Proton?',['positiv','negativ','keine'],'P wie Plus.'),M('Welche Ladung hat ein Elektron?',['negativ','positiv','keine'],'Elektronen in der Hülle sind negativ.'),M('Woraus besteht Wasser?',['Wasserstoff und Sauerstoff','Wasserstoff und Kohlenstoff','Sauerstoff und Stickstoff'],'H₂O: H = Wasserstoff, O = Sauerstoff.'),K('Wofür steht das Zeichen O?','Sauerstoff'),K('Was steht im Periodensystem?','Alle bekannten Elemente, geordnet nach der Zahl der Protonen.')]),

T('demokratie','qrk','Politik und Geschichte','Demokratie und Grundgesetz',
['Demokratie heißt: Das Volk entscheidet, zum Beispiel durch Wahlen.','Das Grundgesetz gilt seit 1949. Es schützt die Rechte der Menschen.','Drei Gewalten: Gesetze machen (Legislative), ausführen (Exekutive), Recht sprechen (Judikative).'],
['Wie im Fußball: Einer macht die Regeln, einer spielt danach, einer pfeift. Keiner darf alles allein. Das heißt Gewaltenteilung.','Artikel 1: Die Würde des Menschen ist unantastbar. Das heißt: Jeder Mensch ist gleich viel wert.','Bundestag macht Gesetze. Bundesregierung führt aus. Gerichte prüfen.'],
'Bei einer Klassensprecherwahl hat jede Person eine Stimme. Das ist Demokratie im Kleinen.',
[M('Seit wann gilt das Grundgesetz?',['1949','1933','1990'],'Es trat am 23. Mai 1949 in Kraft.'),K('Was steht in Artikel 1 Absatz 1 des Grundgesetzes?','Die Würde des Menschen ist unantastbar.'),M('Wer macht die Gesetze?',['Legislative','Exekutive','Judikative'],'Legislative = gesetzgebende Gewalt, zum Beispiel der Bundestag.'),M('Zu welcher Gewalt gehören Gerichte?',['Judikative','Legislative','Exekutive'],'Judikative = Recht sprechen.'),K('Warum gibt es Gewaltenteilung?','Damit niemand zu viel Macht hat.')]),

T('entwicklung','k','Pädagogik','Entwicklung von 0 bis 6 Jahren',
['Kinder entwickeln sich in mehreren Bereichen: Bewegung, Sprache, Denken, Gefühle, Soziales.','Jedes Kind hat sein eigenes Tempo. Altersangaben sind nur ungefähr.','Grobmotorik = große Bewegungen. Feinmotorik = Bewegungen mit Hand und Fingern.'],
['Grob ist groß: rennen, klettern, hüpfen. Fein ist klein: malen, schneiden, Knöpfe schließen.','Viele Kinder laufen ungefähr um den ersten Geburtstag frei. Manche früher, manche später. Beides kann normal sein.','Fällt dir etwas auf, sprich mit deiner Fachkraft. Du stellst selbst keine Diagnose.'],
'Lena (4) schneidet mit der Schere. Sie übt Feinmotorik. Danach klettert sie. Sie übt Grobmotorik.',
[M('Klettern gehört zur …',['Grobmotorik','Feinmotorik','Sprache'],'Beim Klettern bewegt das Kind den ganzen Körper.'),M('Perlen auffädeln gehört zur …',['Feinmotorik','Grobmotorik','Akustik'],'Hier arbeiten Hand und Finger.'),K('Nenne vier Entwicklungsbereiche.','Zum Beispiel: Motorik, Sprache, Denken (kognitiv), Soziales und Gefühle.'),M('Ein Kind läuft mit 14 Monaten noch nicht frei. Was ist richtig?',['Das kann normal sein. Beobachten und mit der Fachkraft sprechen','Das Kind ist sicher krank','Man muss das Kind zum Laufen zwingen'],'Jedes Kind hat sein eigenes Tempo.'),A('Beschreibe eine Spielidee, die die Feinmotorik fördert.','Zum Beispiel kneten: Die Kinder rollen und drücken Knete. Dabei trainieren sie Finger und Hände. Material: Knete, Unterlage. Alter: ungefähr ab 3 Jahren.')]),

T('bindung','k','Pädagogik','Bindung und Eingewöhnung',
['Bindung ist eine enge, gefühlvolle Beziehung zu einer vertrauten Person.','Eine sichere Bindung gibt dem Kind Mut, die Welt zu erkunden.','Eingewöhnung läuft langsam: erst mit Eltern, dann kurze Trennung, dann längere.'],
['Die Bezugsperson ist wie ein sicherer Hafen. Das Kind fährt hinaus und kommt zurück, wenn es Schutz braucht.','Beim Abschied gilt: kurz, klar und ehrlich. Eltern schleichen sich nicht heimlich weg.','Lässt sich das Kind von der Fachkraft trösten, ist das ein gutes Zeichen.'],
'Mia weint beim Abschied. Die Fachkraft nimmt sie in den Arm. Nach kurzer Zeit spielt Mia. Die Eingewöhnung klappt.',
[K('Was ist Bindung?','Eine enge, gefühlvolle Beziehung zwischen Kind und vertrauter Person.'),M('Wie sollen sich Eltern verabschieden?',['Kurz und klar','Heimlich weggehen','Gar nichts sagen'],'Ehrliche Abschiede schaffen Vertrauen.'),M('Woran erkennst du eine gelungene Eingewöhnung?',['Das Kind lässt sich von der Fachkraft trösten','Das Kind weint nie','Das Kind spielt nur allein'],'Trost annehmen zeigt Vertrauen.'),K('Wie heißen zwei bekannte Eingewöhnungsmodelle?','Berliner Modell und Münchener Modell')]),

T('spiel','k','Pädagogik','Spiel und Spielformen',
['Spielen ist Lernen. Es ist die wichtigste Tätigkeit im Kindesalter.','Spielformen: Funktionsspiel, Bauspiel, Rollenspiel, Regelspiel.','Deine Aufgabe: Zeit, Raum und Material geben, beobachten, bei Bedarf helfen.'],
['Funktionsspiel: etwas immer wieder tun, zum Beispiel rasseln. Bauspiel: etwas bauen. Rollenspiel: „Ich bin die Ärztin.“ Regelspiel: Memory.','Freispiel heißt: Das Kind entscheidet selbst, was, mit wem und wie lange es spielt.','Greif nicht zu schnell ein. Schau erst, ob die Kinder es selbst lösen.'],
'Zwei Kinder spielen „Einkaufen“. Sie üben Sprechen, Zählen und Rücksicht. Das ist ein Rollenspiel.',
[M('Kinder spielen „Vater, Mutter, Kind“. Welche Spielform ist das?',['Rollenspiel','Regelspiel','Funktionsspiel'],'Die Kinder schlüpfen in Rollen.'),M('Memory ist ein …',['Regelspiel','Bauspiel','Funktionsspiel'],'Es gibt feste Regeln.'),M('Ein Baby schüttelt immer wieder die Rassel. Das ist ein …',['Funktionsspiel','Rollenspiel','Regelspiel'],'Es wiederholt eine Bewegung und erlebt, was passiert.'),K('Was ist Freispiel?','Das Kind wählt selbst: Spiel, Partner, Material, Ort und Dauer.'),A('Warum ist Freispiel wichtig? Nenne zwei Gründe.','Kinder lernen selbst zu entscheiden. Sie üben, Streit zu lösen und Rücksicht zu nehmen.')]),

T('hygiene','k','Pflege und Gesundheit','Hygiene und Wickeln',
['Hygiene schützt vor Krankheiten. Das Wichtigste ist Händewaschen.','Gründlich waschen: nass machen, einseifen, 20 bis 30 Sekunden reiben, abspülen, abtrocknen.','Beim Wickeln nie weggehen. Eine Hand bleibt am Kind.'],
['So lange waschen, wie zweimal „Happy Birthday“ dauert.','Vor dem Wickeln alles bereitlegen. Dann musst du nicht weg.','Wickeln ist auch Beziehung: Sprich mit dem Kind, sag, was du tust, und achte seine Grenzen.'],
'Du legst Windel, Tücher und Handschuhe bereit. Dann holst du Ben. Du erzählst ihm jeden Schritt. Am Ende: Fläche desinfizieren, Hände waschen.',
[M('Wie lange soll man Hände mit Seife waschen?',['20 bis 30 Sekunden','5 Sekunden','2 Minuten'],'So steht es in den Empfehlungen zum Infektionsschutz.'),M('Beim Wickeln fehlt die Creme im Schrank gegenüber. Was tust du?',['Beim Kind bleiben oder das Kind mitnehmen','Schnell allein holen','Das Kind bitten, still zu liegen'],'Ein Kind kann in einer Sekunde vom Wickeltisch fallen.'),K('Wann wäschst du dir in der Kita die Hände?','Zum Beispiel vor dem Essen, nach der Toilette, nach dem Wickeln, nach dem Naseputzen.'),A('Beschreibe das Wickeln in der richtigen Reihenfolge.','Hände waschen, Material bereitlegen, Handschuhe anziehen, Kind auf den Tisch legen und festhalten, Windel öffnen, säubern, neue Windel anlegen, anziehen, Fläche desinfizieren, Hände waschen.','Vergleiche immer mit dem Hygieneplan deiner Einrichtung.')]),

T('recht','k','Recht und Beruf','Aufsicht, Schweigepflicht, Kinderschutz',
['Aufsichtspflicht: Du schützt Kinder vor Schaden und achtest darauf, dass sie anderen nicht schaden.','Schweigepflicht: Persönliches über Kinder und Familien erzählst du nicht weiter.','Kindeswohl: Bei Sorgen sofort die Fachkraft oder Leitung informieren.'],
['Aufsicht heißt nicht, dass Kinder nichts dürfen. Du schaust auf Alter, Kind, Ort und Gefahr.','Keine Namen, keine Fotos und keine Geschichten aus der Kita in WhatsApp oder auf Instagram.','Hast du ein ungutes Gefühl, schreib genau auf, was du gesehen hast. Keine Vermutung. Dann sprich mit der Leitung.'],
'Deine Freundin fragt: „War der kleine Tim heute da?“ Du sagst: „Darüber darf ich nicht sprechen.“',
[K('Was ist die Aufsichtspflicht?','Die Pflicht, Kinder vor Schaden zu schützen und zu verhindern, dass sie anderen schaden.'),M('Darfst du ein Foto aus der Kita in deinen Status stellen?',['Nein','Ja, wenn es schön ist','Ja, ohne Namen'],'Fotos von Kindern sind geschützt.'),M('Du siehst blaue Flecken und machst dir Sorgen. Was tust du zuerst?',['Fachkraft oder Leitung informieren','Die Eltern beschuldigen','Nichts sagen'],'Du entscheidest das nie allein. Dafür gibt es feste Abläufe.'),M('In welchem Gesetz steht der Schutzauftrag bei Kindeswohlgefährdung?',['§ 8a SGB VIII','§ 1 StVO','Artikel 5 Grundgesetz'],'SGB VIII ist das Kinder- und Jugendhilfegesetz.')]),

T('ernaehrung','k','Pflege und Gesundheit','Gesunde Ernährung für Kinder',
['Viel trinken: am besten Wasser oder ungesüßter Tee.','Reichlich Gemüse, Obst und Vollkorn. Mäßig Milchprodukte, wenig Fleisch. Sparsam Süßes und Fett.','Allergien und Unverträglichkeiten immer ernst nehmen und im Team abklären.'],
['Denk an eine Ampel. Grün: Wasser, Gemüse, Vollkorn. Gelb: Milch, Fleisch, Ei. Rot: Süßes und Chips.','Kinder entscheiden, ob und wie viel sie essen. Du entscheidest, was es gibt. Niemand wird zum Essen gezwungen.','Essen ist Lernen: Lass Kinder selbst einschenken, schneiden und probieren.'],
'Obstspieße: Kinder waschen Hände, schneiden weiches Obst und stecken es auf. Sie lernen Hygiene, Feinmotorik und neue Sorten kennen.',
[M('Welches Getränk ist für Kinder am besten?',['Wasser','Limonade','Eistee'],'Wasser löscht den Durst und enthält keinen Zucker.'),M('Ein Kind möchte nicht aufessen. Was machst du?',['Ich akzeptiere es','Ich zwinge es','Ich drohe mit Strafe'],'Kinder sollen auf ihr Sättigungsgefühl hören.'),K('Warum sind ganze Nüsse für kleine Kinder gefährlich?','Sie können sich daran verschlucken. Es besteht Erstickungsgefahr.'),K('Was tust du, wenn ein Kind eine Allergie hat?','Mich genau informieren, Absprachen im Team einhalten und Zutaten prüfen.')]),

T('beobachten','k','Pädagogik','Beobachten und Dokumentieren',
['Beobachten heißt: genau und mit Absicht hinschauen.','Schreibe nur auf, was du siehst und hörst. Keine Bewertung.','Beobachten hilft, Stärken und Bedürfnisse des Kindes zu erkennen.'],
['Tu so, als wärst du eine Kamera. Eine Kamera sagt nicht „Tom ist frech“. Sie zeigt: „Tom nimmt Lisa den Ball weg.“','Zwei Schritte trennen: Erst beschreiben, was war. Dann überlegen, was es bedeuten kann.','Notiere: Wer? Wann? Wo? Was passiert? Was sagt das Kind?'],
'Falsch: „Emma ist faul.“ Richtig: „Emma sitzt zehn Minuten auf der Bank und schaut den anderen zu.“',
[M('Welcher Satz ist eine sachliche Beobachtung?',['Ali baut einen Turm aus acht Steinen.','Ali ist sehr schlau.','Ali hat bestimmt schlechte Laune.'],'Du beschreibst nur, was man sehen kann.'),M('„Mira ist zickig.“ Was ist das?',['Eine Bewertung','Eine Beobachtung','Ein Ziel'],'„zickig“ ist eine Meinung.'),K('Welche Fragen helfen beim Beobachten?','Wer? Wann? Wo? Was passiert? Was sagt das Kind?'),A('Mach daraus eine sachliche Beobachtung: „Paul war heute böse.“','Zum Beispiel: „Paul schiebt Jan um 10 Uhr im Garten von der Schaukel und ruft: Ich will!“')]),

T('kommunikation','k','Recht und Beruf','Gut sprechen und zuhören',
['Aktives Zuhören: anschauen, ausreden lassen, nachfragen.','Ich-Botschaft statt Vorwurf: „Ich mache mir Sorgen“ statt „Du passt nie auf“.','Mit Kindern: auf Augenhöhe gehen, kurze klare Sätze, positiv sprechen.'],
['Sag, was das Kind tun soll, nicht was es lassen soll. „Geh langsam“ statt „Renn nicht“.','Eine Ich-Botschaft hat drei Teile: Was sehe ich? Was fühle ich? Was wünsche ich mir?','Mit Eltern: freundlich und kurz. Schwierige Themen übernimmt die Fachkraft.'],
'„Du bist immer zu laut!“ wird zu: „Es ist gerade sehr laut. Ich kann dich nicht hören. Bitte sprich leiser.“',
[M('Welcher Satz ist eine Ich-Botschaft?',['Ich erschrecke, wenn du schreist.','Du schreist immer.','Man schreit nicht.'],'Du sprichst von deinem Gefühl.'),M('Welcher Satz ist positiv formuliert?',['Halt dich gut fest.','Fall nicht runter.','Hör auf zu klettern.'],'Kinder verstehen besser, was sie tun sollen.'),K('Was gehört zum aktiven Zuhören?','Blickkontakt, ausreden lassen, nicken, nachfragen, mit eigenen Worten wiederholen.'),K('Was heißt „auf Augenhöhe gehen“?','Du gehst in die Hocke, damit du das Kind ansehen kannst.')]),
];
