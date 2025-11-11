# 🔥 NÁVOD: Nastavení Firebase krok za krokem

Aplikace momentálně funguje v **omezeném režimu** bez Firebase.
Pro plnou funkčnost (online ukládání testů a výsledků) je potřeba nastavit Firebase.

---

## ⚡ RYCHLÝ START (5 minut)

### Krok 1: Vytvoření Firebase projektu

1. Otevřete prohlížeč a jděte na: **https://console.firebase.google.com/**
2. Klikněte na **"Přidat projekt"** (Add project)
3. Zadejte název projektu: např. `testovaci-aplikace`
4. Google Analytics: **vypněte** (není potřeba)
5. Klikněte **"Vytvořit projekt"**
6. Počkejte na dokončení (cca 30 sekund)

### Krok 2: Registrace webové aplikace

1. V Firebase Console klikněte na ikonu **</>** (Web app)
2. Zadejte název aplikace: `Test App`
3. **NEZAŠKRTÁVEJTE** "Also set up Firebase Hosting"
4. Klikněte **"Zaregistrovat aplikaci"**
5. **ZKOPÍRUJTE** konfigurační kód (vypadá takto):

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXX",
  authDomain: "testovaci-aplikace-xxx.firebaseapp.com",
  projectId: "testovaci-aplikace-xxx",
  storageBucket: "testovaci-aplikace-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:xxxxxxxxxxxxx",
  databaseURL: "https://testovaci-aplikace-xxx-default-rtdb.europe-west1.firebasedatabase.app"
};
```

### Krok 3: Vytvoření Realtime Database

1. V levém menu klikněte **"Build"** → **"Realtime Database"**
2. Klikněte **"Create Database"**
3. Vyberte lokaci: **europe-west1 (Belgium)**
4. Security rules: Začněte v **"test mode"**
5. Klikněte **"Enable"**
6. **ZKOPÍRUJTE** URL databáze (zobrazí se nahoře, např.):
   ```
   https://testovaci-aplikace-xxx-default-rtdb.europe-west1.firebasedatabase.app
   ```

### Krok 4: Vložení konfigurace do aplikace

1. Otevřete soubor **`firebase-config.js`** (ve složce testy)
2. Nahraďte celý obsah tímto (s VAŠIMI hodnotami):

```javascript
export const firebaseConfig = {
    apiKey: "AIzaSyXXXXXXXXXXXXXXXXXX",  // ← Vaše hodnota
    authDomain: "testovaci-aplikace-xxx.firebaseapp.com",  // ← Vaše hodnota
    projectId: "testovaci-aplikace-xxx",  // ← Vaše hodnota
    storageBucket: "testovaci-aplikace-xxx.appspot.com",  // ← Vaše hodnota
    messagingSenderId: "123456789",  // ← Vaše hodnota
    appId: "1:123456789:web:xxxxxxxxxxxxx",  // ← Vaše hodnota
    databaseURL: "https://testovaci-aplikace-xxx-default-rtdb.europe-west1.firebasedatabase.app"  // ← DŮLEŽITÉ!
};
```

3. **ULOŽTE** soubor (Ctrl + S)

### Krok 5: Testování

1. **Obnovte** stránku aplikace v prohlížeči (F5)
2. Otevřete **konzoli** prohlížeče (F12)
3. Měli byste vidět: `Firebase úspěšně inicializován`
4. Zkuste publikovat test

---

## ❓ ŘEŠENÍ PROBLÉMŮ

### Chyba: "Firebase není nakonfigurován"
✅ Zkontrolujte, že jste správně zkopírovali konfiguraci do `firebase-config.js`
✅ Ujistěte se, že soubor obsahuje `export const firebaseConfig = {`
✅ Restartujte webový server a obnovte stránku

### Chyba: "Permission denied"
✅ Zkontrolujte, že jste vytvořili Realtime Database
✅ Ujistěte se, že jsou pravidla nastavena na "test mode"
✅ V Firebase Console → Realtime Database → Rules by mělo být:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

### Chyba: "Database not found"
✅ Přidejte `databaseURL` do konfigurace
✅ URL musí obsahovat správnou region (europe-west1)
✅ Formát: `https://PROJECT_ID-default-rtdb.REGION.firebasedatabase.app`

### Konzole zobrazuje chyby CORS
✅ Restartujte lokální server
✅ Obnovte stránku (Ctrl + Shift + R)
✅ Zkontrolujte připojení k internetu

---

## 🔒 ZABEZPEČENÍ (pro produkční použití)

Aktuálně jsou pravidla nastavena na "test mode" - kdokoliv může číst/zapisovat.

**Pro produkční použití změňte pravidla:**

```json
{
  "rules": {
    "tests": {
      ".read": true,
      ".write": "auth != null"
    },
    "results": {
      ".read": "auth != null",
      ".write": true
    }
  }
}
```

---

## 📱 ALTERNATIVA: Použití bez Firebase

Pokud nechcete nastavovat Firebase hned teď:

1. **Testy můžete stahovat jako JSON soubory**
   - Po vytvoření testu se zobrazí možnost stažení
   
2. **Výsledky žáků se budou ukládat lokálně**
   - Použijte localStorage nebo stažení JSON

3. **Omezení:**
   - Testy nelze sdílet odkazem
   - Výsledky se neukládají centrálně
   - Každý počítač má vlastní data

---

## ✅ KONTROLNÍ SEZNAM

- [ ] Firebase projekt vytvořen
- [ ] Webová aplikace zaregistrována
- [ ] Realtime Database vytvořena (europe-west1)
- [ ] Pravidla nastavena na "test mode"
- [ ] Konfigurace zkopírována do `firebase-config.js`
- [ ] `databaseURL` je správně vyplněná
- [ ] Soubor uložen
- [ ] Stránka obnovena (F5)
- [ ] Konzole zobrazuje "Firebase úspěšně inicializován"

---

## 🆘 POTŘEBUJETE POMOC?

1. Otevřete konzoli (F12) a zkopírujte chybovou hlášku
2. Zkontrolujte Firebase Console → Realtime Database → Data
3. Ověřte, že máte aktivní internetové připojení

**Časté problémy:**
- Špatně zkopírovaný API klíč → zkopírujte znovu
- Chybí databaseURL → přidejte URL z Realtime Database
- Pravidla blokují přístup → změňte na test mode
- Soubor není uložen → uložte a obnovte stránku

---

**Po nastavení Firebase bude aplikace plně funkční! 🚀**
