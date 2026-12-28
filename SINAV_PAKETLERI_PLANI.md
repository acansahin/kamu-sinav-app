# Sınav Paketleri Planı (Faz 4)

> **Durum: K1–K6 karara bağlandı; yalnızca süre (K7) onay bekliyor.** 28 Aralık 2026.
> Onaylanınca kararlar `PROJECT_PLAN.md` Faz 4 bölümüne taşınır ve bu dosya silinir.

## 1. Ne yapıyoruz?

Kullanıcı kurumunu ve unvanını seçer; uygulama ona yalnızca kendi sınavının derslerini,
soru dağılımını, denemesini ve geri sayımını gösterir. Satılan şey **unvan paketidir**:
"Çevre, Şehircilik ve İklim Değişikliği Bakanlığı – İnşaat Mühendisi" ayrı, aynı
bakanlığın "Memur" unvanı ayrı pakettir.

**Pilot:** Çevre, Şehircilik ve İklim Değişikliği Bakanlığı (ÇŞİDB), **Memur** unvanı.
Yazılı sınav 27 Şubat 2027.

**Temel ilke:** soru unvana değil **mevzuata** aittir. 657 soruları bir kez yazılır, her
paket onlara başvurur. GYS Akademi de böyle çalışıyor: 657 dersi, incelenen ve bu dersi
içeren üç pakette de aynı 1.486 soru.

### Bu planda olmayanlar

- iPhone sürümü, web satışı, video, düello, Türkiye geneli sıralama
- Zorunlu üyelik (bkz. §7)
- Bütün bakanlıkların listelenmesi: içeriği hazır olmayan sınav satılmaz

## 2. Kararlar

| # | Karar | İçerik | Durum |
|---|---|---|---|
| K1 | Pilot sınav | ÇŞİDB Memur: 50 soruluk tek liste, en az yeni içerikle tamamlanan sınav | ✅ Karar |
| K2 | Ürün birimi | **Kurum + unvan başına bir paket** | ✅ Karar |
| K3 | Paket kapsamı | Paket, o unvanın sınavındaki **bütün** dersleri açar; 657 gibi ortak dersler de içindedir | ✅ K2'nin sonucu |
| K4 | Mevcut `tam_erisim` alıcıları | Alıcı yok, geçiş hakkı gerekmiyor. Ürün hâlâ satışta olduğu için kapatmadan önce Console'dan sipariş sayısına bir kez daha bakılır | ✅ Karar |
| K5 | Ortak dersler ürünü | **Yok.** Ortak dersler ayrıca satılmaz; `tam_erisim` ilk paketle birlikte yeni satışa kapanır | ✅ Karar |
| K6 | Fiyat | Unvan paketi **şimdilik 999 ₺**. GYS Akademi'nin incelenen dört paketi 1.200–1.750 ₺ | ✅ Karar |
| K7 | Süre | Satın alınan paket kalıcıdır, abonelik yok. Aynı unvanın sonraki sınavı yeni pakettir | Onay bekliyor |

Play ürün kimlikleri sonradan **değiştirilemez**. Biçim: `paket_<kurum>_<unvan>_<yıl>`.

### K2 ve K5'in sonuçları

- **Paketi olmayan kullanıcının satın alabileceği bir şey kalmaz.** Yalnızca ücretsiz ilk
  konuları görür. İlk gün tek paket ÇŞİDB Memur olursa öteki bütün kurumların adayları bu
  durumdadır; bu yüzden ikinci paket hızla gelmelidir (§8).
- **Pilotta olmayan hazır dersler satılamaz.** Anayasa, Türkçe, Sayısal Mantık, Etik,
  Coğrafya gibi dersler, onları içeren ilk pakete kadar yalnızca ücretsiz konularıyla
  görünür. İçişleri Şef paketi bunların çoğunu yeniden satışa açar.
- **İkinci unvan alan kullanıcı ortak dersleri tekrar öder.** Play tek seferlik üründe
  aradaki farkı düşmez. Satın alma ekranı, seçilen paketin hangi derslerinin kullanıcıda
  zaten açık olduğunu gösterir.
