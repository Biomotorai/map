# Naudoto aliejaus surinkimo žemėlapis – Biomotorai

Viešas žemėlapis: https://biomotorai.github.io/map/  
Administravimas: https://biomotorai.github.io/map/admin.html

Žemėlapį ir konteinerių duomenis gali peržiūrėti visi. Failų viešumas nesuteikia teisės keisti originalų.

## Administravimas

Administruoti numatytos asmeninės „GitHub“ paskyros:

- `donataska` – savininkas;
- `PmHouseHold` – patvirtintas kolega.

Bendro administratoriaus slaptažodžio nėra. Prisijungiant „GitHub“ patikrina asmeninį prieigos raktą, o puslapis patikrina paskyros vardą ir saugyklos prieigą. Kiekvieną įrašymą papildomai autorizuoja „GitHub“ serveris.

**Tikra prieigos kontrolė yra „GitHub“ saugyklos ir organizacijos teisės.** Puslapyje esantis `ADMIN_LOGINS` sąrašas yra papildomas prisijungimo patikrinimas; jis nepanaikina kitur suteiktų „GitHub“ teisių. Organizacijos savininkai, prieigą turinčios programos ir rašymo raktai taip pat gali turėti galimybę keisti failus. Šias teises reikia atskirai peržiūrėti.

### Asmeninis prieigos raktas

Kiekvienas administratorius naudoja savo raktą. Rakto nekelkite į saugyklą ir nesidalykite su kolega.

1. Organizacijos nariui rekomenduojamas [fine-grained raktas](https://github.com/settings/personal-access-tokens/new).
2. Resource owner: **Biomotorai**; Repository access: **Only select repositories → map**.
3. Repository permissions: **Contents → Read and write**. Kitų papildomų teisių nereikia.
4. Nustatykite trumpą galiojimą, pavyzdžiui, 30 dienų, ir, jei reikia, patvirtinkite organizacijos prašymą.
5. Įveskite raktą administravimo puslapyje.

„GitHub“ fine-grained raktai šiuo metu nepalaiko organizacijos **outside collaborator** paskyrų. Kolega `PmHouseHold`, kol turi tokį statusą, gali naudoti [classic raktą](https://github.com/settings/tokens/new) su **public_repo** teise. Ji apima visus viešus projektus, kuriuos ši paskyra gali keisti, todėl rinkitės trumpą galiojimą. Norint kolegai naudoti tik `map` skirtą fine-grained raktą, pirmiausia reikia atskirai sutvarkyti jo narystę organizacijoje. [„GitHub“ apribojimai](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

Raktas siunčiamas tik HTTPS užklausomis į `api.github.com`. Jis laikomas tik puslapio atmintyje, nerašomas į `localStorage`, `sessionStorage`, slapukus ar URL. Perkrovus ar uždarius puslapį, arba atsijungus, reikia prisijungti iš naujo. Ankstesnė `biomotorai_gh_config` saugykla išvaloma atidarius naują administravimo puslapį tame pačiame naršyklės profilyje.

Seno rakto pašalinimas naršyklėje **neatšaukia jo „GitHub“**. Jei jis buvo bendras, per plačių teisių ar galėjo nutekėti, savininkas turi jį atšaukti „GitHub“ ir susikurti naują. Nenaudokite seno bendro slaptažodžio kitose sistemose.

### Darbas su konteineriais

1. Prisijunkite asmeniniu raktu.
2. Ieškokite ir filtruokite konteinerius, keiskite būseną, adresus ar koordinates.
3. **Atsisiųsti** išsaugo vietinę JSON kopiją; viešo žemėlapio nekeičia.
4. **Įrašyti į GitHub** paskelbia pakeitimus. „GitHub Pages“ atnaujinimas gali užtrukti.
5. Baigę spauskite **Atsijungti**.

Duomenys kraunami tiesiai iš `main` šakos per „GitHub“ API. Jei kitas administratorius pakeitė failą nuo jo užkrovimo, įrašymas atmetamas (HTTP 409). Atsisiųskite savo darbo kopiją, spauskite **Atnaujinti** ir pritaikykite savo pakeitimus naujausiai versijai.

Tikrinami unikalūs teigiami skaitiniai ID, koordinačių ribos, tekstų ir aktyvumo tipai. Taip netinkamas ID negali būti įterptas kaip vykdomas kodas į administravimo lentelę.

## Prieigos ir šakos apsauga

Saugykla turi likti **Public**, kad dabartinis viešas „GitHub Pages“ adresas veiktų ir su nemokamu organizacijos planu.

Savininkas turi patikrinti:

- **Settings → Collaborators and teams**: keitimo teisės tik patvirtintiems žmonėms; kolegai užtenka **Write**, nereikia **Admin**.
- Organizacijos savininkus, paveldėtas prieigas, **Deploy keys** ir įdiegtas **GitHub Apps**.
- **Settings → Rules → Rulesets**: aktyvi taisyklė `main` šakai, draudžianti šakos ištrynimą ir force push. Ji pati neuždraudžia normalių failo pakeitimų.
- Įjungtą dviejų veiksnių autentifikavimą abiejose asmeninėse paskyrose.

Jei norite reikalauti pull request kiekvienam duomenų pakeitimui, reikia papildomai pakeisti administravimo įrašymo eigą. Dabartinis mygtukas rašo tiesiai į `main`, todėl tokio reikalavimo įjungimas jį užblokuotų.

Naują administratorių pirmiausia patvirtina savininkas, tada suteikia minimalias „GitHub“ teises ir atnaujina `ADMIN_LOGINS`. Atimant prieigą reikia pašalinti tikras „GitHub“ teises bei nereikalingus raktus, ne vien vardą HTML faile.

## Atstatymas

Kiekvienas sėkmingas įrašymas sukuria „GitHub“ commit. Klaidingus duomenis atkurkite iš konkrečios ankstesnės `konteineriai.json` versijos ir įrašykite kaip naują commit. Istorijos neperrašykite force push būdu.

## Failai ir kalbos

- `index.html` – viešas žemėlapis.
- `index-test.html` – alternatyvus žemėlapio puslapis.
- `admin.html` – administravimo sąsaja.
- `konteineriai.json` – vieši konteinerių duomenys.

Kalbos: `?lang=lt`, `?lang=lv`, `?lang=ee`, `?lang=en`, `?lang=ru`. LT, LV ir EE filtruoja pagal šalį; EN ir RU rodo visas šalis.

Žemėlapį rodo Leaflet. Viešas puslapis naudoja OpenStreetMap plyteles, administravimo žemėlapis – CARTO. Bibliotekos kraunamos iš cdnjs; navigacijos nuorodos atveria pasirinktą žemėlapių paslaugą. Svetainės JavaScript vietos koordinačių neįrašo į „GitHub“.

