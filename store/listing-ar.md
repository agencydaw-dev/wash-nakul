# وش ناكل — بيانات App Store Connect

> كل حقل جاهز للنسخ واللصق. عدد الأحرف محسوب (Apple تحسب الأحرف وليس البايتات).
> اللغة الأساسية للتطبيق في App Store Connect: **Arabic**. أضف **English (U.S.)** كلغة ثانية واستخدم القسم الإنجليزي.

---

## 1) الاسم والعنوان الفرعي والنص الترويجي

| الحقل | الحد | العربي | الأحرف |
|---|---|---|---|
| Name (الاسم) | 30 | `وش ناكل - قرار الشلة` | 20 |
| Subtitle (العنوان الفرعي) | 30 | `اختاروا الأكل والمكان بثواني` | 28 |
| Promotional Text (نص ترويجي) | 170 | انظر تحت | ≤170 |

**Promotional Text (عربي):**

```
كل واحد يختار من جواله، والتطبيق يطلع لكم اختيار الشلة بثواني. تعادل؟ الدولاب يحسمها. انتهى زمن «أي شي» و«على كيفكم»!
```

| Field | Limit | English |
|---|---|---|
| Name | 30 | `Wash Nakul: Group Food Picker` |
| Subtitle | 30 | `Decide where to eat, together` |

**Promotional Text (English):**

```
Everyone picks on their own phone and the app finds the group's choice in seconds. A tie? Spin the wheel. No more "anything is fine".
```

> لو كان الاسم «وش ناكل» محجوز في المتجر، جرّب: `وش ناكل؟ قرار الشلة` أو `وش ناكل | محتار الشلة`.

---

## 2) الوصف (Description) — عربي

```
محتارين وش تاكلون؟ «وش ناكل» يحسم القرار بدون نقاش طويل.

كيف يشتغل؟
• اختاروا النوع: أكل، مشروب، أو وين نروح
• كل واحد يحدد اللي يبيه 👍 واللي ما يبيه ✋ (فيتو)
• التطبيق يرتب اختيارات الشلة ويطلع لكم الفائز
• تعادل؟ لفّوا الدولاب وخلوا الحظ يحسمها 🎡

طريقتين للعب:
• كل واحد من جواله: أنشئ غرفة وشارك الكود (٤ أرقام) مع الشلة، وكل واحد يختار من جواله وتشوفون النتيجة مع بعض
• جوال واحد للكل: مرروا الجوال على بعض، كل واحد يختار دوره

ليش «وش ناكل»؟
• سريع: القرار في أقل من دقيقة
• عادل: الفيتو يحترم اللي ما يبي شي معين
• بدون حساب: ادخل والعب على طول، بس اكتب اسمك المستعار
• عربي بالكامل ويدعم الوضع الليلي

النسخة المميزة (اختيارية):
• بدون إعلانات
• أوضاع إضافية: الحلا والفطور
• اشتراك شهري أو سنوي يتجدد تلقائيًا، أو شراء مرة وحدة مدى الحياة

معلومات الاشتراك:
يُخصم المبلغ من حساب Apple عند تأكيد الشراء. يتجدد الاشتراك تلقائيًا ما لم يُلغَ قبل ٢٤ ساعة على الأقل من نهاية الفترة الحالية، ويُخصم التجديد خلال ٢٤ ساعة قبل نهاية الفترة. تقدر تدير الاشتراك أو تلغيه من إعدادات حسابك في App Store بعد الشراء.

عندك مطعم أو كافيه؟ أضفه في «وش ناكل» ويظهر للشلة لحظة القرار (إعلان مموّل يُتفق عليه خارج التطبيق).

سياسة الخصوصية: [PRIVACY_URL]
شروط الاستخدام (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
الدعم: [SUPPORT_URL]
```

## Description — English

```
Can't decide what to eat? Wash Nakul ("what shall we eat?") settles it without the endless back-and-forth.

How it works
• Pick a category: food, drinks, or where to go
• Everyone likes 👍 what they want and vetoes ✋ what they don't
• The app ranks the group's choices and shows the winner
• A tie? Spin the lucky wheel 🎡

Two ways to play
• Everyone on their own phone: create a room, share the 4-digit code, everyone votes and sees the result together
• One phone for all: pass the phone around, each person picks in turn

Why Wash Nakul
• Fast: a decision in under a minute
• Fair: vetoes respect what someone really doesn't want
• No sign-up: just type a nickname and go
• Fully Arabic, with dark mode

Premium (optional)
• No ads
• Extra modes: dessert and breakfast
• Monthly or yearly auto-renewing subscription, or a one-time lifetime purchase

Subscription info
Payment is charged to your Apple Account at confirmation of purchase. Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period; renewal is charged within 24 hours before the period ends. Manage or cancel in your App Store account settings after purchase.

Own a restaurant or café? Get listed in Wash Nakul and appear to groups right when they decide (sponsored listing arranged outside the app).

Privacy Policy: [PRIVACY_URL]
Terms of Use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Support: [SUPPORT_URL]
```

