# 📚 Testovací webová aplikace

Moderní webová aplikace pro vytváření a vyplňování testů s automatickým hodnocením.

## 🎯 Hlavní funkce

### 👨‍🏫 Aplikace učitele
- Nahrání testu z Word dokumentu (.docx)
- Automatické parsování otázek, odpovědí a správných řešení
- Podpora obrázků (vložené nebo URL odkazy)
- Nastavení hodnocení (známky 1-5) pomocí posuvníků
- Generování odkazu pro žáky
- Zobrazení výsledků všech žáků v přehledné tabulce
- Export výsledků do CSV
- **Přihlášení heslem** 

### 👨‍🎓 Aplikace žáka
- Vyplnění osobních údajů (jméno, příjmení, třída)
- Responzivní rozhraní pro PC i mobilní zařízení
- Postupné vyplňování otázek s vizuální indikací průběhu
- Možnost navigace mezi otázkami (zpět/vpřed)
- Automatické vyhodnocení po odevzdání
- Zobrazení správných odpovědí a detailního rozboru

## 🎨 Design

- Moderní čistý design bez emoji
- Decentní stíny a jemné přechody
- Responzivní layout (mobil + tablet + desktop)
- Přístupná barevná paleta
- Intuitivní uživatelské rozhraní

## 📝 Formát Word souboru

Word dokument (.docx) by měl mít následující strukturu:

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
```

### Pravidla formátování:
- ✅ Každá otázka začíná číslem a tečkou (např. "1. ")
- ✅ Odpovědi jsou označeny písmeny A-D s závorkou (např. "A) ")
- ✅ Správná odpověď: "Správná: X" (kde X je A, B, C nebo D)
- ✅ Obrázky: vložte přímo do Wordu nebo použijte URL odkaz

### Příklad s obrázkem:
```
1. Jaká je tato vlajka?
https://example.com/flag.png
A) Česká republika
B) Slovensko
C) Polsko
D) Rakousko
Správná: A
```

### 2. Použití aplikace

**Pro učitele:**
1. Klikněte "Vstup pro učitele"
2. Přihlaste se heslem: `ucitel`
3. Nahrajte Word dokument s testem
4. Nastavte hodnocení pomocí posuvníků
5. Zadejte název testu a publikujte
6. Zkopírujte odkaz a pošlete žákům emailem

**Pro žáky:**
1. Otevřete odkaz od učitele
2. Vyplňte jméno, příjmení a třídu
3. Vyplňte test (můžete se pohybovat mezi otázkami)
4. Odevzdejte test
5. Podívejte se na výsledky a správné odpovědi

## 💾 Ukládání dat


### Režim 1: Lokální ukládání (výchozí)
- Data se ukládají v localStorage prohlížeče
- ✅ Žádné nastavování, funguje okamžitě
- ✅ Není potřeba internet
- ⚠️ Žáci musí používat stejný počítač jako učitel
- ⚠️ Data se smažou při vyčištění prohlížeče



## 📦 Struktura projektu

```
testy/
├── index.html                    # Úvodní stránka
├── ucitel.html                   # Aplikace učitele
├── zak.html                      # Aplikace žáka
├── styles.css                    # Styly (moderní design)
├── ucitel.js                     # Logika učitelské aplikace
├── zak.js                        # Logika žákovské aplikace
├── firebase-config.js            # Konfigurace Firebase
├── README.md                     # Tento soubor
├── FIREBASE_NAVOD.md            # Návod na Firebase
├── NAVOD_VYTVORENI_TESTU.txt    # Návod na tvorbu testů
├── UKAZKOVY_TEST.txt            # Ukázkový test
└── UKAZKOVY_TEST_S_OBRAZKY.txt  # Ukázka s obrázky
```

## � Responzivní design

Aplikace je plně optimalizována pro:
- 📱 Mobilní telefony (portrait i landscape)
- 📱 Tablety
- 💻 Desktop počítače
- 🖥️ Velké monitory

## 🔒 Bezpečnost

### Aktuální nastavení:
- Přihlášení učitele heslem
- Ukládání v localStorage (lokální režim)

### Pro produkční použití s Firebase:
- Doporučujeme implementovat Firebase Authentication
- Nastavit bezpečnostní pravidla v Realtime Database
- Použít environment variables pro API klíče

## 📊 Export výsledků

Učitel může exportovat výsledky do CSV formátu:
- Jméno, příjmení, třída
- Počet bodů a úspěšnost
- Známka
- Datum a čas odevzdání

CSV soubor lze otevřít v Excelu nebo Google Sheets.