- **Yanlış unvan satın alınabilir.** Satın alma düğmesinin üstünde kurum, unvan ve sınav
  tarihi açıkça yazar.
- Her unvan için Play Console'da ayrı ürün açılır. Ürün, paketin içeriği onaylanınca
  açılır; önceden topluca açılmaz.

## 3. İçerik modeli

Yeni klasör: `content/exam-packages/<sinavId>.json`. Dosya kurum sınavını tanımlar; içindeki
**her unvan ayrı bir pakettir** ve kendi ürün kimliği ile yayın durumu vardır.

```jsonc
{
  "id": "csidb-2027",
  "institution": { "id": "csidb", "name": "Çevre, Şehircilik ve ...", "shortName": "ÇŞİDB" },
  "writtenExamDate": "2027-02-27",
  "source": {
    "url": "https://personel.csb.gov.tr/...",
    "distributionStatus": "secondary",  // official | secondary
    "verifiedAt": "2026-12-10"
  },
  "titles": [
    {
      "id": "memur",
      "name": "Memur",
      "productId": "paket_csidb_memur_2027",
      "status": "preparing",            // preparing | published
      "examKind": "gorevde-yukselme",
      "questionCount": 50,
      "durationSeconds": 4500,
      "passingScore": 60,
      "distribution": [
        { "subjectId": "657-dmk", "label": "657 sayılı Devlet Memurları Kanunu", "count": 8 }
      ]
    }
  ]
}
```

