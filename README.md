# MjeshtriKS – Problemi yt. Mjeshtri yt.

Projekt përfundimtar për lëndën **Programimi në WWW 2026**.

**Autorët** · Arjanit Gojani dhe Eliona Mulaj

MjeshtriKS është një katalog shërbimesh për shtëpi në Kosovë. Vizitori mund të zgjedhë qytetin, të gjejë një shërbim, të krahasojë çmime orientuese dhe të përgatisë një kërkesë për ofertë. Emrat, statistikat dhe çmimet janë ilustrime për demonstrim.

## Si hapet versioni për prezantim

1. Shkarko projektin me **Code → Download ZIP** dhe nxirre nga arkivi, ose përdor kopjen e klonuar me Git.
2. Hap **`index.html` në rrënjën e projektit** me Chrome ose Firefox. Në të njëjtën dosje gjenden `katalogu.html` dhe `kontakti.html`.
3. Zgjidh një qytet, kërko `Më rrjedh rubineti` dhe kliko **Kërko ofertë**. Formulari hapet me qytetin dhe shërbimin e zgjedhur.

Tri faqet përdorin HTML, CSS dhe JavaScript. Ato funksionojnë pa internet, pa server dhe pa instalim paketash. Versioni shtesë me React, Express, MySQL dhe Socket.IO ka [udhëzime të veçanta](aplikacioni/README.md).

### I njëjti version në të dy kompjuterët

Për klonimin e parë përdor `git clone https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS.git`. Nëse e ke klonuar projektin, hape dosjen ekzistuese me **File → Open Folder** në VS Code. Zgjidh dosjen që përmban tri faqet HTML. Hape **Terminal → New Terminal** brenda saj.

Kontrollo gjendjen me `git status --short --branch`. Nëse liston skedarë të ndryshuar, ruaje punën lokale para përditësimit. Kur kopja është e pastër, përdor këto komanda.

```sh
git switch main
git pull --ff-only origin main
git rev-parse HEAD
git status --short
```

Të dyja kopjet përputhen kur `git rev-parse HEAD` jep të njëjtën SHA dhe `git status --short` del bosh. Për prezantim krahasojeni SHA-në me atë të dorëzuar në Classroom. Të preferuarat ruhen në shfletuesin e secilit.

Nëse ke Chrome të instaluar, në VS Code zgjidh **Run and Debug → MjeshtriKS – Ballina (HTML)** dhe shtyp **F5**. Ky konfigurim hap skedarin lokal `index.html`.

## Struktura

