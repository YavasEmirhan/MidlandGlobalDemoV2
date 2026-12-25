# Midland Global Supply — Kurumsal Web Sitesi

ABD merkezli kauçuk hammadde tedarikçisi Midland Global Supply Inc. için geliştirilen, İngilizce ve İspanyolca altışar sayfalı, derleme gerektirmeyen statik bir web sitesi. Teklif formu Cloudflare Pages Functions ve Resend ile e-posta gönderir.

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

Formlar `POST /api/quote` adresine gönderilir. `functions/api/quote.js` formu doğrular, istenmeyen gönderimleri eler ve talebi Resend üzerinden info@midlandglobalsupply.com adresine HTML e-posta olarak iletir. E-postanın "yanıtla" adresi müşterinin kendisidir.

## Canlıya alma (Cloudflare Pages)

1. Cloudflare > Workers & Pages > Create > Pages > bu repoya bağlanın. Build komutu yok, çıktı klasörü `/`.
2. Settings > Variables and secrets: `RESEND_API_KEY` (secret, Resend panelinden). İsteğe bağlı: `QUOTE_TO`, `QUOTE_FROM`.
3. Resend > Domains: `midlandglobalsupply.com` ekleyin, verdiği DNS kayıtlarını Cloudflare DNS'e girin. Google Workspace'in MX kayıtlarına dokunmayın.
4. Pages > Custom domains: `midlandglobalsupply.com` ve `www.midlandglobalsupply.com`. Alan adı aynı Cloudflare hesabında olmalıdır.
5. `_headers` güvenlik başlıklarını ve önbellek kurallarını tanımlar. Satır içi bir script değişirse CSP'deki sha256 değerleri güncellenmelidir.

## Not

Haritadaki rotalar temsilidir.
