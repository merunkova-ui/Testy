# 🚀 RYCHLÝ START - Návod k použití

## Krok 1: Nastavení Firebase (5 minut)

### A) Vytvoření Firebase projektu

1. Otevřete [Firebase Console](https://console.firebase.google.com/)
2. Klikněte na **"Add project"** (Přidat projekt)
3. Zadejte název projektu (např. "testovaci-app")
4. Pokračujte dalšími kroky (Google Analytics můžete vypnout)

### B) Získání konfigurace

1. V Firebase Console klikněte na ikonu **</>** (Web)
2. Zadejte název aplikace (např. "Test App")
3. **Neklikejte** na "Also set up Firebase Hosting"
4. Klikněte **"Register app"**
5. Zkopírujte konfigurační objekt `firebaseConfig`

### C) Nastavení Realtime Database

1. V levém menu klikněte na **"Build"** → **"Realtime Database"**
2. Klikněte **"Create Database"**
3. Vyberte lokaci: **"europe-west1"** (Belgie)
4. Začněte v **"test mode"** (pravidla můžete změnit později)
5. Klikněte **"Enable"**

### D) Vložení konfigurace do aplikace

1. Otevřete soubor `firebase-config.js`
2. Nahraďte hodnoty vašimi údaji z Firebase:

```javascript
export const firebaseConfig = {
    apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXX",
    authDomain: "testovaci-app.firebaseapp.com",
    projectId: "testovaci-app",
    storageBucket: "testovaci-app.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:xxxxx",
    databaseURL: "https://testovaci-app-default-rtdb.europe-west1.firebasedatabase.app"
};
```

## Krok 2: Lokální testování

### Spuštění lokálního serveru

**Windows (PowerShell):**
```powershell
# Nainstalujte Python (pokud nemáte)
# Stáhněte z https://www.python.org/downloads/

# V PowerShell přejděte do složky projektu
cd "C:\Users\suchy\Desktop\testy"

# Spusťte server
python -m http.server 8000

# Nebo pokud máte Python 2:
python -m SimpleHTTPServer 8000
```

**Alternativa - Live Server ve VS Code:**
1. Nainstalujte rozšíření "Live Server"
2. Klikněte pravým tlačítkem na `index.html`
3. Vyberte "Open with Live Server"

Otevřete prohlížeč a jděte na: `http://localhost:8000`

## Krok 3: Nahrání na GitHub Pages

### A) Vytvoření GitHub repozitáře

1. Jděte na [GitHub](https://github.com)
2. Klikněte na **"+"** → **"New repository"**
3. Zadejte název (např. "testovaci-aplikace")
4. Vyberte **"Public"**
5. Klikněte **"Create repository"**

### B) Nahrání souborů

**V PowerShell:**
```powershell
cd "C:\Users\suchy\Desktop\testy"

git init
git add .
git commit -m "První commit - testovací aplikace"
git branch -M main
git remote add origin https://github.com/VASE-JMENO/testovaci-aplikace.git
git push -u origin main
```

### C) Aktivace GitHub Pages

1. V repozitáři na GitHubu jděte do **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** / **root**
4. Klikněte **Save**
5. Počkejte 1-2 minuty

Vaše aplikace bude dostupná na:
`https://VASE-JMENO.github.io/testovaci-aplikace/`

## Krok 4: Vytvoření prvního testu

### Příprava Word dokumentu

Vytvořte Word dokument (.docx) s touto strukturou:

```
1. Jaká je hlavní město České republiky?
A) Brno
B) Praha
C) Ostrava
D) Plzeň
Správná: B

2. Kolik je 2 + 2?
A) 3
B) 4
C) 5
D) 6
Správná: B

3. Který rok byl založen Karlův most?
A) 1357
B) 1400
C) 1250
D) 1500
Správná: A
```

### Použití aplikace učitele

1. Otevřete `index.html` (nebo URL na GitHub Pages)
2. Klikněte **"Vstup pro učitele"**
3. Klikněte **"Vybrat Word soubor"** a nahrajte test
4. Nastavte hodnocení pomocí posuvníků:
   - Známka 1: 90% a více
   - Známka 2: 75-89%
   - Známka 3: 60-74%
   - Známka 4: 45-59%
   - Známka 5: méně než 45%
5. Zadejte název testu (např. "Zeměpis - Test 1")
6. Klikněte **"Publikovat test"**
7. Zkopírujte odkaz pro žáky

### Rozeslání testu žákům

Pošlete email žákům s odkazem, například:

```
Předmět: Test - Zeměpis

Dobrý den,

připravil jsem pro vás online test. Prosím vyplňte ho do pátku.

Odkaz na test:
https://vase-jmeno.github.io/testovaci-aplikace/zak.html?test=xxxxxx

S pozdravem,
Učitel
```

## Krok 5: Vyplnění testu žákem

1. Žák otevře odkaz
2. Vyplní jméno, příjmení a třídu
3. Klikne **"Začít test"**
4. Odpoví na otázky (může se pohybovat tam a zpět)
5. Klikne **"Odevzdat test"**
6. Uvidí výsledek a správné odpovědi

## Krok 6: Zobrazení výsledků

1. Otevřete aplikaci učitele
2. Přejděte do záložky **"Výsledky žáků"**
3. Vyberte test ze seznamu
4. Uvidíte tabulku se všemi výsledky
5. Klikněte **"Exportovat do CSV"** pro stažení dat do Excelu

## 🔧 Řešení problémů

### Aplikace nefunguje lokálně
- ✅ Ujistěte se, že běží lokální server
- ✅ Zkontrolujte konzoli prohlížeče (F12)
- ✅ Ověřte Firebase konfiguraci

### Firebase chyby
- ✅ Zkontrolujte, že je Realtime Database vytvořena
- ✅ Ověřte, že jsou pravidla nastavena na "test mode"
- ✅ Zkontrolujte `databaseURL` v konfiguraci

### Word soubor se nenačte
- ✅ Soubor musí být .docx (ne .doc)
- ✅ Dodržujte přesný formát (číslo, tečka, mezera)
- ✅ Správná odpověď musí být "Správná: X"

### GitHub Pages nefunguje
- ✅ Počkejte 2-5 minut po aktivaci
- ✅ Zkontrolujte, že je repozitář Public
- ✅ Vymažte cache prohlížeče (Ctrl + Shift + Delete)

## 📧 Kontakt a podpora

Pokud potřebujete pomoc, zkontrolujte:
1. Konzoli prohlížeče (F12) - zobrazí chyby
2. Firebase Console - zkontrolujte data v Realtime Database
3. Network tab v konzoli - zkontrolujte síťové požadavky

---

**Hotovo! 🎉 Aplikace je připravena k použití.**
