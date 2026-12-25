# Midland Global Supply — Kurumsal Web Sitesi

ABD merkezli kauçuk hammadde tedarikçisi Midland Global Supply Inc. için geliştirilen, İngilizce ve İspanyolca altışar sayfalı, derleme gerektirmeyen statik bir web sitesi. Site Cloudflare Pages üzerinden yayınlanır; teklif formu bir Pages Function ve Resend ile e-posta gönderir.

## Teknik özet

- **Render katmanı:** three.js ile SVG yollarından `ExtrudeGeometry` üzerinden prosedürel olarak üretilen 3D logo; `MeshPhysicalMaterial` (clearcoat) ve PMREM tabanlı ortam aydınlatmasıyla fiziksel tabanlı render (PBR).
- **Hareket motoru:** GSAP ScrollTrigger ile kaydırma ilerlemesine bağlı, `pin`/`scrub` destekli zaman çizelgeleri; `matchMedia` ile cihaza ve hareket tercihine göre koşullu animasyon bağlamları.
- **Tipografik animasyon:** Karakter düzeyinde ayrıştırılan, kare başına sınırlandırılmış ve font yüklemesiyle senkronize çalışan, `aria-label` ile erişilebilirliği korunan yazım efekti.
- **Coğrafi görselleştirme:** Equal Earth projeksiyonu ve 1:50m TopoJSON verisiyle üretilen vektör harita; piksel uzayında geometri sadeleştirme, büyük daire (great-circle) enterpolasyonlu rota modellemesi, UN/LOCODE liman etiketleri ve `getPointAtLength` ile yörünge üzerinde gerçek zamanlı gemi kinematiği.
- **Stil mimarisi:** CSS custom property tabanlı tasarım token sistemi, `color-scheme` kapsamlama ve `light-dark()` ile bölüm bazlı tema çözümleme, `clamp()` ile akışkan tipografi.
- **Performans ve erişilebilirlik:** `IntersectionObserver` ile görünürlüğe bağlı render döngüsü yönetimi, geç yüklenen görseller, yerel olarak paketlenmiş kütüphaneler, `prefers-reduced-motion` desteği ve WCAG uyumlu kontrast.

## Sayfalar

| İngilizce | İspanyolca | İçerik |
|---|---|---|
| `index.html` | `index-es.html` | Ana sayfa |
| `rubber.html` | `rubber-es.html` | Kauçuk ve karbon siyahı kataloğu |
| `polymers.html` | `polymers-es.html` | Plastik ve polimer kataloğu |
| `about.html` | `about-es.html` | Şirket, değerler ve pazarlar |
| `contact.html` | `contact-es.html` | İletişim ve teklif formu |
| `privacy.html` | `privacy-es.html` | Gizlilik politikası |

## Çalıştırma

```bash
python3 -m http.server 8000
```

Ardından tarayıcıda http://localhost:8000 adresini açın. ES modülleri nedeniyle site dosyaya çift tıklanarak değil, yerel sunucu üzerinden açılmalıdır. Bu şekilde açıldığında formlar mail göndermez, "önizleme" mesajı gösterir.

## Teklif formu

Formlar `POST /api/quote` adresine gönderilir. `functions/api/quote.js` (Cloudflare Pages Function) formu doğrular, istenmeyen gönderimleri eler ve talebi Resend üzerinden info@midlandglobalsupply.com adresine HTML e-posta olarak iletir. E-postanın "yanıtla" adresi müşterinin kendisidir. Dosya `work/quote_fn.js` şablonundan üretilir.

## Yayın

- **Sunucu:** NNC Cloudflare hesabında (web@navynightcreative.com) bu repoya bağlı Pages projesi. Build komutu yok, çıktı klasörü `/`. `main` dalına yapılan her yükleme siteyi otomatik günceller.
- **Gizli değişken:** Pages > Settings > Variables and secrets: `RESEND_API_KEY`. İsteğe bağlı: `QUOTE_TO`, `QUOTE_FROM`.
- **Alan adı:** `midlandglobalsupply.com` DNS'i ayrı bir Cloudflare hesabında durur. `www` kaydı Pages projesine CNAME ile bağlanır; Resend'in doğrulama kayıtları da aynı DNS'e eklenir. Google Workspace'in MX, SPF ve DKIM kayıtlarına dokunulmaz.
- `_headers` güvenlik başlıklarını ve önbellek kurallarını tanımlar. Satır içi bir script değişirse CSP'deki sha256 değerleri güncellenmelidir.

## Not

Haritadaki rotalar temsilidir.
