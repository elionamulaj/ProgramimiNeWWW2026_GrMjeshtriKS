# MjeshtriKS

**Problemi yt. Mjeshtri yt.**

Projekt semestral për lëndën Programimi në WWW. Klientët mund të gjejnë mjeshtër në 38 komuna të Kosovës, të krahasojnë çmimet dhe të rezervojnë një shërbim. Ndërfaqja është në shqip.

## Si ta hapësh

Ky është aplikacioni shtesë me React, Express dhe MySQL. Për tri faqet HTML të lëndës ndiq [udhëzimet në rrënjën e projektit](../README.md).

Hape terminalin në dosjen `aplikacioni`, ku gjendet `package.json`. Nëse është hera e parë që e nis në këtë dosje, ndiq seksionin e instalimit më poshtë. Pas instalimit mjafton komanda e mëposhtme.

```sh
npm run dev
```

Hap [MjeshtriKS në portin 5173](http://127.0.0.1:5173). Express shërben API-në, Socket.IO dhe ndërfaqen Vite në të njëjtën adresë. Ndaloje serverin me Ctrl+C. Të dhënat e MySQL ruhen në `.local/mysql` dhe fotografitë e ngarkuara në `.local/uploads`.

### Instalimi nga një kopje e re

Nevojiten Node.js 22.12 ose më i ri dhe npm. Në Ubuntu Linux x86_64 mund të instalosh MySQL të projektit në dosjen lokale. Skripti kërkon curl, tar, xz, libaio dhe libnuma.

```sh
npm ci
npm run db:setup
npm run dev
```

Skripti `db:setup` shkarkon MySQL Community Server 8.4.13 nga Oracle dhe kontrollon vlerën SHA-256 të arkivit. Instanca e zhvillimit komunikon përmes skedarit `.local/mysql.sock` pa hapur port të rrjetit. Serveri e krijon skemën automatikisht dhe e mbush databazën me shembuj vetëm në nisjen e parë.

Në një sistem tjetër mund të përdorësh MySQL 8 të instaluar veçmas. Krijo një databazë bosh me kodim utf8mb4 dhe një përdorues që mund të krijojë tabelat e saj. Kopjo `.env.example` si `.env` dhe plotëso `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` dhe `DB_NAME`. Për shembujt vendos `DEMO=true` para nisjes së parë. Në një databazë pa shembuj regjistro një klient dhe caktoja rolin `admin` në tabelën `users` përmes administratorit të databazës.

## Si ta demonstrosh

Te **Kyçu** ka tre butona për hyrje të drejtpërdrejtë. Për t'i provuar dy role njëkohësisht, përdor një dritare normale dhe një private. Dy skeda të së njëjtës dritare ndajnë të njëjtin sesion.

| Roli | Emaili | Shembull |
| --- | --- | --- |
| Klient | `klient@demo.ks` | Kërko, ruaj të preferuarit, rezervo dhe vlerëso |
| Mjeshtër | `mjeshter@demo.ks` | Menaxho profilin e Arben Krasniqit dhe prano punën |
| Administrator | `admin@demo.ks` | Verifiko mjeshtrit, modero vlerësimet dhe trajto raportimet |

Fjalëkalimi për të tria llogaritë është `Mjeshtri123!`.

1. Si klient zgjidh **Prishtinë**, kërko **Pastrim dritaresh** dhe hap profilin **Arben Krasniqi**. Zgjidh një datë dhe një orë të lirë. Dërgo kërkesën.
2. Si mjeshtër hap **Rezervimet**, prano punën dhe shkëmbe mesazhe me klientin. Kliko **Përfundo punën**.
3. Si klient hap **Rezervimet** dhe jep një vlerësim me yje. Vlerësimi lejohet një herë për secilën punë të përfunduar.
4. Për ta provuar urgjencën zgjidh **Kërko ndihmë**, kategorinë **Pastrim** dhe qytetin **Prishtinë**. Mjeshtrit e verifikuar me status të lirë në atë zonë njoftohen. Vetëm i pari që pranon e merr punën. Çmimi i kësaj pune caktohet me marrëveshje dhe nuk llogaritet te të ardhurat.
5. Për të provuar verifikimin krijo një llogari nga **Bëhu mjeshtër**. Administratori e aktivizon publikimin e profilit te **Verifikimi**.

## Organizimi i kodit

| Skedari ose dosja | Përgjegjësia |
| --- | --- |
| `frontend/src/main.jsx` | React, rrugët, navigimi, regjistrimi, hyrja dhe Socket.IO |
| `frontend/src/Home.jsx` | Ballina, prezantimi me fotografi, kategoritë dhe projektet |
| `frontend/src/Explore.jsx` | Kërkimi, filtrat, profili, rezervimet dhe urgjenca |
| `frontend/src/Dashboard.jsx` | Panelet e klientit, mjeshtrit dhe administratorit |
| `frontend/src/shared.jsx` | Komponentët e përbashkët dhe kërkimi sipas fjalëve kyçe |
| `frontend/src/catalog.json` | Kategoritë, shërbimet, fjalët kyçe dhe fotografitë |
| `frontend/src/AreaMap.jsx` dhe `Chart.jsx` | Harta Leaflet dhe statistikat Recharts |
| `backend/server.js` dhe `backend/api.js` | Node.js, Express, REST, autorizimi dhe njoftimet |
| `backend/db.js` | Lidhja me MySQL dhe transaksionet |
| `database/schema.sql`, `seed.js` dhe `cities.json` | Tabelat, shembujt dhe komunat |
| `tests/app.test.js` | Testet e integrimit dhe testet e ndërfaqes në Chrome |

Fjalëkalimet ruhen me bcrypt përmes bcryptjs. Sesioni përdor JWT në cookie HttpOnly. Tema ruhet lokalisht në shfletues. Kërkimi mbështet shkronjat ë dhe ç edhe kur shkruhen si e dhe c. Oraret janë sipas zonës Europe/Belgrade.

## Testimi dhe ndërtimi

| Komanda | Rezultati |
| --- | --- |
| `npm test` | Teston API-në me një databazë prove në MySQL lokal |
| `npm run test:browser` | Ndërton React dhe provon rrjedhat me Chrome të instaluar dhe Playwright |
| `npm run build` | Gjeneron skedarët e optimizuar në `frontend/dist` |
| `npm start` | Hap versionin e ndërtuar pasi të jetë ndalur serveri i zhvillimit |
| `npm run format` | Formaton kodin me Prettier |

Testet krijojnë dhe heqin një databazë të përkohshme me emër të rastësishëm brenda instancës lokale. Ato kërkojnë konfigurimin lokal të MySQL edhe nëse aplikacioni përdor një server të jashtëm.

## Kufijtë e demonstrimit

- Profilet, punët, vlerësimet, emrat dhe çmimet fillestare janë shembuj. Veprimet e reja ruhen në MySQL. Statistikat e ballinës llogariten nga databaza.
- Harta ngarkon pllakat nga OpenStreetMap dhe tregon qendrat e komunave. Përzgjedhja e mjeshtërve bëhet sipas zonave që mbulojnë. Nuk kërkohet lokacioni GPS i klientit.
- Fotografitë e ndërfaqes ruhen lokalisht. Burimet janë te [PHOTOS.md](PHOTOS.md). Referenca për ndërfaqen ishte [Thumbtack](https://www.thumbtack.com/) dhe pamjet e dërguara për projektin.
- Serveri dëgjon në 127.0.0.1. Ky konfigurim është për demonstrim lokal. Për një shërbim publik përdor një databazë të re pa llogari demo, një sekret privat JWT, HTTPS dhe `SECURE_COOKIE=true`. Ndryshimi i `DEMO` nuk i fshin shembujt ekzistues.

## Pamje të ndërfaqes

[Ballina e plotë në kompjuter](documentation/ballina.jpg) · [Ballina në telefon](documentation/telefoni.png)
