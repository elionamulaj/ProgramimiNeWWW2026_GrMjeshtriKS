# MjeshtriKS – Problemi yt. Mjeshtri yt.

Projekt përfundimtar për lëndën **Programimi në WWW 2026**.

**Autorët e grupit** janë Arjanit Gojani dhe Eliona Mulaj.

MjeshtriKS është një katalog shërbimesh për shtëpi në Kosovë. Vizitori mund të zgjedhë qytetin, të gjejë një shërbim, të krahasojë çmime orientuese dhe të përgatisë një kërkesë për ofertë. Emrat, statistikat dhe çmimet janë ilustrime për demonstrim.

## Hapja e projektit

1. Shkarko skedarët nga GitHub me **Code → Download ZIP** dhe nxirri nga arkivi. Mund të përdorësh edhe `git clone https://github.com/elionamulaj/MjeshtriKS.git`.
2. Hap skedarin **`index.html` në rrënjë** me Chrome ose Firefox.
3. Përdor menunë **Ballina**, **Shërbimet** dhe **Kontakti**. Faqet hapen nga disku dhe funksionojnë pa internet.

Për këtë version përdoren HTML, CSS dhe JavaScript i zakonshëm. Nuk kërkohet instalim paketash. Kodi i aplikacionit të plotë me React, Express, MySQL dhe Socket.IO ndodhet veçmas në [aplikacioni/](aplikacioni/). Për ta nisur atë version, ndiq [udhëzimet e aplikacionit](aplikacioni/README.md) nga brenda dosjes `aplikacioni`.

## Struktura

```text
ProgramimiNeWWW2026_GrMjeshtriKS/
├── index.html           Ballina dhe zgjedhja e qytetit
├── katalogu.html        Katalogu me 13 kartela shërbimesh
├── kontakti.html        Formulari demonstrues për ofertë
├── css/
│   ├── style.css        Stili i përbashkët dhe përshtatja e faqeve
│   └── fonts/           Fontet dhe licencat e tyre
├── js/
│   └── script.js        Ndërveprimet e tri faqeve
├── images/              Fotografitë, logoja dhe ikonat
├── aplikacioni/         Aplikacioni origjinal i plotë
└── README.md
```

## Tri funksionet e JavaScript-it

| Funksioni | Si punon | Si provohet |
| --- | --- | --- |
| A. Kërkimi dhe filtrimi | `filtro()` lexon titullin, kategorinë dhe fjalët kyçe të çdo kartele. `thjeshto()` barazon ë me e dhe ç me c. Kartelat që nuk përputhen fshihen me `hidden`. | Te Shërbimet kërko `shtepie`, pastaj `xyz123`. Kontrollo mesazhin kur nuk ka rezultate. Kliko **Shfaq të gjitha** për të rikthyer 13 kartelat. |
| B. Formulari interaktiv | `nisFormularin()` ndalon dërgimin me `preventDefault()`. Emri duhet të ketë së paku 3 karaktere dhe përshkrimi 10 pas `trim()`. Kontrollohen gjithashtu emaili, qyteti dhe shërbimi. Gabimi shfaqet në faqe dhe fokusi kalon te fusha përkatëse. | Te Kontakti provo emrin ` Ab `. Më pas plotëso pesë fushat saktë dhe kliko **Shiko përmbledhjen**. Konfirmimi thotë qartë se është demonstrim. Nuk dërgohet email dhe nuk ruhen të dhëna në server. |
| C. Të preferuarat | Një `Set` mban kodet e shërbimeve të zgjedhura. Klikimi në zemër shton ose heq kodin dhe numëruesi lexon `size`. Lista është në memorie gjatë përdorimit të katalogut. | Ruaj dy shërbime, hap **Të preferuarat**, hiq njërin dhe pastaj tjetrin. Kontrollo numëruesin 2 → 1 → 0 dhe mesazhin e listës bosh. |

Qyteti i zgjedhur në ballinë kalon në katalog. Lidhja **Kërko ofertë** plotëson paraprakisht qytetin dhe shërbimin në formular. Në adresën e faqes nuk kalojnë emri, emaili apo përshkrimi i punës.

## Organizimi i grupit dhe historia

Plani fillestar i punës e ndan projektin si vijon.

| Pjesëmarrësit | Fusha e planifikuar |
| --- | --- |
| Eliona Mulaj | Dizajni, faqet e ndërfaqes, kartelat, përshtatja për telefon dhe filtrat |
| Arjanit Gojani | Logjika e aplikacionit, të dhënat, autentikimi, rezervimet dhe validimi |
| Të dy autorët | Integrimi i pjesëve, provat e funksioneve dhe dokumentimi |

Repository i përbashkët nuk kishte histori kur u përgatit ky version. Tabela më poshtë identifikon ndryshimet reale të regjistruara me autorin Git të konfiguruar në këtë kompjuter. Importi i aplikacionit përmbledh skedarët ekzistues dhe nuk identifikon veçmas autorin e çdo pjese. Nuk ka ende një commit të veçantë të Elionës ose një commit me bashkautorë në këtë histori.

