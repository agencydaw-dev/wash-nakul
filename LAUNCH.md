# دليل إطلاق «وش ناكل» على App Store

> المعرّف (Bundle ID): `com.daw.washnakul` · الإصدار: `1.0.0` · Expo SDK 58 · البناء عبر EAS (سحابي، بدون Xcode)
>
> الملفات الجاهزة في المشروع:
> - `eas.json` — إعدادات البناء والرفع
> - `.env.example` — كل المفاتيح المطلوبة مع مكان كل واحد
> - `store/listing-ar.md` — نصوص المتجر، الكلمات المفتاحية، إجابات الخصوصية وتصنيف العمر، ملاحظات المراجعة
> - `store/privacy.html` و `store/support.html` — صفحات جاهزة للاستضافة
> - `scripts/make-icons.py` — يعيد توليد الأيقونات: `python3 scripts/make-icons.py`
>
> ✅ = تم التحقق من صيغة الأمر في توثيق Expo (نوفمبر 2026) · ⚠️ = غير متحقق، راجعه قبل التنفيذ

---

## أ) حساب مطوّر Apple

1. ادخل https://developer.apple.com/programs/enroll/ وسجّل بـ Apple ID عليه **المصادقة الثنائية**.
2. اختر النوع:
   - **Individual (فرد):** الاسم اللي يظهر في المتجر = اسمك الشخصي.
   - **Organization (مؤسسة):** يحتاج **رقم D-U-N-S** للمؤسسة (مجاني من Apple لكن ياخذ أيام) واسم المؤسسة يظهر في المتجر.
3. ادفع **99 دولار سنويًا** (أو ما يعادلها بالريال).
4. انتظر التفعيل (من ساعات إلى يومين). بعدها افتح https://developer.apple.com/account ← Membership details وانسخ **Team ID** (10 أحرف) — تحتاجه في `eas.json` ← `appleTeamId`.
5. في App Store Connect ← **Business** (Agreements, Tax, and Banking): وقّع اتفاقية **Paid Apps** وعبّ بيانات البنك والضرائب. **بدونها ما تشتغل المشتريات داخل التطبيق ولا تقدر تختبرها في Sandbox بشكل كامل.**

---

## ب) إنشاء التطبيق في App Store Connect

1. https://developer.apple.com/account/resources/identifiers ← **+** ← App IDs ← App ← Bundle ID **Explicit**: `com.daw.washnakul`، الوصف: `Wash Nakul`. فعّل **In-App Purchase** (مفعّلة افتراضيًا).
   > EAS ينشئ الـ Bundle ID تلقائيًا أول بناء إذا ما كان موجود، بس الأفضل تنشئه بنفسك.
2. https://appstoreconnect.apple.com ← **Apps** ← **+** ← **New App**:
   - Platforms: **iOS**
   - Name: `وش ناكل - قرار الشلة` (من `store/listing-ar.md`)
   - Primary Language: **Arabic**
   - Bundle ID: `com.daw.washnakul`
   - SKU: `washnakul-ios-001` (أي نص فريد)
   - User Access: Full Access
3. بعد الإنشاء: App Information ← انسخ **Apple ID** (رقم مثل `6739123456`) → ضعه في `eas.json` ← `submit.production.ios.ascAppId`.
4. عبّ الحقول من `store/listing-ar.md`: الفئة (Food & Drink / Lifestyle)، تصنيف العمر، App Privacy، الوصف، الكلمات المفتاحية، روابط الخصوصية والدعم.
5. أضف لغة ثانية **English (U.S.)** من قائمة اللغات أعلى صفحة الإصدار وانسخ النصوص الإنجليزية.

**تعبئة `eas.json`:**
```json
"submit": {
  "production": {
    "ios": {
      "ascAppId": "6739123456",
      "appleTeamId": "AB12CD34EF"
    }
  }
}
```
- `ascAppId` = الرقم من الخطوة 3 (App Information ← Apple ID). ✅
- `appleTeamId` = Team ID من (أ-4). ⚠️ الحقل مدعوم في مرجع eas.json لكن صفحة الرفع ما تشرحه نصًا.

---

## ج) AdMob (الإعلانات)

