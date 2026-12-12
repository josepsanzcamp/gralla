# gralla.josepsanz.net

Aquest repositori conté la pàgina web de partitures online per a gralla

![](https://raw.githubusercontent.com/josepsanzcamp/gralla/master/img/screenshot.png)
![](https://raw.githubusercontent.com/josepsanzcamp/gralla/master/img/screenshot2.png)

# Novetats de la darrera versió

- La primera versió feia servir l'entorn gràfic de SaltOS basat en jQuery UI
- La segona versió feia servir l'entorn gràfic de SaltOS basat en Bootstrap
- La darrera versió fa servir l'aspecte Material de SaltOS 4, sense llibreries externes: la partitura ocupa tota la pàgina, una barra permet escoltar totes les veus o cada pista per separat i baixar la velocitat sense canviar el to, i la portada mostra les últimes incorporacions

# Com es genera la web

- `make`: converteix les partitures noves (`scripts/converter.php`) i genera la web (`make -C html`)
- `make -C html`: genera `lib/data.min.js`, `lib/index.min.css` (amb `minify`), `lib/index.min.js` (amb `terser`), les pàgines `index.*.html`, les pàgines estàtiques de `static/` per als cercadors, els sitemaps, la redirecció per idioma i el 404
- `html/`: la plantilla, els textos de cada idioma (`html/lang/*.yaml`) i els scripts que generen la web
- `css/`, `js/` i `lib/`: l'aspecte i el funcionament de la web, cada llibreria amb la recepta per actualitzar-la al seu `sanz.txt`

# Crèdits de les partitures

- Les 250 partitures inicials es van descarregar del web gralla.skamot.com en format Encore
- Partitures del [Repertori per a gralles](https://www.ivojorda.com/partitures-per-a-gralla) de l'[Ivó Jordà Álvarez](https://www.ivojorda.com) en format MusicXML
- Partitures que em va fer arribar en Xavier Viñas en format MuseScore i Encore
- Partitures que em va fer arribar en [Cesc Alexandri](https://ca.wikipedia.org/wiki/Francesc_Alexandri_i_Muchart) en format MusicXML
- Partitures que van publicar a l'[Ajuntament de Castellbisbal](https://www.castellbisbal.cat/municipi-per-temes/3467-arxiu-municipal/difusio-publicacions-mostres-en-linia-i-recursos-dinteres/altres-publicacions-dinteres/musiques-de-castellbisbal-llibre-de-partitures-i-coreografies.html) en format PDF
- Partitures que van publicar a [Dolçainacontraltotarotare](https://www.facebook.com/groups/625663541575995) en format PDF i vídeo-partitura
- Partitures que van publicar al [Centre Artesà Tradicionarius](http://www.tradicionarius.cat/ca/partitures) en format PDF
- Partitures que em va fer arribar en Bernat-Xavier Muixench i Maspons en format XML
- Partitures que m'ha fet arribar l'[Enric Montsant](http://enricmontsant.blogspot.com/) en format PDF i MP3
- Partitures que publiquen periòdicament a [www.germanalameda.com](https://www.germanalameda.com/partituras/) en format PDF
- Partitures per a Dolçaina en mida reduïda 10x15 que publiquen periòdicament a [josemanuelpenya.blogspot.com](http://josemanuelpenya.blogspot.com/) en format PNG
- Partitures que publica l’Hermi Cervera i Tomàs al seu web [Dolçaina, Canya i Tudell](https://www.dol%C3%A7ainacanyatudell.com/) en format PDF i MP3
- Les cançons fetes pel Carles Vilamasana de [La Nota Grallera](https://www.instagram.com/lngrallera/)
- Partitures que han publicat a l'[Agrupació de Colles de Geganters de Catalunya](https://gegants.cat/recursos/repertori-per-a-gralla/) (obra del músic català [Felip Morales](https://www.instagram.com/grallafelip.morales.7/)) en format PDF i vídeo-tutorial
- Partitures que ha publicat la Marta Pujadas al seu web [www.martapujadas.com](https://www.martapujadas.com/) a les seccions [Músiques de seguici](https://www.martapujadas.com/seguici), [Grallers de l'Acord](https://www.martapujadas.com/acord), [La Porca de Sant Climent](https://www.martapujadas.com/la-porca) i [Partitures per a gralla](https://www.martapujadas.com/gralla) en format PDF i MP3
- Partitures que ha publicat en Víctor Pedrol al seu web [www.gorramusca.cat](https://www.gorramusca.cat/) en format [PDF](https://www.gorramusca.cat/Apunts/ball-folk2026.pdf)
- Partitures que m'ha fet arribar l'[Andreu Barril](https://www.instagram.com/andreubarril173254_/) de [La Nota Grallera](https://www.instagram.com/lngrallera/)

# Crèdits de l'aplicació ...

- Aquesta aplicació ha estat desenvolupada fent servir codi del projecte [SaltOS](https://www.saltos.org)
- Per convertir els fitxers de format Encore a LilyPond, he fet servir el projecte [Enc2ly](https://enc2ly.sourceforge.io/en/)
- Per convertir els fitxers de format MIDI a WAVE, he fet servir el projecte [TiMidity++](http://timidity.sourceforge.net/)
- Per convertir els fitxers de format WAVE a MP3, he fet servir el projecte [LAME](https://lame.sourceforge.io/)
- Per convertir els fitxers de format PDF a MusicXML, he fet servir el projecte [Audiveris](https://github.com/Audiveris/audiveris)
- Per convertir els fitxers de format MusicXML a LilyPond, he fet servir el projecte [LilyPond](http://lilypond.org)
- Per convertir els fitxers de format Encore a MusicXML, he fet servir el projecte [Enc2MusicXML](https://github.com/lvinken/Enc2MusicXML)
- Per escoltar els fitxers de format MP3, he fet servir el projecte [Audio Player](https://osvaldas.info/audio-player-responsive-and-touch-friendly)
- Per escoltar els fitxers de format MIDI, he fet servir el projecte [TiMidity](https://github.com/feross/timidity)
- Per convertir els fitxers PDF a XML, he fet servir la versió de prova del programa [PDFtoMusic Pro](https://www.myriad-online.com/en/products/pdftomusicpro.htm)
- Per convertir els fitxers MuseScore a PDF, MIDI i MusicXML, he fet servir el projecte [MuseScore](https://musescore.org/ca)
- Per millorar la llegibilitat del web, he fet servir la font [Atkinson Hyperlegible](https://brailleinstitute.org/freefont)
- La resta de llibreries que he fet servir, les podeu trobar als crèdits de [SaltOS](https://www.saltos.org)
- Si teniu dubtes o suggeriments, podeu contactar amb mi a l'adreça josep.sanz@saltos.org

# Objectiu cultural i avís legal

Aquest projecte té com a finalitat **difondre i preservar la música i el patrimoni cultural de caràcter popular**, especialment per a instruments com la gralla, la tarota i la dolçaina. La intenció és estrictament **educativa i cultural**, sense ànim de lucre ni comercial.

Les partitures, àudios i materials provinents de tercers es mostren **per a ús públic i de divulgació**, sempre indicant-ne les fonts originals. Tot i això, alguns continguts poden estar subjectes a drets d'autor. Aquest projecte **no pretén infringir cap dret de propietat intel·lectual**, i es mostra amb la millor intenció de contribuir a la conservació del patrimoni musical.

Si algun titular de drets sol·licita la retirada de qualsevol contingut, **es procedirà immediatament a eliminar-lo** del repositori i de la pàgina web.

Per a qualsevol dubte o contacte relacionat amb els drets de contingut, podeu escriure a: josep.sanz@saltos.org