> استبدل `[PRIVACY_URL]` و`[SUPPORT_URL]` بالروابط الحقيقية بعد رفع `store/privacy.html` و`store/support.html`.

---

## 3) الكلمات المفتاحية (Keywords) — حد 100 حرف، فواصل بدون مسافات

> لا تكرر كلمات موجودة في الاسم أو العنوان الفرعي (Apple تفهرسها تلقائيًا).

**عربي (99 حرفًا):**

```
مطاعم,اكل,جوع,غداء,عشاء,طلبات,قهوة,كافيه,اصدقاء,تصويت,دولاب,عجلة الحظ,قرعة,محتار,جمعة,طلعة,وين نروح
```

**English (95 characters):**

```
food,restaurant,dinner,lunch,friends,group,vote,decide,wheel,spin,random,picker,hungry,cafe,eat
```

---

## 4) الفئة (Category)

- **Primary:** Food & Drink (طعام وشراب)
- **Secondary:** Lifestyle (أسلوب الحياة)

---

## 5) تصنيف العمر (Age Rating) — إجابات الاستبيان

| السؤال | الإجابة |
|---|---|
| Cartoon or Fantasy Violence / Realistic Violence / Prolonged Graphic Violence | None |
| Sexual Content or Nudity / Graphic Sexual Content | None |
| Profanity or Crude Humor | None |
| Alcohol, Tobacco, or Drug Use or References | None |
| Mature or Suggestive Themes / Horror or Fear Themes | None |
| Medical or Treatment Information | None |
| Simulated Gambling | None — الدولاب أداة قرار عشوائية فقط، بدون رهان أو جوائز أو مال |
| Contests | None |
| Gambling (real money) | No |
| Loot Boxes | No |
| Unrestricted Web Access | No — الروابط تفتح خرائط/طلب المطعم خارج التطبيق فقط |
| User-Generated Content | No عامّ — الاسم المستعار يظهر فقط لأعضاء نفس الغرفة الخاصة بالكود (إذا طلب الاستبيان تفصيلًا: محتوى محدود داخل غرفة خاصة مؤقتة) |
| Messaging and Chat | No |
| Advertising | Yes (AdMob + قوائم مطاعم مموّلة) |
| Parental Controls / Age Assurance | No |

**التصنيف المتوقع:** 4+ (القرار النهائي من Apple حسب الاستبيان).

---

## 6) خصوصية التطبيق (App Privacy) — إجابات «جمع البيانات»

**Do you or your third-party partners collect data from this app?** → **Yes**

| نوع البيانات (Apple) | المصدر | الغرض (Purposes) | مرتبطة بالمستخدم؟ (Linked) | للتتبع؟ (Tracking) |
|---|---|---|---|---|
| Identifiers → **Device ID** (IDFA/IDFV) | AdMob | Third-Party Advertising, Analytics | No | **Yes** — فقط إذا وافق المستخدم على ATT؛ بدون موافقة لا يُقرأ IDFA |
| Identifiers → **User ID** | Firebase Anonymous Auth (uid)، RevenueCat (App User ID) | App Functionality | Yes | No |
| Purchases → **Purchase History** | RevenueCat / StoreKit | App Functionality | Yes | No |
| Usage Data → **Advertising Data** | AdMob | Third-Party Advertising | No | **Yes** (بعد ATT) |
| Usage Data → **Product Interaction** | AdMob | Third-Party Advertising, Analytics | No | No |
| Location → **Coarse Location** (من عنوان IP) | AdMob | Third-Party Advertising | No | No |
| Diagnostics → **Crash Data**, **Performance Data** | AdMob SDK، Firebase SDK | App Functionality, Analytics | No | No |
| User Content → **Other User Content** (الاسم المستعار + الاختيارات/الأصوات داخل الغرفة) | Firestore | App Functionality | Yes | No |
| Contact Info → **Name**, **Phone Number** (نموذج «أضف مطعمك» لأصحاب المطاعم فقط، اختياري) | Firestore `leads` | Other Purposes (التواصل التجاري مع صاحب المطعم) | Yes | No |

**Data used to track you:** Device ID، Advertising Data (فقط بعد موافقة ATT).
**ما لا نجمعه:** الموقع الدقيق، الصور، جهات الاتصال، البريد، الصحة، المعلومات المالية (Apple تتولى الدفع ولا نرى بيانات البطاقة).

> ملاحظات:
> - إذا أضفت لاحقًا Firebase Analytics أو Crashlytics، حدّث هذا الجدول.
> - إذا فعّلت نموذج موافقة Google (UMP) للمستخدمين في أوروبا، ما يتغير الجدول.
> - بما أن التتبع = Yes، لازم يظهر طلب ATT قبل أي تتبع (النص موجود في app.json: «نستخدم هذا لعرض إعلانات أنسب لك. تقدر ترفض وتظهر لك إعلانات عامة.»).

**Privacy Policy URL:** رابط `store/privacy.html` بعد الاستضافة.

---

## 7) خطة لقطات الشاشة (Screenshots)