1. https://admob.google.com ← سجّل ← **Apps** ← **Add app** ← iOS ← «هل التطبيق منشور في المتجر؟» اختر **No** (تربطه بالمتجر بعد النشر).
2. انسخ **App ID** — شكله `ca-app-pub-XXXXXXXXXXXXXXXX~NNNNNNNNNN` (فيه **~**).
3. داخل التطبيق ← **Ad units** ← **Add ad unit** ← **Banner** ← الاسم `result-banner` ← انسخ **Ad unit ID** — شكله `ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN` (فيه **/**).
4. في `.env`:
   ```
   EXPO_PUBLIC_ADMOB_IOS_BANNER=ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN
   ```
5. في `app.json` ← plugins ← `react-native-google-mobile-ads`: **استبدل App IDs التجريبية** بالحقيقية:
   ```json
   "iosAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~NNNNNNNNNN",
   "androidAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~MMMMMMMMMM"
   ```
   القيم التجريبية الحالية (`ca-app-pub-3940256099942544~...`) **لازم تتغير قبل بناء production**، وإلا ما تربح شي.
   > لو ما عندك تطبيق Android الحين، اترك `androidAppId` التجريبي (iOS ما يتأثر).
6. **رسالة ATT/الموافقة:** AdMob ← **Privacy & messaging**:
   - أنشئ رسالة **IDFA explainer** (شرح قبل نافذة التتبع) لتطبيق iOS وانشرها. التطبيق يستدعي `AdsConsent.gatherConsent()` وهي اللي تعرض نافذة ATT — **بدون نشر هذه الرسالة ما تظهر نافذة التتبع**، وراح يرفض المراجع التطبيق إذا صرّحت بالتتبع ولا ظهرت النافذة.
   - (اختياري) أنشئ رسالة **GDPR** للمستخدمين في أوروبا.
7. **app-ads.txt:**
   - AdMob ← Apps ← View all apps ← **app-ads.txt** ← انسخ السطر، شكله:
     ```
     google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
     ```
   - ارفعه كملف `app-ads.txt` في **جذر** النطاق اللي تحطه كـ **Marketing URL** أو **Support URL** في المتجر (مثال: `https://USERNAME.github.io/app-ads.txt`).
   - ⚠️ في GitHub Pages لازم يكون الملف في جذر النطاق نفسه (`USERNAME.github.io`)، مو داخل مستودع فرعي `/repo/`. الأسهل: مستودع اسمه `USERNAME.github.io`، أو نطاق خاص.
8. بعد ما ينشر التطبيق: AdMob ← App settings ← **Link to app store**.

---

## د) RevenueCat (الاشتراك المميز)

**1) المنتجات في App Store Connect** (التطبيق ← Monetization):

| النوع | Product ID | المدة | سعر مقترح |
|---|---|---|---|
| Auto-Renewable Subscription | `washnakul_premium_monthly` | 1 Month | 9.99 ر.س |
| Auto-Renewable Subscription | `washnakul_premium_yearly` | 1 Year | 59.99 ر.س |
| Non-Consumable | `washnakul_premium_lifetime` | — | 99.99 ر.س |

- الاشتراكين في **Subscription Group** واحد اسمه `Premium`.
- لكل منتج: الاسم المعروض والوصف بالعربي والإنجليزي + **لقطة شاشة للمراجعة** (صورة شاشة الدفع) — بدونها يبقى المنتج «Missing Metadata».
- الأسعار اقتراح — القرار لك.
- ⚠️ **أول إصدار:** لازم ترفق المنتجات مع الإصدار نفسه (صفحة الإصدار ← قسم **In-App Purchases and Subscriptions** ← اختارها) قبل الإرسال للمراجعة.

**2) مفاتيح Apple لـ RevenueCat:**
- **In-App Purchase Key** (مطلوب لـ StoreKit 2): App Store Connect ← Users and Access ← **Integrations** ← **In-App Purchase** ← Generate ← نزّل ملف `.p8` واحفظ **Key ID** و **Issuer ID**.
- **App Store Connect API Key** (اختياري، لاستيراد المنتجات تلقائيًا): Users and Access ← Integrations ← **App Store Connect API** ← Team Keys ← Generate (صلاحية **App Manager**).
- **App-Specific Shared Secret** (للإصدارات القديمة من التحقق): صفحة التطبيق ← App Information ← App-Specific Shared Secret ← Manage.
- ⚠️ ملفات `.p8` لا تحطها في المشروع (`.gitignore` يتجاهل `*.p8` أصلًا).

**3) في RevenueCat** (https://app.revenuecat.com):
1. **Create project** ← `Wash Nakul`.
2. **Apps** ← Add ← **App Store** ← Bundle ID `com.daw.washnakul` ← ارفع In-App Purchase Key (`.p8` + Key ID + Issuer ID) والـ Shared Secret (والـ API key إن وجد).
3. **Products** ← Import (أو أضفها يدويًا بنفس الـ Product IDs).
4. **Entitlements** ← New ← المعرّف بالضبط: `premium` ← اربط فيه المنتجات الثلاثة.
5. **Offerings** ← `default` (يكون **Current**) ← Packages:
   - `$rc_monthly` ← الشهري
   - `$rc_annual` ← السنوي
   - `$rc_lifetime` ← مدى الحياة
6. **API keys** ← انسخ **Public app-specific key** لـ iOS (يبدأ `appl_`) ← في `.env`:
   ```
   EXPO_PUBLIC_RC_IOS_KEY=appl_xxxxxxxxxxxxxxxxxxxxxxxx
   ```
   ⚠️ لا تستخدم المفتاح السري (`sk_...`) أبدًا في التطبيق.

**4) اختبار Sandbox:** App Store Connect ← Users and Access ← **Sandbox** ← Test Accounts ← أنشئ حساب ببريد غير مستخدم. على الجوال: الإعدادات ← App Store ← Sandbox Account ← سجّل فيه. ثم اشترِ من نسخة TestFlight/development (ما ينخصم شي).

---

## هـ) Firebase (الغرف + القوائم المموّلة)

1. https://console.firebase.google.com ← **Add project** ← `wash-nakul` (Google Analytics: اختياري، الأفضل **لا** — وإلا حدّث جدول الخصوصية).
2. **Build ← Authentication** ← Get started ← Sign-in method ← **Anonymous** ← Enable ← Save.
3. **Build ← Firestore Database** ← Create database ← **Production mode** ← الموقع: `eur3` أو `me-central2` (الدمام) — **الموقع ما يتغير بعد الإنشاء**.
4. **Project settings ⚙️ ← General ← Your apps ← Web (`</>`)** ← سجّل تطبيق ويب باسم `wash-nakul-app` (بدون Hosting) ← انسخ من `firebaseConfig` إلى `.env`:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=wash-nakul.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=wash-nakul
   EXPO_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abc123
   ```
5. **نشر قواعد الأمان** (`firestore.rules` في جذر المشروع):
   ```bash
   npx firebase-tools login
   npx firebase-tools init firestore      # اختر المشروع الموجود، واقبل firestore.rules (لا تكتب فوقه: اختر N عند سؤال Overwrite)
   npx firebase-tools deploy --only firestore:rules
   ```
   `init` ينشئ `firebase.json` و`.firebaserc`. بديل بدون init: أنشئ `firebase.json` بهذا المحتوى:
   ```json
   { "firestore": { "rules": "firestore.rules" } }
   ```
   ثم: `npx firebase-tools deploy --only firestore:rules --project wash-nakul`
6. **مثال إعلان مموّل** — Firestore ← Start collection ← `sponsored` ← Add document (Auto-ID):

   | الحقل | النوع | مثال |
   |---|---|---|
   | `name` | string | `برجر الحارة` |
   | `line` | string | `سماش برجر طازج — خصم 10% لمستخدمي وش ناكل` |
   | `city` | string | `الرياض` |
   | `tags` | array (string) | `["برجر"]` — **لازم يطابق اسم العنصر في التطبيق حرفيًا** (نفس الاسم في `src/data/modes.ts`) |
   | `active` | boolean | `true` |
   | `mapsUrl` | string | `https://maps.app.goo.gl/...` |
   | `orderUrl` | string | `https://...` (رابط تطبيق التوصيل أو واتساب) |
   | `plan` | string | `basic` / `premium` / `exclusive` |

   - الإيقاف: غيّر `active` إلى `false` (التطبيق يحدّث الكاش كل 10 دقائق).
   - ⚠️ الاستعلام (`active == true` + `tags array-contains`) **قد يطلب فهرس مركّب**. إذا ما ظهر الإعلان، شوف سجل التطوير: Firestore يعطي رابط «create index» مباشر. أو يدويًا: Firestore ← Indexes ← Composite ← Collection `sponsored` ← `active` Ascending + `tags` Arrays.
   - القراءة من التطبيق فقط؛ الكتابة من الكونسول فقط (القواعد تمنع الكتابة من التطبيق).
7. **طلبات المطاعم:** تنحفظ في مجموعة `leads` — تشوفها من الكونسول فقط.
8. **مدة الاحتفاظ 30 يوم (سياسة الخصوصية تعد بها):** لازم تطبّقها فعليًا — إما **TTL policy** في Firestore (Firestore ← TTL ← حقل تاريخ انتهاء في `rooms` و`votes`، يحتاج حقل مثل `expireAt` = وقت آخر نشاط + 30 يوم يكتبه التطبيق)، أو دالة/سكربت حذف دوري. أو عدّل الرقم في `store/privacy.html`.

---

## و) البناء والرفع عبر EAS

```bash
cd ~/Downloads/wash-nakul-app

# 1) تسجيل الدخول لحساب Expo (أنشئ حساب مجاني في expo.dev إذا ما عندك)
npx eas-cli@latest login                 # ✅
npx eas-cli@latest whoami                # ✅ للتأكد

# 2) ربط المشروع بـ EAS (يضيف extra.eas.projectId و owner في app.json)
npx eas-cli@latest init                  # ⚠️ موجود في EAS CLI لكن ما ورد في صفحة الإعداد المرجعية
```

**3) متغيرات البيئة** — طريقة وحدة من اثنتين:

- **(أ) ملف `.env`** (الأبسط): `cp .env.example .env` وعبّه. EAS يرفع ملفات المشروع إلا اللي في `.gitignore`؛ `.gitignore` الحالي يتجاهل `.env*.local` فقط، فملف `.env` **ينرفع ويُقرأ وقت البناء**. كل القيم مفاتيح عامة، بس لا ترفع `.env` لمستودع GitHub عام إذا ما تبي.
- **(ب) متغيرات EAS** (أنظف): لكل متغير:
  ```bash
  npx eas-cli@latest env:set --name EXPO_PUBLIC_RC_IOS_KEY --value appl_xxx --environment production --visibility plaintext   # ✅ (توثيق Expo الحالي)
  ```
  كرّرها لكل متغير في `.env.example` (ولـ `preview` و`development` إذا تحتاجها). في نسخ CLI الأقدم كان اسم الأمر `env:create` بنفس الخيارات ⚠️. لسحبها محليًا: `npx eas-cli@latest env:pull --environment development`.

```bash
# 4) بناء نسخة المتجر (EAS يطلب تسجيل دخول Apple ويولّد الشهادات تلقائيًا — وافق على "Generate new")
npx eas-cli@latest build -p ios --profile production      # ✅ (-p = --platform)

# 5) الرفع لـ App Store Connect / TestFlight
npx eas-cli@latest submit -p ios                          # ✅ يسألك تختار البناء
#    أو مرة وحدة: npx eas-cli@latest build -p ios --profile production --auto-submit   ✅
```

6. **مفتاح App Store Connect API للرفع:** أول `submit` يعرض ينشئ مفتاح تلقائيًا — وافق. أو يدويًا: `npx eas-cli@latest credentials -p ios` ← App Store Connect: Manage your API Key ✅.
7. **رقم البناء:** `appVersionSource: "remote"` + `autoIncrement: true` → EAS يزيد رقم البناء تلقائيًا كل مرة. رقم الإصدار (`1.0.0`) تغيّره بنفسك في `app.json` لكل إصدار جديد للمتجر.
8. **TestFlight:** بعد الرفع بـ 10–30 دقيقة يظهر البناء في App Store Connect ← TestFlight.
   - **Internal Testing:** أضف نفسك (وأي عضو في الفريق) ← حمّل تطبيق TestFlight على الجوال ← ثبّت.
   - **External Testing** (أصحابك): يحتاج مراجعة Beta بسيطة (يوم تقريبًا).
   - جرّب: غرفة بجهازين، شراء Sandbox، الاسترجاع، ظهور نافذة ATT، الإعلان (لا تضغط على إعلاناتك الحقيقية).
9. **الإرسال للمراجعة:** صفحة الإصدار 1.0 ← Build ← اختر البناء ← أرفق منتجات الاشتراك ← الصق **App Review Notes** من `store/listing-ar.md` ← **Add for Review** ← **Submit**.

---

## ز) التجربة على المحاكي

- **Xcode غير مثبّت على هذا الماك**، فـ `npx expo run:ios` ما يشتغل. الخيارات:
  1. **ثبّت Xcode** من App Store (حجمه كبير ~15GB+) ← افتحه مرة ووافق على الرخصة ← بعدها:
     ```bash
     npx expo run:ios
     ```
  2. **بدون Xcode — بناء محاكي سحابي:**
     ```bash
     npx eas-cli@latest build -p ios --profile development   # ✅ ينتج .app للمحاكي (ios.simulator=true في eas.json)
     ```
     تشغيله يحتاج محاكي iOS (يعني Xcode) — مفيد لو بتشغله على ماك ثاني فيه Xcode. ثم: `npx expo start --dev-client`.
  3. **على جوالك مباشرة:** `npx eas-cli@latest build -p ios --profile preview` (توزيع داخلي) — يحتاج تسجيل UDID الجوال: `npx eas-cli@latest device:create` ⚠️ — أو الأسهل: TestFlight من نسخة production.
- لاختبار الواجهة بسرعة: `npx expo start --web` (الإعلانات والمشتريات معطلة على الويب).
- ⚠️ **Expo Go ما يكفي** لأن التطبيق فيه مكتبات native (AdMob، RevenueCat).

---

## ح) قائمة الفحص قبل الإرسال للمراجعة

- [ ] `store/privacy.html` منشور على رابط عام، وبدّلت فيه `support@example.com` و`[OWNER_NAME]` ← الرابط في App Store Connect (App Privacy ← Privacy Policy URL) وفي `.env` ← `EXPO_PUBLIC_PRIVACY_URL`.
- [ ] `store/support.html` منشور ← الرابط في **Support URL**.
  > GitHub Pages: مستودع جديد ← ارفع `privacy.html` و`support.html` (و`app-ads.txt` لو المستودع `USERNAME.github.io`) ← Settings ← Pages ← Deploy from branch `main` / root.
- [ ] لقطات الشاشة 6.9" (و6.5" اختياري) حسب الخطة في `store/listing-ar.md`.
- [ ] نافذة ATT تظهر قبل أي تتبع (رسالة IDFA منشورة في AdMob ← ج-6)، والنص في `app.json` ← `NSUserTrackingUsageDescription` واضح.
- [ ] App IDs الحقيقية لـ AdMob في `app.json` (مو التجريبية) و Banner ID في `.env`.
- [ ] شاشة الاشتراك فيها زر **«استرجاع المشتريات»** ويشتغل.
- [ ] شاشة الاشتراك تعرض لكل خيار: **السعر، المدة (شهري/سنوي)، إنه يتجدد تلقائيًا**، ورابط **سياسة الخصوصية** و **شروط الاستخدام (EULA)** — استخدم شروط Apple القياسية: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/ (ونفس الرابطين في الوصف).
- [ ] المنتجات الثلاثة «Ready to Submit» ومرفقة مع الإصدار، واتفاقية Paid Apps موقّعة.
- [ ] App Privacy معبّأ حسب الجدول في `store/listing-ar.md` (Tracking = Yes).
- [ ] صفحة «أضف مطعمك» ما فيها أي دفع داخل التطبيق — فقط نموذج تواصل وزر واتساب/موقع.
- [ ] جرّبت على TestFlight: غرفة بجهازين، الدولاب متزامن، شراء Sandbox + استرجاع، إخفاء الإعلانات للمشترك، إعلان مموّل يظهر للعنصر الصحيح.
- [ ] مدة حذف الغرف (30 يوم) مطبّقة أو معدّلة في سياسة الخصوصية.
- [ ] App Review Notes ملصوقة، ومعلومات التواصل (اسم + جوال + بريد) معبّأة.

بالتوفيق 🚀