`distribution` satırı isteğe bağlı `topicIds` alır: bazı ilanlar bir dersin yalnızca belli
kısımlarını soruyor (Anayasa'nın ilk üç kısmı gibi).

### Derleme kapıları (`src/lib/content/exam-packages.ts`)

`published` durumundaki paket şu hâllerde **build'i kırar**:

1. Dağılım toplamı soru sayısına eşit değil.
2. Bilinmeyen ders veya konu var.
3. Dağılım `secondary` kaynaktan geliyor. Resmî ilanla doğrulanmamış paket satılamaz.
4. Bir dersin yayındaki soru sayısı, sınavdaki sayısının 5 katından az.
5. Aynı konu iki dilimde birden sayılmış.

`preparing` durumundaki pakette aynı ihlaller uyarıdır ve paket satın alınamaz. Ürün
kimliğinin iki unvanda kullanılması ise her durumda hatadır.

`content-integrity` testi her dersin genel deneme şablonlarında bulunmasını istiyor. Yalnızca
bir pakete ait ders (Hemşirelik gibi) eklenince bu kural "şablonda veya bir pakette" olarak
genişletilmeli.

## 4. İçerik durumu (28 Aralık 2026)

**Düzeltme:** planın ilk hâli "7 ders ve 320 soru yazılacak" diyordu. Bu, eski bir yerel
kopyaya bakılarak yazılmıştı ve yanlıştı. Memur içeriği 21 Aralık'ta ana dala girmiş.

| Paket | İçerik | Kalan iş |
|---|---|---|
| ÇŞİDB Memur | Ana dalda yayında: 10 dersin 10'u, her derste sınavdaki sayının en az 9 katı soru | Resmî konu dağılımı |
| ÇŞİDB Şube Müdürü (İdari, Teknik) | 834 soru PR #28'de, birleştirilmedi | PR kararı, paket tanımı, resmî dağılım |
| ÇŞİDB ek sorular | 466 taslak soru PR #29'da | İnceleme |
| Sağlık Bakanlığı, 28 unvan | 17.789 taslak soru, depoda değil | Aşağıda |

`ortak-mevzuat` ve `csidb-mevzuati` derslerinde her konu ilanda ayrı bir ders sayılır. Paket
bu yüzden derse değil **konuya** bağlanır (`topicIds`).

### Sağlık Bakanlığı soruları alınmadan önce

1. **Sayfa boyutu.** Bugünkü yapıyla test sayfaları yaklaşık 240 MB, `/arama` ve
   `/yanlislarim` yaklaşık 20'şer MB büyür. Testler, arama ve tekrar da `/deneme` gibi
   soruları çalışma anında okumalı.
2. **Onay.** Hepsi `ai-draft`. Klinik konuları o meslekten birinin okuması gerekir.
3. **Kaynak.** 15.827 soruda kaynak "lisans/önlisans ders içeriği" gibi genel bir ifade;
   `kaynak` dersleri için istenen doğrulanabilir kaynak değildir. 1.673 soruda madde var.
4. **Şık sayısı.** Sorular 4 şıklı, havuzun geri kalanı 5 şıklı. Şema ikisine de izin veriyor.
5. **Dağılım.** Resmî tabloda ilk 15 soru konulara dağıtılmış, kalan 35 soru dağıtılmamış.
   Paket şeması "bu konulardan toplam 35" diyebilmeli.
6. **Takvim.** Resmî ilan yok; Mayıs 2027 yalnızca haber. Başlangıç Memur + VHKİ: 515 soru,
   neredeyse hepsi maddeye dayalı.

## 5. Ekranlar

| Ekran | Değişiklik |
|---|---|
| Ana sayfa | Sınav seçilmemişse "Hangi sınava hazırlanıyorsun?" kartı. Seçilmişse kurum, unvan ve sınava kalan gün |
| `/sinavlar` (yeni) | Aranabilir kurum listesi: önce yayında olanlar, altta "Hazırlanıyor" |
| `/sinavlar/[sinav]` (yeni) | Kurumun unvan listesi; her unvanda fiyat veya "Hazırlanıyor" |
| `/sinavlar/[sinav]/[unvan]` (yeni) | Paket sayfası: ders dağılımı, tarih, kaynak, satın alma |
| `/konular`, `/testler` | Seçili sınavın dersleri önce ve "sınavda 8 soru" etiketiyle; "Tüm dersler" ile hepsi |
| `/deneme` | Seçili unvanın denemesi başta; paket yayında değilse "hazırlanıyor" notu. Genel denemelerin yalnızca erişim koduyla açanlara gösterilmesi **Aşama 4'te**: `tam_erisim` satıştayken alıcıya söz verilen içeriktir |
| Ayarlar | Sınavı değiştir / kaldır |

- Alt menüye **yedinci sekme eklenmez**; altı sekme zaten dolu. Giriş ana sayfa ve
  Ayarlar'dandır.
- Seçim atlanabilir. Seçmeyen kullanıcı bugünkü uygulamayı görür.
- Seçim `StudySettings` içine isteğe bağlı bir alan olarak yazılır. Böylece yedeğe ve
  ileride eşitlemeye kendiliğinden girer; indeks değişmediği için Dexie göçü gerekmez.
- Veritabanı açılamazsa bütün dersler gösterilir.
- Paketi kaldırılmış bir seçim sessizce "seçilmemiş" sayılır.

- Fiyat ve satın alma düğmesi Aşama 4'te eklenir; paket sayfasında şimdilik yoktur.
- Kurum arama kutusu altı kurumdan sonra görünür.

**Not:** Kullanılmayan `StudySettings.examDate` alanının yerini `targetExam` aldı. Sınav
tarihi ayarda değil pakette durur; tarih değişirse geri sayım kendiliğinden düzelir.

## 6. Teknik işler

### 6.1 Önce çözülmesi gereken: sayfa boyutu

Üç sayfa soru havuzunun tamamını HTML'e gömüyor (18 Eylül derlemesi, 2.275 soru):

| Sayfa | HTML |
|---|---|
| `/deneme` | 3,1 MB |
| `/yanlislarim` | 3,1 MB |
| `/arama` | 2,3 MB |

Boyut soruyla doğru orantılı büyür: 10.000 soruda `/deneme` yaklaşık 14 MB olur. Çözüm,
soruları çalışma anında `public/content/questions/**` altındaki dosyalardan okumak. Bu
dosyalar zaten pakette. Dikkat edilecekler:

- Adres `basePath` ile kurulmalı (Pages alt dizinde, Android kökte).
- Yükleme ve hata durumu ekranda gösterilmeli.
- Çevrimdışı çalışma Android'de ve service worker'da ayrıca test edilmeli.

**`/deneme` yapıldı:** 3,1 MB'tan 48 KB'a indi. Sorular `lib/content/question-loader.ts` ile
okunuyor ve "tümünü indir" listesinde. Tarayıcıda çevrimdışı denendi; Android cihazda
Aşama 4 testlerinde denenecek. Diğer iki sayfa havuz 5.000 soruya varmadan yapılır.

### 6.2 Satın alma

Bugün hak tek bir evet/hayırdır (`fullAccess`). Paketler için **sahip olunan ürün
listesine** dönüşür.

| Dosya | Değişiklik |
|---|---|
| `lib/billing/products.ts` | `tam_erisim` çıkar, yerine paket verisinden gelen `paket_*` kimlikleri gelir |
| `lib/billing/native.provider.ts` | Sorgu evet/hayır yerine sahip olunan ürünleri döndürür |
| `lib/billing/entitlement.ts` | "Bu ders açık mı?" kararı ürün listesinden verilir |
| `lib/billing/entitlement-cache.ts` | Tek bayrak yerine ürün listesi saklar; eski biçimli kayıt yok sayılır |
| `lib/billing/entitlement-resolver.ts` | Önbellekteki **herhangi bir** ürün cevapta yoksa ikinci kez sorulur |
| `lib/stores/entitlement.ts` | Eşitlik kontrolü ürün listesini de karşılaştırır; yoksa yeni satın alma ekrana yansımaz |
| `features/billing/*` | Satın alma ekranı ve kilit metinleri pakete göre |

Değişmeyen kurallar: çağrılar tek kuyruktan geçer, hak localStorage'da kalır, erişim kodu
ayrı kayıttadır ve tam erişim açar.

Kilit kuralı: bir ders, kullanıcının sahip olduğu **herhangi bir** pakette geçiyorsa
açıktır. Deneme yalnızca kendi unvan paketiyle açılır. Kilitli bir derse dokunan kullanıcı
seçili unvanının paket sayfasına, seçimi yoksa `/sinavlar`a gider; çünkü aynı ders birden çok
pakette bulunabilir. Her yeni ders `FREE_TOPIC_BY_SUBJECT` haritasına eklenir.

**Geçiş kontrolü:** `tam_erisim` ilk pakete kadar satışta kalıyor. Yayından önce
Console'da gerçek bir sipariş görünürse o alıcının erişimi korunur ve ürün koddan
çıkarılmaz. Erişim kodları tam erişim açmaya devam ettiği için `fullAccess` kavramı kalır.

### 6.3 Metinler

Mağaza açıklaması ("12 ders", "soru havuzunun tamamı"), Tam Erişim ekranı (yerini paket
sayfası alır) ve kullanım
koşulları birlikte güncellenir. Kurum adı kullanıldığı için "resmî değildir" uyarısı
paket sayfasında da yer alır.

## 7. Üyelik

**Pilotta üyelik yok.** Play satın almayı Google hesabına bağladığı için gerekmiyor ve
"hesap gerekmez, veri toplanmaz" sözümüz korunuyor.

Şunlardan biri yapılmaya karar verilince açılır: cihazlar arası eşitleme, iPhone/web
sürümü, Türkiye geneli deneme sıralaması. Kod hazır (e-posta koduyla giriş, eşitleme,
veritabanı kuralları). Açmadan önce:

1. Gizlilik metnine veri sorumlusunun adı ve adresi yazılır.
2. Yurt dışına veri aktarımı (sunucu Frankfurt'ta) için hukukçu görüşü alınır.
3. Play veri güvenliği formu ve mağaza metni güncellenir; hesap silme yolu sınanır.
4. Yalnızca e-posta, kurum ve unvan istenir. Telefon istenmez.

"Hazırlanıyor" sınavlar için talep ölçümü üyeliksiz yapılır: "Haber ver" düğmesi hazır
bir e-posta açar.

## 8. Aşamalar

| Aşama | İş | Bitti sayılması için | Hedef |
|---|---|---|---|
| **0. Hazırlık** | Kalan karar (K7); resmî ilan metni; Duet sorularının bulunması | Dağılım resmî belgeyle doğrulandı | 4 Ocak |
| **1. Paket altyapısı** ✅ | Şema, derleme kapıları, `topicIds`, paket verisi | Hatalı paket build'i kırıyor; mevcut testler geçiyor | 8 Ocak |
| **2. Ekranlar** ✅ | Sınav seçimi, paket sayfası, filtreleme, geri sayım, deneme, `/deneme` boyutu | Seçim → ders → deneme akışı uçtan uca testte | 15 Ocak |
| **3. İçerik** | Memur içeriği hazır; kalan iş resmî dağılımın doğrulanması ve dalın ana dala taşınması | Derleme kapıları pakete izin veriyor | 20 Ocak |
| **4. Satın alma** | Ürün listesi, ekranlar, Console'da ÇŞİDB Memur ürünü | Cihazda: yeni alım, iade, çevrimdışı açılış, erişim kodu | 22 Ocak |
| **5. Yayın** | Mağaza metni, görseller, sürüm | Play'de yayında | 27 Ocak |

Hedef tarihler öneridir. Yayın 27 Ocak'ta olursa adayın çalışmak için bir ayı kalır.

**Vazgeçme noktası, 20 Ocak:** içerik onayı yarıdan azsa ÇŞİDB paketi satışa çıkmaz.
Altyapı satış açılmadan yayımlanır ve **`tam_erisim` satışta kalır**; yoksa uygulamada
satılan hiçbir şey olmaz. İlk satılık paket, sınavı daha ileri tarihli bir unvan olur.

### Pilottan sonra

1. İçişleri Şef: 80 sorunun 38'inin dersleri hazır ve K5 ile satış dışı kalan genel kültür,
   Türkçe ve sayısal dersleri yeniden satışa açar. Önce sınav takvimi doğrulanmalı.
2. ÇŞİDB Şube Müdürü (İdari): derslerin yaklaşık yarısı hazır.
3. İnşaat Mühendisi gibi teknik unvanlar: alan dersleri sıfırdan yazılır. ÇŞİDB'nin 27 Şubat
   sınavında unvan değişikliği **yok**; bu paket yeni bir ilan çıkınca hedeflenir.
4. Sonraki unvanlar şu sırayla seçilir: ilan edilmiş tarih, hazır ders oranı, aday sayısı.

## 9. Riskler

| Risk | Etki | Önlem |
|---|---|---|
| Resmî konu dağılımı bulunamaz | Paket satılamaz | Aşama 0'ın ilk işi; ilan kapandığı için bakanlık personelinden veya Gazi Üniversitesi duyurusundan |
| Soru onayı yetişmez | Yayın kayar | 20 Ocak kontrolü; onay ders ders yapılır |
| Yanlış veya eski mevzuat | Güven kaybı | Güncel metinle karşılaştırma; ilan tarihindeki hâl esas alınır |
| Yayına kadar biri `tam_erisim` alır | Ödemiş kullanıcı kilitlenir | Yayından önce Console sipariş kontrolü (§6.2) |
| 999 ₺, az yorumlu bir uygulama için yüksek kalır | Satış gelmez | Ücretsiz konular ve ders tablosu paket sayfasında öne çıkar; fiyat Console'dan değiştirilebilir |
| Tek pakette satış tabanı daralır | Öteki kurumların adayından gelir gelmez | İkinci paketi hızla çıkarmak; "Haber ver" taleplerine göre sıralamak |
| Az indirme (Play'de "10+") | Paket satmaz | Pilot, adayın aradığı kurum adıyla mağazada görünürlüğü de sınar |
| Sınav tarihi değişir | Geri sayım yanlış olur | Tarih pakette tek alandır; kaynak ve doğrulama tarihi ekranda yazar |

## 10. Başarı ölçütü

27 Şubat'tan sonra bakılacaklar: paket satışı, indirme artışı, yeni yorumlar ve kaç soruda
hata bildirildiği. Hedef sayı koymak için veri henüz yok; ilk ölçüm pilotun kendisidir.