**المقاسات المطلوبة (Portrait):**
- **6.9"** (iPhone 16/17 Pro Max): `1320 × 2868` (أو `1290 × 2796`) — مطلوبة
- **6.5"** (iPhone 11 Pro Max / XS Max): `1284 × 2778` (أو `1242 × 2688`) — ارفعها إذا تبي تحكم بالعرض في الأجهزة الأقدم، وإلا Apple تصغّر لقطات 6.9"
- `supportsTablet: false` → لا تحتاج لقطات iPad.

**التصميم:** خلفية تدرّج الهوية (#F0443A → #FF8A3D)، عنوان أبيض كبير بخط Baloo/IBM Plex Sans Arabic أعلى الصورة، لقطة الجوال داخل إطار iPhone تحت العنوان. اتجاه RTL.

| # | الشاشة | العنوان العربي | سطر فرعي | English caption |
|---|---|---|---|---|
| 1 | الرئيسية (اختيار الوضع: أكل/مشروب/وين نروح) | **محتارين وش تاكلون؟** | خلّوا الشلة تقرر بثواني | Can't decide what to eat? |
| 2 | شاشة الاختيار (بلاطات 👍 / ✋) | **كل واحد يختار من جواله** | اللي تبيه 👍 واللي ما تبيه فيتو ✋ | Everyone picks on their phone |
| 3 | الغرفة بكود ٤ أرقام + أفاتار الأعضاء | **غرفة بكود وحدة للشلة** | شارك الكود وابدأوا سوا | One room code for the group |
| 4 | النتيجة (بطاقة الفائز + الترتيب) | **وهذا اختيار الشلة!** | ترتيب عادل يحترم الفيتو | Here's the group's pick! |
| 5 | الدولاب | **تعادل؟ الدولاب يحسمها 🎡** | لفّة وحدة وخلصنا | A tie? Spin the wheel |

> طريقة الالتقاط بدون Xcode: شغّل نسخة development على محاكي سحابي، أو على جوالك بنسخة preview/TestFlight وخذ لقطات (جوال Pro Max يعطي 6.9" مباشرة). ثم ركّب العناوين في Figma/Canva بالمقاس أعلاه.

---

## 8) ملاحظات المراجعة (App Review Information → Notes)

**Sign-in required:** No (anonymous — لا حاجة لحساب تجريبي).
**Contact:** اسمك + جوالك + بريدك (حقول App Review Information).

```
Thank you for reviewing Wash Nakul ("What shall we eat?").

No login is needed. The app signs users in anonymously (Firebase Anonymous Auth) only to sync shared rooms; there is no account to create or delete.

HOW TO TEST SHARED ROOMS (two devices)
1. Device A: Home → choose a mode (e.g. Food) → select "كل واحد من جواله" (each on own phone) → type any nickname → tap "أنشئ غرفة" (Create room). A 4-digit code appears.
2. Device B: Home → same mode → "كل واحد من جواله" → type a nickname → enter the 4-digit code under "عندك كود؟" → tap "ادخل" (Join).
3. On both devices tap items: 👍 = like, ✋ = veto. Tap done; the host reveals the result. If items tie, tap "لف الدولاب" (spin the wheel) — the spin is synced to both devices.
Single-device alternative: choose "جوال واحد للكل" (one phone for all), add 2–3 names, and pass the phone.

IN-APP PURCHASES (Sandbox)
Premium removes ads and unlocks the Dessert and Breakfast modes. Tap a locked mode (🔒) or "النسخة المميزة" on Home to open the paywall. Products: monthly and yearly auto-renewable subscriptions and a lifetime non-consumable, all granting the "premium" entitlement. The paywall shows price, period and links to Privacy Policy and Terms of Use, and includes a "Restore Purchases" button.

ADS & TRACKING
Banner ads are served by Google AdMob. The App Tracking Transparency prompt is shown before any tracking; if declined, only non-personalized ads are shown. Premium users see no ads.

SPONSORED RESTAURANT LISTINGS
Some results show a "مُموَّل" (Sponsored) card for a real, physical restaurant. These are advertising placements that restaurant owners purchase directly from us outside the app (business-to-business advertising for physical businesses). Users never pay for them, and they do not unlock any digital content or features in the app, so In-App Purchase does not apply. The "أضف مطعمك" (Add your restaurant) page only collects a business contact request and opens our WhatsApp/website; no payment happens inside the app.

Contact: [YOUR NAME] — [PHONE] — support@example.com
```

---

## 9) معلومات إضافية لصفحة الإصدار

- **Copyright:** `© 2026 [اسمك أو اسم المؤسسة]`
- **Support URL:** رابط `store/support.html`
- **Marketing URL:** اختياري
- **Version:** 1.0.0 — **What's New** (أول إصدار ما يحتاج)
- **Pricing:** Free (مجاني مع مشتريات داخل التطبيق)
- **Availability:** السعودية ودول الخليج أولًا (أو كل الدول)
- **Export Compliance:** `usesNonExemptEncryption: false` موجودة في app.json → لا حاجة لأسئلة التشفير.
