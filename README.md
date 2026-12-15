# Midland Global Supply — Kurumsal Web Sitesi

ABD merkezli kauçuk hammadde tedarikçisi Midland Global Supply Inc. için geliştirilen, beş sayfalı, sunucusuz ve derleme gerektirmeyen statik bir web mimarisi.

## Teknik özet

- **Render katmanı:** three.js ile SVG yollarından `ExtrudeGeometry` üzerinden prosedürel olarak üretilen 3D logo; `MeshPhysicalMaterial` (clearcoat) ve PMREM tabanlı ortam aydınlatmasıyla fiziksel tabanlı render (PBR).
- **Hareket motoru:** GSAP ScrollTrigger ile kaydırma ilerlemesine bağlı, `pin`/`scrub` destekli zaman çizelgeleri; `matchMedia` ile cihaza ve hareket tercihine göre koşullu animasyon bağlamları.
- **Tipografik animasyon:** Karakter düzeyinde ayrıştırılan, kare başına sınırlandırılmış ve font yüklemesiyle senkronize çalışan, `aria-label` ile erişilebilirliği korunan yazım efekti.
- **Coğrafi görselleştirme:** Equal Earth projeksiyonu ve 1:50m TopoJSON verisiyle üretilen vektör harita; piksel uzayında geometri sadeleştirme, büyük daire (great-circle) enterpolasyonlu rota modellemesi, UN/LOCODE liman etiketleri ve `getPointAtLength` ile yörünge üzerinde gerçek zamanlı gemi kinematiği.
- **Stil mimarisi:** CSS custom property tabanlı tasarım token sistemi, `color-scheme` kapsamlama ve `light-dark()` ile bölüm bazlı tema çözümleme, `clamp()` ile akışkan tipografi.
- **Performans ve erişilebilirlik:** `IntersectionObserver` ile görünürlüğe bağlı render döngüsü yönetimi, geç yüklenen görseller, yerel olarak paketlenmiş kütüphaneler, `prefers-reduced-motion` desteği ve WCAG uyumlu kontrast.

## Sayfalar

`index.html` ana sayfa · `rubber.html` kauçuk ve karbon siyahı · `polymers.html` talep üzerine polimerler · `about.html` şirket ve pazarlar · `contact.html` iletişim ve teklif formu

## Çalıştırma

```bash
python3 -m http.server 8000
```

Ardından tarayıcıda http://localhost:8000 adresini açın. ES modülleri nedeniyle site dosyaya çift tıklanarak değil, yerel sunucu üzerinden açılmalıdır.

## Not

Teklif formları önizleme modundadır, henüz gönderim yapmaz. Fotoğraflar Unsplash kaynaklıdır, haritadaki rotalar temsilidir.
