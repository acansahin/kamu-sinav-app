# Taslak içerik

Bu klasör `npm run content:build` tarafından okunmaz; buradaki dersler uygulamaya girmez.

Yapı `content/subjects/` ile aynıdır. Sorular `source.kind: "ai-draft"` ve
`status: "review"` durumundadır. Bir ders yayına hazır olduğunda:

1. Klasörü `content/subjects/` altına taşıyın.
2. Onaylanan soruları `kind: "original"` ve `status: "published"` yapın.
3. Dersin ilk konusunu `src/lib/billing/entitlement.ts` içindeki `FREE_TOPIC_BY_SUBJECT` haritasına ekleyin.
4. Dersi `content/exam-templates.json` içindeki her deneme şablonunun dağılımına ekleyin.
5. `npm run content:build` ve testleri çalıştırın.

`denemeler/` klasöründe sabit soru listesiyle hazırlanmış deneme taslakları vardır (Memur 50 soru, Şube Müdürü İdari ve Teknik 100'er soru). Uygulamadaki `exam-templates.json` yalnızca ders düzeyinde rastgele dağılımı desteklediği için bu dosyalar derlemeye girmez.

## Ek sorular

`ek-sorular/` klasöründe, `content/subjects/` altında zaten yayında olan konulara eklenmek üzere yazılmış taslak sorular vardır. Dosya adı, eklenecekleri konu dosyasıyla aynıdır (`ek-sorular/<ders>/<konu>.json` → `subjects/<ders>/questions/<konu>.json`). Soru numaraları mevcut numaraların devamıdır, çakışma yoktur. Yayına alırken onaylanan soruları ilgili konu dosyasının sonuna ekleyin ve `kind: "original"`, `status: "published"` yapın.
