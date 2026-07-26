import React, { createContext, useContext, useState, useEffect } from "react";

// All supported languages
export const LANGUAGES = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "pt", label: "Português", flag: "🇵🇹" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "nl", label: "Nederlands", flag: "🇳🇱" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "pl", label: "Polski", flag: "🇵🇱" },
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "he", label: "עברית", flag: "🇮🇱" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "ko", label: "한국어", flag: "🇰🇷" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
  { code: "bn", label: "বাংলা", flag: "🇧🇩" },
  { code: "ur", label: "اردو", flag: "🇵🇰" },
  { code: "fa", label: "فارسی", flag: "🇮🇷" },
  { code: "id", label: "Indonesia", flag: "🇮🇩" },
  { code: "ms", label: "Melayu", flag: "🇲🇾" },
  { code: "th", label: "ไทย", flag: "🇹🇭" },
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
  { code: "fil", label: "Filipino", flag: "🇵🇭" },
  { code: "uk", label: "Українська", flag: "🇺🇦" },
  { code: "sv", label: "Svenska", flag: "🇸🇪" },
  { code: "no", label: "Norsk", flag: "🇳🇴" },
  { code: "da", label: "Dansk", flag: "🇩🇰" },
  { code: "fi", label: "Suomi", flag: "🇫🇮" },
  { code: "cs", label: "Čeština", flag: "🇨🇿" },
  { code: "el", label: "Ελληνικά", flag: "🇬🇷" },
  { code: "ro", label: "Română", flag: "🇷🇴" },
  { code: "hu", label: "Magyar", flag: "🇭🇺" },
  { code: "sw", label: "Kiswahili", flag: "🇰🇪" },
];

