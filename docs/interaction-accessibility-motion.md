# Interaksi, Aksesibilitas, dan Motion

## Pola navigasi yang berlaku

Ranfession memakai flow hybrid: hero pembuka satu layar, lalu halaman cerita dengan native scroll. Ini adalah keputusan produk terbaru dan menggantikan click-to-reveal per fragmen yang tertulis pada PRD awal.

- **Begin** memulai story view.
- Scrolling dan anchor browser memindahkan posisi baca. Scroll tidak membuka Final Click.
- Dots progress di desktop menunjuk ke chapter yang sedang tersedia. Scroll cue juga berupa anchor biasa.
- Wordmark kembali ke opening.
- **Reveal** pada confession membuka kalimat inti dan mem-mount closing.
- **Read again** mengulang journey dari keadaan awal.

Tidak ada snap-scroll atau scroll hijacking. Ukuran teks/zoom boleh membuat dokumen lebih panjang.

## Struktur dan kontrol aksesibilitas

- Hero dan story memakai `main`; story menggunakan `section` yang dihubungkan dengan heading melalui `aria-labelledby`.
- Skip link menyediakan akses langsung ke konten utama.
- Headings diberi `tabIndex=-1` untuk fokus programatik ketika view berubah; fokus keyboard memakai outline kontras.
- Native `button`, `a`, dan `input range` menyediakan aktivasi keyboard yang sesuai.
- Ornamen SVG memiliki `aria-hidden="true"` dan bukan sumber informasi produk.
- Copy visual yang dipecah untuk animasi memiliki salinan screen-reader tanpa animasi. Perubahan confession berada dalam region live polite.
- Label sound, motion, navigation, dan kontrol penting menyebut fungsi, bukan hanya ikon.

## Motion

`useStoryMotion` memakai atribut `data-motion` untuk mendaftarkan kelompok UI yang memang perlu bergerak: label dan garis eyebrow, sapaan, kata pada judul, kartu/fragmen, teks isi, nomor dan indeks bab, ornamen section, tombol, scroll cue, serta divider. Pseudo-element yang membawa aksen visual utama (tanda kutip, frame confession, label hero, bintang footer, dan garis section) telah menjadi elemen DOM agar GSAP dapat menargetkannya. Kata pada judul di-stagger dalam satu timeline; isi dan ornamen lain dianimasikan per kelompok untuk membatasi jumlah trigger.

Entrance hero memakai gerak kata 54px, rotasi kecil, opacity, dan stagger. Saat **Begin** membuka story, elemen yang sudah terlihat pada chapter pertama diputar sebagai entrance; kelompok yang masih di bawah viewport disiapkan pada state awalnya sebelum mendekati trigger. Di story, heading bergerak 42px dengan rotasi kecil dan stagger. Animasi teks memakai transform dan opacity tanpa blur; durasi kata 1,05 detik dengan easing `power1.out` tetap dipertahankan. Dekor, kartu, label, kontrol, dan divider juga masuk dengan gerak yang sama. Geometri target dibaca sekaligus sebelum GSAP memasang pose awal, lalu tween disiapkan sebelum pemicu dipasang; ini menghindari pembacaan layout/style yang diselingi perubahan GSAP pada setiap elemen. Tidak ada refresh tambahan pada frame pertama. Satu master ScrollTrigger mengelola batas masuk 88% dan balik 96% untuk semua animasi directional. Posisi target disimpan dalam urutan ambang, sehingga saat scroll hanya batas yang terlewati yang diproses; nilai animasi dan perilaku reverse tetap sama. Parallax numeral dan orbit latar memiliki trigger scroll tersendiri. Lingkaran dekorasi chapter tetap statis karena rotasinya tidak terlihat. Header, rail, dan benang vertikal membaca masuk sekali ketika story view dimulai lalu tetap stabil selama scroll. Membuka confession menambahkan target baru ke controller yang sama serta refresh posisi setelah closing terpasang. Semua copy tetap tersedia sebagai DOM text; animasi tidak membuka gate selain aksi Final Click.