| Commit-i | Autori në Git | Përmbajtja |
| --- | --- | --- |
| [`4694ca3`](https://github.com/elionamulaj/MjeshtriKS/commit/4694ca33e2abd8db5ed5edc85163f270e6caf317) | Arjanit Gojani | Importi i aplikacionit ekzistues, testet dhe dokumentimi i tij |
| [`2a188f3`](https://github.com/elionamulaj/MjeshtriKS/commit/2a188f3a63e68b868cd47c55408fea5d50d9c73c) | Arjanit Gojani | Tri faqet HTML, stili i përbashkët, kartelat dhe imazhet |
| [`77922b6`](https://github.com/elionamulaj/MjeshtriKS/commit/77922b6989c37845c4cc8af520dd8f1e3f63fcea) | Arjanit Gojani | Kërkimi, filtrimi, lista e të preferuarave, galeria dhe validimi i formularit |

Për kontrollin e historisë përdor `git log --oneline --format="%h %an %s"`. Komanda `git rev-parse HEAD` tregon SHA-në e plotë të versionit aktual.

## Burimet dhe licencat


- Elementet vizuale përdorin stilin e [MjeshtriKS](aplikacioni/frontend/src/styles.css), [katalogun e projektit](aplikacioni/frontend/src/catalog.json) dhe [listën e komunave](aplikacioni/database/cities.json). Funksionet në `js/script.js` përdorin drejtpërdrejt DOM-in.
- Logoja [mark.svg](images/mark.svg) u krijua për MjeshtriKS dhe vjen nga [skedari origjinal i projektit](aplikacioni/frontend/public/mark.svg).
- Ikonat e tjera SVG vijnë nga [Lucide](https://lucide.dev/icons/), të eksportuara nga paketa `lucide-react` me ngjyrat e ndërfaqes. [Tekstet e licencave ISC dhe MIT](images/LUCIDE-LICENSE.txt) janë të përfshira.
- Fontet [Inter](https://github.com/rsms/inter) dhe [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) u morën nga paketat Fontsource të projektit. Të dy përdorin SIL Open Font License 1.1. Shih [licencën e Inter](css/fonts/inter-LICENSE.txt) dhe [licencën e Plus Jakarta Sans](css/fonts/plus-jakarta-sans-LICENSE.txt).
- Fotografitë janë nga [Unsplash](https://unsplash.com/license) dhe [Pexels](https://www.pexels.com/license/). Tabela jep burimin e secilës foto të tri faqeve. [Lista e plotë e aplikacionit](aplikacioni/PHOTOS.md) përfshin edhe fotografitë ilustruese të profileve.

| Fotografia | Burimi | Licenca |
| --- | --- | --- |
| [air.webp](images/air.webp) | [Unsplash](https://unsplash.com/photos/JBw9IlbHhVY) | [Unsplash License](https://unsplash.com/license) |
| [clean.jpg](images/clean.jpg) | [Pexels](https://images.pexels.com/photos/4239037/pexels-photo-4239037.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [door.jpg](images/door.jpg) | [Pexels](https://images.pexels.com/photos/5691516/pexels-photo-5691516.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [electrical.jpg](images/electrical.jpg) | [Pexels](https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [garage.jpg](images/garage.jpg) | [Pexels](https://images.pexels.com/photos/3807386/pexels-photo-3807386.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [garden.jpg](images/garden.jpg) | [Pexels](https://images.pexels.com/photos/4505161/pexels-photo-4505161.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [kitchen.webp](images/kitchen.webp) | [Unsplash](https://unsplash.com/photos/xuq5LucyvNM) | [Unsplash License](https://unsplash.com/license) |
| [living.webp](images/living.webp) | [Unsplash](https://images.unsplash.com/photo-1618221195710-dd6b41faaea6) | [Unsplash License](https://unsplash.com/license) |
| [moving.jpg](images/moving.jpg) | [Pexels](https://images.pexels.com/photos/4246264/pexels-photo-4246264.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [painting.jpg](images/painting.jpg) | [Pexels](https://images.pexels.com/photos/7218525/pexels-photo-7218525.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [pipes.jpg](images/pipes.jpg) | [Pexels](https://images.pexels.com/photos/6419128/pexels-photo-6419128.jpeg) | [Pexels License](https://www.pexels.com/license/) |
| [renovation.webp](images/renovation.webp) | [Unsplash](https://unsplash.com/photos/DfffcjQ106U) | [Unsplash License](https://unsplash.com/license) |
| [repair.webp](images/repair.webp) | [Unsplash](https://images.unsplash.com/photo-1581092918056-0c4c3acd3789) | [Unsplash License](https://unsplash.com/license) |
| [room.webp](images/room.webp) | [Unsplash](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) | [Unsplash License](https://unsplash.com/license) |
| [terrace.webp](images/terrace.webp) | [Unsplash](https://unsplash.com/photos/93TYtgVkGOo) | [Unsplash License](https://unsplash.com/license) |
| [tools.jpg](images/tools.jpg) | [Pexels](https://images.pexels.com/photos/209235/pexels-photo-209235.jpeg) | [Pexels License](https://www.pexels.com/license/) |

## Verifikimi

Referencat, tema, kërkesat e lëndës dhe emrat e autorëve u dhanë nga grupi.

Në Chrome u provuan faqet lokale pa internet në gjerësitë 320, 360, 768, 1000 dhe 1440 pikselë. U kontrolluan lidhjet, renditja e kartelave, mungesa e tejkalimit horizontal, fokusi me Tab, ngarkimi i imazheve, kërkimi pa rezultate, rikthimi i kartelave, numëruesi dhe validimi i formularit. Gjatë verifikimit u korrigjua lidhja e ofertës që të kalojë nga katalogu te kontakti me qytetin dhe shërbimin e zgjedhur.