// Translation dictionary — keyed by translation key
export const TRANSLATIONS = {
  // Navigation
  "nav.home": { en: "Home", es: "Inicio", fr: "Accueil", de: "Startseite", pt: "Início", it: "Home", nl: "Home", ru: "Главная", pl: "Strona główna", tr: "Ana Sayfa", ar: "الرئيسية", he: "בית", zh: "首页", ja: "ホーム", ko: "홈", hi: "होम", bn: "হোম", ur: "ہوم", fa: "خانه", id: "Beranda", ms: "Laman Utama", th: "หน้าแรก", vi: "Trang chủ", fil: "Home", uk: "Головна", sv: "Hem", no: "Hjem", da: "Hjem", fi: "Etusivu", cs: "Domů", el: "Αρχική", ro: "Acasă", hu: "Főoldal", sw: "Nyumbani" },
  "nav.browse": { en: "Browse", es: "Explorar", fr: "Parcourir", de: "Durchsuchen", pt: "Explorar", it: "Sfoglia", nl: "Bladeren", ru: "Обзор", pl: "Przeglądaj", tr: "Keşfet", ar: "تصفح", he: "עיון", zh: "浏览", ja: "ブラウズ", ko: "둘러보기", hi: "ब्राउज़", bn: "ব্রাউজ", ur: "براؤز", fa: "مرور", id: "Jelajahi", ms: "Imbas", th: "เรียกดู", vi: "Duyệt", fil: "Tingnan", uk: "Огляд", sv: "Bläddra", no: "Bla gjennom", da: "Gennemse", fi: "Selaa", cs: "Procházet", el: "Αναζήτηση", ro: "Răsfoiește", hu: "Böngészés", sw: "Vinjari" },
  "nav.goLive": { en: "Go Live", es: "Transmitir", fr: "Diffuser", de: "Live gehen", pt: "Transmitir", it: "Vai in diretta", nl: "Ga live", ru: "В эфир", pl: "Na żywo", tr: "Yayına geç", ar: "ابث مباشر", he: "לשדר", zh: "开播", ja: "配信開始", ko: "라이브 시작", hi: "लाइव जाएं", bn: "লাইভ যান", ur: "لائیو جائیں", fa: "پخش زنده", id: "Siaran Langsung", ms: "Siaran Langsung", th: "ออกอากาศ", vi: "Phát trực tiếp", fil: "Mag-live", uk: "В ефір", sv: "Sänd live", no: "Send direkte", da: "Gå live", fi: "Lähetä suoraan", cs: "Jít živě", el: "Ζωντανή μετάδοση", ro: "În direct", hu: "Élő adás", sw: "Enda moja kwa moja" },
  "nav.myStudio": { en: "My Studio", es: "Mi Estudio", fr: "Mon Studio", de: "Mein Studio", pt: "Meu Estúdio", it: "Il mio Studio", nl: "Mijn Studio", ru: "Моя Студия", pl: "Moje Studio", tr: "Stüdyom", ar: "استوديوي", he: "הסטודיו שלי", zh: "我的工作室", ja: "マイスタジオ", ko: "내 스튜디오", hi: "मेरा स्टूडियो", bn: "আমার স্টুডিও", ur: "میرا سٹوڈیو", fa: "استودیوی من", id: "Studio Saya", ms: "Studio Saya", th: "สตูดิโอของฉัน", vi: "Studio của tôi", fil: "Aking Studio", uk: "Моя Студія", sv: "Min Studio", no: "Mitt Studio", da: "Mit Studio", fi: "Studioni", cs: "Moje Studio", el: "Το Studio μου", ro: "Studio-ul meu", hu: "Stúdióm", sw: "Studio Yangu" },
  "nav.following": { en: "Following", es: "Siguiendo", fr: "Abonnements", de: "Folge ich", pt: "Seguindo", it: "Seguiti", nl: "Volgend", ru: "Подписки", pl: "Obserwowane", tr: "Takip edilenler", ar: "متابع", he: "עוקב", zh: "关注", ja: "フォロー中", ko: "팔로잉", hi: "फॉलोइंग", bn: "ফলোয়িং", ur: "فالو-ing", fa: "دنبال‌شده‌ها", id: "Mengikuti", ms: "Mengikuti", th: "กำลังติดตาม", vi: "Đang theo dõi", fil: "Sinusunod", uk: "Підписки", sv: "Följer", no: "Følger", da: "Følger", fi: "Seuraavat", cs: "Sleduji", el: "Ακολουθώ", ro: "Urmăresc", hu: "Követett", sw: "Kufuata" },
  "nav.signIn": { en: "Sign In", es: "Iniciar Sesión", fr: "Se Connecter", de: "Anmelden", pt: "Entrar", it: "Accedi", nl: "Inloggen", ru: "Войти", pl: "Zaloguj się", tr: "Giriş yap", ar: "تسجيل الدخول", he: "התחבר", zh: "登录", ja: "ログイン", ko: "로그인", hi: "साइन इन", bn: "সাইন ইন", ur: "سائن ان", fa: "ورود", id: "Masuk", ms: "Log Masuk", th: "เข้าสู่ระบบ", vi: "Đăng nhập", fil: "Mag-sign in", uk: "Увійти", sv: "Logga in", no: "Logg inn", da: "Log ind", fi: "Kirjaudu sisään", cs: "Přihlásit se", el: "Σύνδεση", ro: "Conectare", hu: "Bejelentkezés", sw: "Ingia" },
  "nav.signOut": { en: "Logout", es: "Cerrar Sesión", fr: "Déconnexion", de: "Abmelden", pt: "Sair", it: "Esci", nl: "Uitloggen", ru: "Выйти", pl: "Wyloguj", tr: "Çıkış yap", ar: "تسجيل الخروج", he: "התנתק", zh: "退出", ja: "ログアウト", ko: "로그아웃", hi: "लॉगआउट", bn: "লগআউট", ur: "لاگ آؤٹ", fa: "خروج", id: "Keluar", ms: "Log Keluar", th: "ออกจากระบบ", vi: "Đăng xuất", fil: "Mag-logout", uk: "Вийти", sv: "Logga ut", no: "Logg ut", da: "Log ud", fi: "Kirjaudu ulos", cs: "Odhlásit se", el: "Αποσύνδεση", ro: "Deconectare", hu: "Kijelentkezés", sw: "Toka" },
  "nav.myProfile": { en: "My Profile", es: "Mi Perfil", fr: "Mon Profil", de: "Mein Profil", pt: "Meu Perfil", it: "Il mio Profilo", nl: "Mijn Profiel", ru: "Мой Профиль", pl: "Mój Profil", tr: "Profilim", ar: "ملفي", he: "הפרופיל שלי", zh: "我的资料", ja: "マイプロフィール", ko: "내 프로필", hi: "मेरा प्रोफ़ाइल", bn: "আমার প্রোফাইল", ur: "میری پروفائل", fa: "پروفایل من", id: "Profil Saya", ms: "Profil Saya", th: "โปรไฟล์ของฉัน", vi: "Hồ sơ của tôi", fil: "Aking Profile", uk: "Мій Профіль", sv: "Min Profil", no: "Min Profil", da: "Min Profil", fi: "Profiilini", cs: "Můj Profil", el: "Το Προφίλ μου", ro: "Profilul meu", hu: "Profilom", sw: "Profaili Yangu" },
  "nav.settings": { en: "Settings", es: "Configuración", fr: "Paramètres", de: "Einstellungen", pt: "Configurações", it: "Impostazioni", nl: "Instellingen", ru: "Настройки", pl: "Ustawienia", tr: "Ayarlar", ar: "الإعدادات", he: "הגדרות", zh: "设置", ja: "設定", ko: "설정", hi: "सेटिंग्स", bn: "সেটিংস", ur: "ترتیبات", fa: "تنظیمات", id: "Pengaturan", ms: "Tetapan", th: "การตั้งค่า", vi: "Cài đặt", fil: "Mga Setting", uk: "Налаштування", sv: "Inställningar", no: "Innstillinger", da: "Indstillinger", fi: "Asetukset", cs: "Nastavení", el: "Ρυθμίσεις", ro: "Setări", hu: "Beállítások", sw: "Mipangilio" },
  "nav.buyCoins": { en: "Buy Coins", es: "Comprar Monedas", fr: "Acheter des Coins", de: "Münzen kaufen", pt: "Comprar Moedas", it: "Acquista Coin", nl: "Munten kopen", ru: "Купить монеты", pl: "Kup monety", tr: "Jeton al", ar: "اشتري عملات", he: "קנה מטבעות", zh: "购买硬币", ja: "コイン購入", ko: "코인 구매", hi: "सिक्के खरीदें", bn: "কয়েন কিনুন", ur: "سکے خریدیں", fa: "خرید سکه", id: "Beli Koin", ms: "Beli Syiling", th: "ซื้อเหรียญ", vi: "Mua xu", fil: "Bumili ng Coins", uk: "Купити монети", sv: "Köp mynt", no: "Kjøp mynt", da: "Køb mønter", fi: "Osta kolikoita", cs: "Koupit mince", el: "Αγορά νομισμάτων", ro: "Cumpără monede", hu: "Érmék vásárlása", sw: "Nunua Sarafu" },
  "nav.subscriptions": { en: "My Subscriptions", es: "Mis Suscripciones", fr: "Mes Abonnements", de: "Meine Abos", pt: "Minhas Assinaturas", it: "I miei Abbonamenti", nl: "Mijn Abonnementen", ru: "Мои подписки", pl: "Moje subskrypcje", tr: "Aboneliklerim", ar: "اشتراكاتي", he: "המנויים שלי", zh: "我的订阅", ja: "マイサブスク", ko: "내 구독", hi: "मेरी सदस्यताएँ", bn: "আমার সাবস্ক্রিপশন", ur: "میری رکنیت", fa: "اشتراک‌های من", id: "Langganan Saya", ms: "Langganan Saya", th: "การสมัครสมาชิกของฉัน", vi: "Đăng ký của tôi", fil: "Mga Subscription ko", uk: "Мої підписки", sv: "Mina Prenumerationer", no: "Mine Abonnementer", da: "Mine Abonnementer", fi: "Tilaukseni", cs: "Moje předplatné", el: "Οι συνδρομές μου", ro: "Abonamentele mele", hu: "Előfizetéseim", sw: "Usajili Wangu" },
  "nav.search": { en: "Search performers...", es: "Buscar artistas...", fr: "Rechercher des artistes...", de: "Künstler suchen...", pt: "Buscar artistas...", it: "Cerca artisti...", nl: "Artiesten zoeken...", ru: "Искать исполнителей...", pl: "Szukaj artystów...", tr: "Sanatçıları ara...", ar: "ابحث عن فنانين...", he: "חפש אמנים...", zh: "搜索表演者...", ja: "パフォーマーを検索...", ko: "퍼포머 검색...", hi: "कलाकार खोजें...", bn: "শিল্পী খুঁজুন...", ur: "فنکاروں کو تلاش کریں...", fa: "جستجوی هنرمندان...", id: "Cari penghibur...", ms: "Cari penghibur...", th: "ค้นหานักแสดง...", vi: "Tìm kiếm người biểu diễn...", fil: "Maghanap ng mga performer...", uk: "Шукати виконавців...", sv: "Sök artister...", no: "Søk artister...", da: "Søg kunstnere...", fi: "Etsi esiintyjiä...", cs: "Hledat umělce...", el: "Αναζήτηση καλλιτεχνών...", ro: "Caută artiști...", hu: "Előadók keresése...", sw: "Tafuta wasanii..." },
  "nav.moderation": { en: "Moderation", es: "Moderación", fr: "Modération", de: "Moderation", pt: "Moderação", it: "Moderazione", nl: "Moderatie", ru: "Модерация", pl: "Moderacja", tr: "Moderasyon", ar: "الإشراف", he: "ניהול", zh: "审核", ja: "モデレーション", ko: "중재", hi: "मॉडरेशन", bn: "মডারেশন", ur: "ماڈریشن", fa: "مدیریت", id: "Moderasi", ms: "Moderasi", th: "การกลั่นกรอง", vi: "Quản lý", fil: "Moderasyon", uk: "Модерація", sv: "Moderering", no: "Moderering", da: "Moderering", fi: "Moderaatio", cs: "Moderace", el: "Συντονισμός", ro: "Moderare", hu: "Moderáció", sw: "Udhibiti" },
  "nav.adminPanel": { en: "Admin Panel", es: "Panel de Admin", fr: "Panneau Admin", de: "Admin-Panel", pt: "Painel Admin", it: "Pannello Admin", nl: "Admin Paneel", ru: "Админ-панель", pl: "Panel Admina", tr: "Yönetim Paneli", ar: "لوحة الإدارة", he: "פאנל ניהול", zh: "管理面板", ja: "管理パネル", ko: "관리 패널", hi: "एडमिन पैनल", bn: "অ্যাডমিন প্যানেল", ur: "ایڈمن پینل", fa: "پنل مدیریت", id: "Panel Admin", ms: "Panel Admin", th: "แผงควบคุม", vi: "Bảng quản trị", fil: "Admin Panel", uk: "Адмін-панель", sv: "Adminpanel", no: "Adminpanel", da: "Adminpanel", fi: "Hallintapaneeli", cs: "Admin Panel", el: "Πίνακας διαχείρισης", ro: "Panou Admin", hu: "Admin Panel", sw: "Paneli ya Msimamizi" },
  "nav.analytics": { en: "Analytics", es: "Analíticas", fr: "Analytique", de: "Analytik", pt: "Análises", it: "Analitica", nl: "Analyses", ru: "Аналитика", pl: "Analityka", tr: "Analitik", ar: "تحليلات", he: "ניתוח", zh: "分析", ja: "アナリティクス", ko: "분석", hi: "विश्लेषण", bn: "অ্যানালিটিক্স", ur: "تجزیات", fa: "تحلیل", id: "Analitik", ms: "Analitik", th: "การวิเคราะห์", vi: "Phân tích", fil: "Analytics", uk: "Аналітика", sv: "Analys", no: "Analyse", da: "Analyse", fi: "Analytiikka", cs: "Analytika", el: "Αναλυτικά", ro: "Analitică", hu: "Analitika", sw: "Uchambuzi" },
  "nav.verificationReview": { en: "Verification Review", es: "Revisión de Verificación", fr: "Examen de Vérification", de: "Verifizierungsprüfung", pt: "Revisão de Verificação", it: "Revisione Verifica", nl: "Verificatie Controle", ru: "Проверка верификации", pl: "Weryfikacja", tr: "Doğrulama İncelemesi", ar: "مراجعة التحقق", he: "סקירת אימות", zh: "验证审核", ja: "認証レビュー", ko: "인증 검토", hi: "सत्यापन समीक्षा", bn: "যাচাইকরণ পর্যালোচনা", ur: "تصدیق کا جائزہ", fa: "بررسی تأیید", id: "Tinjauan Verifikasi", ms: "Semakan Pengesahan", th: "การตรวจสอบยืนยัน", vi: "Xét duyệt xác minh", fil: "Pagsusuri ng Beripikasyon", uk: "Перевірка верифікації", sv: "Verifieringsgranskning", no: "Bekreftelsesgjennomgang", da: "Verifikationsgennemgang", fi: "Vahvistustarkistus", cs: "Kontrola ověření", el: "Έλεγχος επαλήθευσης", ro: "Revizuire Verificare", hu: "Ellenőrzés", sw: "Ukaguzi wa Uthibitisho" },
  "nav.notifPrefs": { en: "Notification Preferences", es: "Preferencias de Notificaciones", fr: "Préférences de Notification", de: "Benachrichtigungseinstellungen", pt: "Preferências de Notificação", it: "Preferenze Notifiche", nl: "Meldingsvoorkeuren", ru: "Настройки уведомлений", pl: "Preferencje powiadomień", tr: "Bildirim Tercihleri", ar: "تفضيلات الإشعارات", he: "העדפות התראות", zh: "通知偏好", ja: "通知設定", ko: "알림 설정", hi: "सूचना प्राथमिकताएँ", bn: "বিজ্ঞপ্তি পছন্দ", ur: "اطلاعاتی ترجیحات", fa: "ترجیحات اعلان‌ها", id: "Preferensi Notifikasi", ms: "Keutamaan Pemberitahuan", th: "การตั้งค่าการแจ้งเตือน", vi: "Tùy chọn thông báo", fil: "Kagustuhan sa Abiso", uk: "Налаштування сповіщень", sv: "Notisinställningar", no: "Varslingspreferanser", da: "Notifikationspræferencer", fi: "Ilmoitusasetukset", cs: "Předvolby oznámení", el: "Προτιμήσεις ειδοποιήσεων", ro: "Preferințe notificări", hu: "Értesítési beállítások", sw: "Mapendeleo ya Arifa" },
  "nav.language": { en: "Language", es: "Idioma", fr: "Langue", de: "Sprache", pt: "Idioma", it: "Lingua", nl: "Taal", ru: "Язык", pl: "Język", tr: "Dil", ar: "اللغة", he: "שפה", zh: "语言", ja: "言語", ko: "언어", hi: "भाषा", bn: "ভাষা", ur: "زبان", fa: "زبان", id: "Bahasa", ms: "Bahasa", th: "ภาษา", vi: "Ngôn ngữ", fil: "Wika", uk: "Мова", sv: "Språk", no: "Språk", da: "Sprog", fi: "Kieli", cs: "Jazyk", el: "Γλώσσα", ro: "Limbă", hu: "Nyelv", sw: "Lugha" },

  // Footer
  "footer.rights": { en: "All rights reserved.", es: "Todos los derechos reservados.", fr: "Tous droits réservés.", de: "Alle Rechte vorbehalten.", pt: "Todos os direitos reservados.", it: "Tutti i diritti riservati.", nl: "Alle rechten voorbehouden.", ru: "Все права защищены.", pl: "Wszelkie prawa zastrzeżone.", tr: "Tüm hakları saklıdır.", ar: "جميع الحقوق محفوظة.", he: "כל הזכויות שמורות.", zh: "保留所有权利。", ja: "全著作権所有。", ko: "모든 권리 보유.", hi: "सर्वाधिकार सुरक्षित।", bn: "সর্বস্বত্ব সংরক্ষিত।", ur: "جملہ حقوق محفوظ ہیں۔", fa: "تمامی حقوق محفوظ است.", id: "Hak cipta dilindungi.", ms: "Hak cipta terpelihara.", th: "สงวนลิขสิทธิ์", vi: "Bảo lưu mọi quyền.", fil: "Nakalaan ang lahat ng karapatan.", uk: "Усі права захищено.", sv: "Alla rättigheter förbehållna.", no: "Alle rettigheter forbeholdt.", da: "Alle rettigheder forbeholdt.", fi: "Kaikki oikeudet pidätetään.", cs: "Všechna práva vyhrazena.", el: "Με επιφύλαξη παντός δικαιώματος.", ro: "Toate drepturile rezervate.", hu: "Minden jog fenntartva.", sw: "Haki zote zimehifadhiwa." },
  "footer.howItWorks": { en: "How It Works", es: "Cómo Funciona", fr: "Comment ça Marche", de: "So funktioniert's", pt: "Como Funciona", it: "Come Funziona", nl: "Hoe het werkt", ru: "Как это работает", pl: "Jak to działa", tr: "Nasıl çalışır", ar: "كيف يعمل", he: "איך זה עובד", zh: "如何运作", ja: "使い方", ko: "이용 방법", hi: "यह कैसे काम करता है", bn: "কীভাবে কাজ করে", ur: "یہ کیسے کام کرتا ہے", fa: "چگونه کار می‌کند", id: "Cara Kerja", ms: "Cara Ia Berfungsi", th: "วิธีการทำงาน", vi: "Cách hoạt động", fil: "Paano ito gumagana", uk: "Як це працює", sv: "Hur det fungerar", no: "Slik fungerer det", da: "Sådan virker det", fi: "Näin se toimii", cs: "Jak to funguje", el: "Πώς λειτουργεί", ro: "Cum funcționează", hu: "Hogyan működik", sw: "Inafanyaje" },
  "footer.tutorials": { en: "Tutorials", es: "Tutoriales", fr: "Tutoriels", de: "Anleitungen", pt: "Tutoriais", it: "Tutorial", nl: "Tutorials", ru: "Учебники", pl: "Poradniki", tr: "Eğitimler", ar: "دروس", he: "מדריכים", zh: "教程", ja: "チュートリアル", ko: "튜토리얼", hi: "ट्यूटोरियल", bn: "টিউটোরিয়াল", ur: "ٹیوٹوریل", fa: "آموزش‌ها", id: "Tutorial", ms: "Tutorial", th: "บทเรียน", vi: "Hướng dẫn", fil: "Mga Tutorial", uk: "Підручники", sv: "Guider", no: "Veiledninger", da: "Vejledninger", fi: "Oppaat", cs: "Tutoriály", el: "Εκπαιδευτικά", ro: "Tutoriale", hu: "Oktatóanyagok", sw: "Mafunzo" },
  "footer.about": { en: "About", es: "Acerca de", fr: "À propos", de: "Über uns", pt: "Sobre", it: "Informazioni", nl: "Over ons", ru: "О нас", pl: "O nas", tr: "Hakkında", ar: "حول", he: "אודות", zh: "关于", ja: "概要", ko: "소개", hi: "बारे में", bn: "সম্পর্কে", ur: "بارے میں", fa: "درباره", id: "Tentang", ms: "Mengenai", th: "เกี่ยวกับ", vi: "Giới thiệu", fil: "Tungkol sa", uk: "Про нас", sv: "Om oss", no: "Om oss", da: "Om os", fi: "Tietoa meistä", cs: "O nás", el: "Σχετικά", ro: "Despre", hu: "Rólunk", sw: "Kuhusu" },
  "footer.whyPantherStream": { en: "Why PantherStream", es: "Por Qué PantherStream", fr: "Pourquoi PantherStream", de: "Warum PantherStream", pt: "Por que PantherStream", it: "Perché PantherStream", nl: "Waarom PantherStream", ru: "Почему PantherStream", pl: "Dlaczego PantherStream", tr: "Neden PantherStream", ar: "لماذا PantherStream", he: "למה PantherStream", zh: "为什么选择PantherStream", ja: "PantherStreamを選ぶ理由", ko: "왜 PantherStream인가", hi: "PantherStream क्यों", bn: "কেন PantherStream", ur: "PantherStream کیوں", fa: "چرا PantherStream", id: "Mengapa PantherStream", ms: "Mengapa PantherStream", th: "ทำไม PantherStream", vi: "Tại sao PantherStream", fil: "Bakit PantherStream", uk: "Чому PantherStream", sv: "Varför PantherStream", no: "Hvorfor PantherStream", da: "Hvorfor PantherStream", fi: "Miksi PantherStream", cs: "Proč PantherStream", el: "Γιατί PantherStream", ro: "De ce PantherStream", hu: "Miért PantherStream", sw: "Kwa Nini PantherStream" },
  "footer.contact": { en: "Contact", es: "Contacto", fr: "Contact", de: "Kontakt", pt: "Contato", it: "Contatti", nl: "Contact", ru: "Контакты", pl: "Kontakt", tr: "İletişim", ar: "اتصل", he: "צור קשר", zh: "联系", ja: "お問い合わせ", ko: "연락처", hi: "संपर्क", bn: "যোগাযোগ", ur: "رابطہ", fa: "تماس", id: "Kontak", ms: "Hubungi", th: "ติดต่อ", vi: "Liên hệ", fil: "Kontak", uk: "Контакти", sv: "Kontakt", no: "Kontakt", da: "Kontakt", fi: "Yhteystiedot", cs: "Kontakt", el: "Επικοινωνία", ro: "Contact", hu: "Kapcsolat", sw: "Wasiliana" },

  // Notifications
  "notif.title": { en: "Notifications", es: "Notificaciones", fr: "Notifications", de: "Benachrichtigungen", pt: "Notificações", it: "Notifiche", nl: "Meldingen", ru: "Уведомления", pl: "Powiadomienia", tr: "Bildirimler", ar: "الإشعارات", he: "התראות", zh: "通知", ja: "通知", ko: "알림", hi: "सूचनाएं", bn: "বিজ্ঞপ্তি", ur: "اطلاعات", fa: "اعلان‌ها", id: "Notifikasi", ms: "Pemberitahuan", th: "การแจ้งเตือน", vi: "Thông báo", fil: "Mga Abiso", uk: "Сповіщення", sv: "Aviseringar", no: "Varsler", da: "Meddelelser", fi: "Ilmoitukset", cs: "Oznámení", el: "Ειδοποιήσεις", ro: "Notificări", hu: "Értesítések", sw: "Arifa" },
  "notif.markAllRead": { en: "Mark all read", es: "Marcar todo como leído", fr: "Tout marquer comme lu", de: "Alle als gelesen markieren", pt: "Marcar tudo como lido", it: "Segna tutto come letto", nl: "Alles markeren als gelezen", ru: "Отметить все прочитанными", pl: "Oznacz wszystkie jako przeczytane", tr: "Tümünü okundu işaretle", ar: "تعليم الكل كمقروء", he: "סמן הכל כנקרא", zh: "全部标为已读", ja: "すべて既読にする", ko: "모두 읽음으로 표시", hi: "सभी को पढ़ा हुआ चिह्नित करें", bn: "সব পঠিত হিসাবে চিহ্নিত করুন", ur: "سب کو پڑا ہوا نشان زد کریں", fa: "همه را خوانده‌شده علامت بزن", id: "Tandai semua dibaca", ms: "Tandai semua telah dibaca", th: "ทำเครื่องหมายว่าอ่านแล้วทั้งหมด", vi: "Đánh dấu tất cả là đã đọc", fil: "Markahan lahat na nabasa", uk: "Позначити всі як прочитані", sv: "Markera alla som lästa", no: "Merk alle som lest", da: "Marker alle som læst", fi: "Merkitse kaikki luetuksi", cs: "Označit vše jako přečtené", el: "Σημείωση όλων ως αναγνωσμένα", ro: "Marchează tot ca citit", hu: "Az összes megjelölése olvasottnak", sw: "Alama zote zimesomwa" },
  "notif.empty": { en: "No notifications yet", es: "Aún no hay notificaciones", fr: "Aucune notification pour l'instant", de: "Noch keine Benachrichtigungen", pt: "Nenhuma notificação ainda", it: "Nessuna notifica ancora", nl: "Nog geen meldingen", ru: "Пока нет уведомлений", pl: "Brak powiadomień", tr: "Henüz bildirim yok", ar: "لا توجد إشعارات بعد", he: "אין עדיין התראות", zh: "暂无通知", ja: "通知はまだありません", ko: "알림이 아직 없습니다", hi: "अभी तक कोई सूचना नहीं", bn: "এখনও কোনো বিজ্ঞপ্তি নেই", ur: "ابھی کوئی اطلاع نہیں", fa: "هنوز اعلانی نیست", id: "Belum ada notifikasi", ms: "Belum ada pemberitahuan", th: "ยังไม่มีการแจ้งเตือน", vi: "Chưa có thông báo", fil: "Wala pang abiso", uk: "Ще немає сповіщень", sv: "Inga aviseringar än", no: "Ingen varsler ennå", da: "Ingen meddelelser endnu", fi: "Ei ilmoituksia vielä", cs: "Zatím žádná oznámení", el: "Δεν υπάρχουν ειδοποιήσεις ακόμα", ro: "Nicio notificare încă", hu: "Még nincs értesítés", sw: "Hakuna arifa bado" },
};