- Preferensi sistem `prefers-reduced-motion` menghapus entrance yang tidak perlu.
- Jika sistem tidak meminta reduced motion, tersedia kontrol **Reduce motion / Enable motion**.
- Final Click tetap memerlukan aksi pengguna dalam semua mode; reduced motion hanya menghilangkan animasi reveal.
- Audio terpisah dari motion dan juga tidak memulai otomatis.
- GSAP context dibersihkan ketika view atau preferensi berubah.
- Efek visual tidak boleh membuat CTA tertutup atau memerlukan menunggu animasi untuk melanjutkan.

## Kewajiban review manual

Kode dan automated tests tidak menggantikan QA dengan keyboard, screen reader, browser zoom/text enlargement, viewport mobile/desktop, landscape, dan setting reduced motion. Periksa contrast champagne/muted pada ukuran teks kecil. Catat browser/perangkat yang benar-benar dipakai saat melaporkan hasil.

## Current letter composition

See the letter revision in [content authoring](content-authoring.md#letter-experience-revision). The current narrative includes native expandable notes, a page navigator, and ten scenes. The final confession gate remains role-based. `letter-experience.css` supplies the paper/ink art direction. Ink paths use a dedicated GSAP drawing timeline; native disclosure changes refresh cached scroll thresholds. Fixed navigation itself is not transformed by GSAP.

SVG ink targets use their HTML wrapper as the layout anchor: SVG does not expose offsetTop/offsetParent. Invalid SVG offsets previously contaminated the sorted trigger queue and left later text hidden. Refresh also resumes interrupted timelines according to their current scroll region. The E2E scroll regression checks computed opacity across desktop/mobile, both directions, and the unlocked closing.

## Theme switch

The header exposes a keyboard-accessible Light/Dark control. The selected theme is stored in localStorage for the current browser. Shared color tokens switch on the document root; the reading header, progress rail, Pages menu, and horizon section also have light-mode surfaces with readable ink. The switch is independent of sound and motion preferences.

Margin illustrations use a separate GSAP ambient layer with slow sine movement, isolated from entrance transforms. ScrollTrigger pauses this movement outside each section. The revealed closing attaches its own ambient layer when mounted. Reduced motion and the Reduce motion control disable these loops.

Decorative entrances now use the sketch motion profile: postage bounces, flowers swing from their stems, margin sketches fly in from the nearest viewport edge, letter details unfold, the heart springs open, and the closing sprig grows from its base. Nested entrance, scroll, and ambient wrappers own separate transforms. Ambient profiles include sway, rock, pulse, hover, flutter, flight, and a closed orbit. Scroll displacement is smaller on phones. All are managed by the existing GSAP context and disabled by reduced motion.

The confession reveal now spans roughly eight seconds: a drawn heart halo precedes staggered words, followed by petals, ink hearts, stars, ribbon, supporting text, and the closing link. ConfessionBloom mounts only after Final Click and is decorative/aria-hidden. Reduced motion renders the revealed content and ornaments immediately. The heading receives focus after Reveal; native scrolling stays available throughout.

Ambient motion now uses closed multi-step timelines instead of a single yoyo tween. Paper planes bank through a returning flight loop, hearts double-pulse then rest, petals tumble, flowers open, and the ribbon alternately stretches and compresses. SVG detail paths animate independently of the ink stroke: steam rises, petals flex, and paperclips swing. Confession hearts, stars, ribbon, and petals use separate inner groups so the reveal timeline retains its own transforms. Travel distances are reduced on phones; offscreen pause and reduced-motion cleanup remain in effect.

FlowerFinale uses useBouquetMotion in the shared motion module. A section-scoped GSAP context owns stem drawing, leaf growth, petal opening, and center reveal (roughly nine seconds); ScrollTrigger starts the sequence as the garden enters view. Flower sway and light motes pause offscreen. Replay restarts only the bouquet. Reduced motion removes all bouquet timelines and keeps the full illustration readable; the illustration has one descriptive accessible label.