```text
ProgramimiNeWWW2026_GrMjeshtriKS/
├── .vscode/launch.json  Hapja e ballinës në Chrome me F5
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
| A. Kërkimi dhe filtrimi | `filtro()` krahason fjalët e kërkimit me titullin, kategorinë, përshkrimin dhe fjalët kyçe. `thjeshto()` barazon ë me e dhe ç me c. `rendit()` ndryshon rendin e kartelave sipas çmimit. | Kërko `shtepie`, pastaj `xyz123`. Kontrollo mesazhin pa rezultate. Kliko **Shfaq të gjitha** për të rikthyer 13 kartelat dhe provo të dyja renditjet sipas çmimit. |
| B. Formulari interaktiv | `nisFormularin()` ndalon dërgimin me `preventDefault()`. Emri duhet të ketë së paku 3 karaktere dhe përshkrimi 10 pas `trim()`. Kontrollohen gjithashtu emaili, qyteti dhe shërbimi. Gabimi shfaqet në faqe dhe fokusi kalon te fusha përkatëse. | Te Kontakti provo emrin ` Ab `. Më pas plotëso pesë fushat saktë dhe kliko **Shiko përmbledhjen**. Konfirmimi thotë qartë se është demonstrim. Nuk dërgohet email dhe nuk ruhen të dhëna në server. |
| C. Të preferuarat | Klikimi në zemër shton ose heq kodin e shërbimit nga një `Set`. Numëruesi lexon `size`. Kur shfletuesi e lejon, `localStorage` i ruan kodet edhe pas rifreskimit. Nëse ruajtja bllokohet, shfaqet një njoftim. | Ruaj dy shërbime, rifresko faqen dhe hap **Të preferuarat**. Hiqi me radhë. Kontrollo numëruesin 2 → 1 → 0 dhe mesazhin e listës bosh. |

Qyteti i zgjedhur në ballinë kalon në katalog. Lidhja **Kërko ofertë** plotëson paraprakisht qytetin dhe shërbimin në formular. Në adresën e faqes nuk kalojnë emri, emaili apo përshkrimi i punës.

## Ndarja e punës dhe historia e projektit

E ndamë punën në mënyrë të barabartë, **50% Arjanit Gojani dhe 50% Eliona Mulaj**. Vendimet kryesore për projektin i morëm vetë. Zgjodhëm temën, shërbimet për tregun e Kosovës dhe mënyrën si vizitori kalon nga kërkimi te kërkesa për ofertë. Për integrimin, testimin dhe dokumentimin kemi përgjegjësi të përbashkët.

- **Arjanit Gojani** punoi me logjikën e aplikacionit, të dhënat, rezervimet dhe validimin e formularit. Në GitHub shtoi versionin fillestar të aplikacionit dhe tri faqet e lëndës.
- **Eliona Mulaj** punoi me ndërfaqen, kartelat, përshtatjen për telefon dhe navigimin me tastierë. Përmirësoi kërkimin me fjalë kyçe dhe shtoi renditjen sipas çmimit e ruajtjen e të preferuarave.

Tabela lidh kontributet me commit-et përkatëse. Ndarja 50/50 përfshin edhe punën e përbashkët përpara publikimit të skedarëve në GitHub.

| Commit-i | Autori në Git | Përmbajtja |
| --- | --- | --- |
| [`e40a530`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/e40a530b31b3f9a239627724c7e0ccd225c1d73e) | Arjanit Gojani | Importi i aplikacionit ekzistues, testet dhe dokumentimi i tij |
| [`5482cf1`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/5482cf17b0bc18b8ec97d7868c63f3fd83a21b00) | Arjanit Gojani | Tri faqet HTML, stili i përbashkët, kartelat dhe imazhet |
| [`6dd615b`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/6dd615b7dd93dc6a41304364a1964c216eebc91f) | Arjanit Gojani | Kërkimi, filtrimi, lista e të preferuarave, galeria dhe validimi i formularit |
| [`22a67e2`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/22a67e2240b6c9f79cebe1277f6fe63bd8905ccd) | Arjanit Gojani | Udhëzimet e hapjes, funksionet, burimet dhe verifikimi i faqeve |
| [`64db3b1`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/64db3b116381ba996f28dd78b4b164e1d513f6e1) | Eliona Mulaj | Kartelat, paraqitja në telefon dhe fokusi me tastierë |
| [`b5c1ca2`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/b5c1ca2613e7fb81c6143d55e72c298348b0853e) | Eliona Mulaj | Renditja sipas çmimit, kërkimi me fjalë kyçe dhe ruajtja në `localStorage` |
| [`bfdf024`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/bfdf024599d781a00c95f01d0b8dcdd33fe763f2) | Arjanit Gojani | Kontrolli i versionit të integruar pas ndryshimeve të të dy autorëve |
| [`938ae6c`](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commit/938ae6c5bbf9c7365368665b2090ce2b2984b3d8) | Arjanit Gojani | Korrigjimi i navigimit në React dhe testi i ri në Chrome |

Shih [historinë e plotë të commit-eve në GitHub](https://github.com/elionamulaj/ProgramimiNeWWW2026_GrMjeshtriKS/commits/main/) ose përdor `git log --format="%h %an %s"` në terminal.

## Burimet dhe licencat


- Elementet vizuale përdorin stilin e [MjeshtriKS](aplikacioni/frontend/src/styles.css), [katalogun e projektit](aplikacioni/frontend/src/catalog.json) dhe [listën e komunave](aplikacioni/database/cities.json). Funksionet në `js/script.js` përdorin drejtpërdrejt DOM-in.
- Logoja [mark.svg](images/mark.svg) u krijua për MjeshtriKS dhe vjen nga [skedari origjinal i aplikacionit](aplikacioni/frontend/public/mark.svg).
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

- **Faqet HTML** u provuan në Chrome pa internet në 320, 360, 768, 1000 dhe 1440 px. U kontrolluan imazhet, navigimi me tastierë, filtrimi dhe renditja e 13 kartelave, ruajtja e të preferuarave dhe validimi i formularit. U korrigjua lidhja e ofertës që të përcjellë qytetin dhe shërbimin e zgjedhur.
- **Në React** u korrigjua një gabim gjatë kalimit nga ballina te rezultatet. Një test i ri në Chrome e riprodhoi gabimin para korrigjimit dhe kaloi pas tij. Komanda `npm run test:browser` në dosjen `aplikacioni` ekzekuton tri testet me Chrome dhe MySQL.