const TranslationContext = createContext();

export function TranslationProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    // Try saved preference, then browser language, then default
    const saved = typeof localStorage !== "undefined" && localStorage.getItem("pwn_language");
    if (saved) return saved;
    if (typeof navigator !== "undefined") {
      const browserLang = navigator.language.split("-")[0];
      if (LANGUAGES.some((l) => l.code === browserLang)) return browserLang;
    }
    return "en";
  });

  useEffect(() => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("pwn_language", language);
    }
    // Set RTL for Arabic, Hebrew, Urdu, Persian
    const isRTL = ["ar", "he", "ur", "fa"].includes(language);
    if (typeof document !== "undefined") {
      document.documentElement.dir = isRTL ? "rtl" : "ltr";
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = (key) => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[language] || entry.en || key;
  };

  // Translate arbitrary text on the fly (for content we haven't pre-keyed)
  const translateText = (text) => {
    if (!text || language === "en") return text;
    // Look for a matching English value in our dictionary
    for (const key in TRANSLATIONS) {
      if (TRANSLATIONS[key].en === text && TRANSLATIONS[key][language]) {
        return TRANSLATIONS[key][language];
      }
    }
    return text; // fall back to original
  };

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t, translateText, languages: LANGUAGES }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) {
    // Fallback if provider missing — shouldn't happen but keeps app safe
    return {
      language: "en",
      setLanguage: () => {},
      t: (k) => k,
      translateText: (t) => t,
      languages: LANGUAGES,
    };
  }
  return ctx;
}