// ShOpKU sample data. All NGOs, people and products are FICTIONAL examples for the prototype.
window.SHOPKU_DATA = (function () {
  const ngos = {
    n1: { name: "Persatuan OKU Sejahtera Selangor", short: "POSS", state: "Selangor" },
    n2: { name: "Yayasan Tangan Berdikari", short: "YTB", state: "Kuala Lumpur" },
    n3: { name: "Persatuan Komuniti Pekak Harapan", short: "PKPH", state: "Selangor" },
    n4: { name: "Rumah Seni Inklusif Pulau Pinang", short: "RSIPP", state: "Pulau Pinang" },
    n5: { name: "Persatuan Insan Istimewa Johor", short: "PIIJ", state: "Johor" },
    n6: { name: "Kelab Kerjaya OKU Perak", short: "KKOP", state: "Perak" },
  };

  // disability: shown only when the talent opted in (null = not shown)
  const talents = {
    t1: { name: "Mak Ros", avatar: "👩🏽‍🍳", color: "#FDE68A", ngo: "n1", state: "Selangor",
      disability: { ms: "OKU fizikal", en: "Physical disability" },
      skill: { ms: "Makanan & sambal", en: "Food & sambal" }, rating: 4.9, sold: 1240, since: 2024,
      story: { ms: "Mak Ros, 52, menggunakan kerusi roda selepas kemalangan pada 2019. Resipi sambal bilis arwah ibunya kini menjadi sumber pendapatan utama keluarga. Melalui POSS, dapurnya mendapat sijil MeSTI dan latihan pembungkusan.",
               en: "Mak Ros, 52, has used a wheelchair since an accident in 2019. Her late mother's sambal bilis recipe is now her family's main income. Through POSS her kitchen got MeSTI certification and packaging training." } },
    t2: { name: "Encik Hafiz", avatar: "👨🏻", color: "#BAE6FD", ngo: "n3", state: "Selangor",
      disability: { ms: "OKU pendengaran", en: "Deaf" },
      skill: { ms: "Lipat baju & dobi", en: "Laundry folding & ironing" }, rating: 4.8, sold: 860, since: 2025,
      story: { ms: "Hafiz dan dua rakan Pekak menjalankan servis lipat dan gosok baju dari Shah Alam. Tempahan dibuat melalui aplikasi, jadi tiada panggilan telefon diperlukan — semua komunikasi melalui teks.",
               en: "Hafiz and two Deaf friends run a folding and ironing service in Shah Alam. Bookings come through the app, so no phone calls are needed — everything happens over text." } },
    t3: { name: "Puan Aina", avatar: "👩🏻‍🦯", color: "#DDD6FE", ngo: "n2", state: "Kuala Lumpur",
      disability: { ms: "OKU penglihatan", en: "Visually impaired" },
      skill: { ms: "Urut refleksologi", en: "Reflexology massage" }, rating: 5.0, sold: 410, since: 2024,
      story: { ms: "Aina ialah terapis refleksologi bertauliah dengan pengalaman 12 tahun. Dia kini menerima pelanggan di pusat YTB di Cheras dan juga servis ke rumah.",
               en: "Aina is a certified reflexologist with 12 years' experience. She sees clients at the YTB centre in Cheras and also does home visits." } },
    t4: { name: "Daniel Tan", avatar: "🧑🏻‍🎨", color: "#FBCFE8", ngo: "n4", state: "Pulau Pinang",
      disability: { ms: "Autisme", en: "Autistic" },
      skill: { ms: "Lukisan & seni", en: "Paintings & art" }, rating: 4.9, sold: 156, since: 2025,
      story: { ms: "Daniel, 24, melukis pemandangan George Town dengan warna yang berani. Setiap lukisan asli datang dengan sijil keaslian daripada RSIPP.",
               en: "Daniel, 24, paints George Town scenes in bold colours. Every original comes with a certificate of authenticity from RSIPP." } },
    t5: { name: "Siti Nur", avatar: "👩🏽", color: "#FECACA", ngo: "n5", state: "Johor",
      disability: null,
      skill: { ms: "Kait (crochet)", en: "Crochet" }, rating: 4.7, sold: 530, since: 2025,
      story: { ms: "Siti belajar mengait melalui program PIIJ. Kini dia menghasilkan beg, anak patung dan aksesori yang dijual sehingga ke Singapura.",
               en: "Siti learned crochet through a PIIJ programme. She now makes bags, dolls and accessories that sell as far as Singapore." } },
    t6: { name: "Kumar", avatar: "👨🏾‍🦽", color: "#BBF7D0", ngo: "n6", state: "Perak",
      disability: { ms: "OKU fizikal", en: "Physical disability" },
      skill: { ms: "Lilin & sabun", en: "Candles & soap" }, rating: 4.8, sold: 690, since: 2024,
      story: { ms: "Kumar membuat lilin soya dan sabun semula jadi dari bengkel di Ipoh yang diubah suai untuk kerusi roda. Bau 'Kopi Ipoh' ialah jualan terlarisnya.",
               en: "Kumar makes soy candles and natural soap in an Ipoh workshop adapted for his wheelchair. The 'Ipoh Coffee' scent is his best seller." } },
    t7: { name: "Mei Ling", avatar: "👩🏻", color: "#FED7AA", ngo: "n3", state: "Melaka",
      disability: { ms: "OKU pendengaran", en: "Deaf" },
      skill: { ms: "Batik & jahitan", en: "Batik & tailoring" }, rating: 4.9, sold: 720, since: 2024,
      story: { ms: "Mei Ling ialah pereka batik dan tukang jahit. Dia menerima tempahan ubah suai pakaian dan menghasilkan selendang batik canting tangan.",
               en: "Mei Ling is a batik designer and tailor. She takes alteration jobs and makes hand-drawn batik scarves." } },
    t8: { name: "Amir", avatar: "👨🏽‍💻", color: "#C7D2FE", ngo: "n2", state: "Kuala Lumpur",
      disability: { ms: "OKU fizikal", en: "Physical disability" },
      skill: { ms: "Reka grafik & data", en: "Graphic design & data" }, rating: 4.8, sold: 305, since: 2025,
      story: { ms: "Amir, graduan multimedia, bekerja dari rumah sebagai pereka grafik. Dia juga mereka sarung telefon edisi terhad.",
               en: "Amir, a multimedia graduate, works from home as a graphic designer. He also designs limited-edition phone cases." } },
    t9: { name: "Zul", avatar: "👦🏽", color: "#A7F3D0", ngo: "n1", state: "Selangor",
      disability: { ms: "OKU pembelajaran", en: "Learning disability" },
      skill: { ms: "Cuci kereta", en: "Car wash" }, rating: 4.7, sold: 980, since: 2025,
      story: { ms: "Zul dan pasukannya dilatih oleh POSS dalam cucian kereta tanpa air. Mereka datang ke rumah atau pejabat anda.",
               en: "Zul and his team were trained by POSS in waterless car washing. They come to your home or office." } },
  };

  const categories = [
    { id: "food", icon: "🍲", label: { ms: "Makanan", en: "Food" } },
    { id: "craft", icon: "🧶", label: { ms: "Kraftangan", en: "Crafts" } },
    { id: "fashion", icon: "👗", label: { ms: "Fesyen", en: "Fashion" } },
    { id: "beauty", icon: "🧼", label: { ms: "Kecantikan", en: "Beauty" } },
    { id: "art", icon: "🎨", label: { ms: "Seni", en: "Art" } },
    { id: "tech", icon: "📱", label: { ms: "Aksesori", en: "Accessories" } },
  ];

  const P = (id, talent, cat, emoji, color, price, ms, en, dms, den, stock, rating, sold) =>
    ({ id, talent, cat, emoji, color, price, name: { ms, en }, desc: { ms: dms, en: den }, stock, rating, sold });

  const products = [
    P("p1", "t1", "food", "🌶️", "#FEE2E2", 15, "Sambal Bilis Mak Ros (250g)", "Mak Ros Sambal Bilis (250g)",
      "Sambal bilis pedas manis, dimasak perlahan selama 3 jam. Tanpa pengawet. Tahan 3 bulan.", "Sweet-spicy anchovy sambal, slow-cooked for 3 hours. No preservatives. Keeps 3 months.", 48, 4.9, 820),
    P("p2", "t1", "food", "🍪", "#FEF3C7", 28, "Biskut Raya Tart Nenas (50 biji)", "Pineapple Tarts (50 pcs)",
      "Tart nenas gulung dengan jem nenas buatan sendiri.", "Rolled pineapple tarts with homemade jam.", 30, 4.8, 410),
    P("p3", "t1", "food", "🥥", "#ECFCCB", 12, "Serunding Daging (200g)", "Beef Floss (200g)",
      "Serunding daging resipi Kedah, kering dan rangup.", "Kedah-style beef floss, dry and crispy.", 22, 4.7, 260),
    P("p4", "t5", "craft", "👜", "#FCE7F3", 65, "Beg Tote Kait Tangan", "Hand-Crocheted Tote Bag",
      "Beg tote benang kapas, muat laptop 13 inci. Setiap beg mengambil masa 2 hari untuk disiapkan.", "Cotton-yarn tote bag, fits a 13-inch laptop. Each bag takes 2 days to make.", 12, 4.8, 190),
    P("p5", "t5", "craft", "🧸", "#FFE4E6", 45, "Anak Patung Amigurumi Kucing", "Amigurumi Cat Doll",
      "Anak patung kucing kait, selamat untuk kanak-kanak.", "Crocheted cat doll, child-safe.", 18, 4.9, 220),
    P("p6", "t5", "craft", "🌸", "#FDF2F8", 18, "Kerongsang Bunga Kait", "Crochet Flower Brooch",
      "Kerongsang bunga untuk tudung atau beg.", "Flower brooch for tudung or bags.", 60, 4.6, 120),
    P("p7", "t6", "beauty", "🕯️", "#FEF9C3", 35, "Lilin Soya 'Kopi Ipoh'", "'Ipoh Coffee' Soy Candle",
      "Lilin soya 200g, nyalaan 40 jam, bau kopi panggang.", "200g soy candle, 40-hour burn, roasted-coffee scent.", 40, 4.9, 380),
    P("p8", "t6", "beauty", "🧼", "#DCFCE7", 14, "Sabun Serai & Halia", "Lemongrass & Ginger Soap",
      "Sabun proses sejuk, sesuai untuk kulit sensitif.", "Cold-process soap, suitable for sensitive skin.", 75, 4.7, 290),
    P("p9", "t6", "beauty", "🎁", "#E0F2FE", 79, "Set Hadiah Spa Mini", "Mini Spa Gift Set",
      "1 lilin, 2 sabun dan 1 garam mandian dalam kotak kraf.", "1 candle, 2 soaps and 1 bath salt in a kraft box.", 15, 4.9, 95),
    P("p10", "t7", "fashion", "🧣", "#FFEDD5", 120, "Selendang Batik Canting Tangan", "Hand-Drawn Batik Scarf",
      "Sutera crepe 180×55cm, motif bunga raya. Edisi terhad.", "Crepe silk 180×55cm, hibiscus motif. Limited edition.", 8, 5.0, 64),
    P("p11", "t7", "fashion", "👕", "#FEF3C7", 59, "Kemeja Batik Lelaki", "Men's Batik Shirt",
      "Kapas batik cap, saiz S–XXL.", "Block-printed batik cotton, sizes S–XXL.", 25, 4.8, 140),
    P("p12", "t7", "fashion", "😷", "#F5F5F4", 10, "Penutup Mulut Batik (3 helai)", "Batik Face Masks (3 pcs)",
      "3 lapisan, boleh dibasuh.", "3-layer, washable.", 90, 4.6, 520),
    P("p13", "t4", "art", "🖼️", "#E0E7FF", 380, "Lukisan Asli 'Lebuh Armenian'", "Original Painting 'Armenian Street'",
      "Akrilik atas kanvas 40×50cm, dengan sijil keaslian.", "Acrylic on canvas 40×50cm, with certificate of authenticity.", 1, 5.0, 12),
    P("p14", "t4", "art", "🏮", "#FEE2E2", 25, "Cetakan Seni A4 'Tanglung'", "A4 Art Print 'Lanterns'",
      "Cetakan giclée atas kertas 300gsm.", "Giclée print on 300gsm paper.", 50, 4.9, 88),
    P("p15", "t4", "art", "💌", "#FCE7F3", 15, "Set Poskad (6 keping)", "Postcard Set (6 pcs)",
      "Enam poskad pemandangan Pulau Pinang.", "Six postcards of Penang scenes.", 70, 4.8, 150),
    P("p16", "t8", "tech", "📱", "#DBEAFE", 39, "Sarung Telefon 'Wau Bulan'", "'Wau Bulan' Phone Case",
      "Untuk iPhone & Samsung. Pilih model semasa checkout.", "For iPhone & Samsung. Choose model at checkout.", 35, 4.7, 175),
    P("p17", "t8", "tech", "🖱️", "#E0E7FF", 29, "Pad Tetikus Motif Songket", "Songket Mouse Pad",
      "Pad tetikus besar 80×30cm.", "Large 80×30cm desk mat.", 28, 4.8, 96),
    P("p18", "t1", "food", "🍯", "#FEF3C7", 22, "Madu Kelulut (230g)", "Kelulut Honey (230g)",
      "Madu kelulut asli dari ladang rakan POSS.", "Pure stingless-bee honey from a POSS partner farm.", 20, 4.9, 310),
    P("p19", "t5", "craft", "🧺", "#FAE8FF", 38, "Bakul Penyimpanan Kait", "Crochet Storage Basket",
      "Bakul tali tebal untuk barang kecil.", "Thick-cord basket for small items.", 14, 4.7, 70),
    P("p20", "t6", "beauty", "🌿", "#DCFCE7", 19, "Garam Mandian Pandan", "Pandan Bath Salt",
      "Garam laut dengan ekstrak pandan, 300g.", "Sea salt with pandan extract, 300g.", 45, 4.6, 110),
  ];

  const S = (id, talent, icon, color, price, unitMs, unitEn, ms, en, dms, den, mode, area) =>
    ({ id, talent, icon, color, price, unit: { ms: unitMs, en: unitEn }, name: { ms, en }, desc: { ms: dms, en: den }, mode, area });

  // mode: which options the booking form offers
  const services = [
    S("s1", "t2", "👕", "#E0F2FE", 2.5, "kg", "kg", "Lipat Baju", "Laundry Folding",
      "Hantar baju bersih, kami lipat kemas dan susun ikut pemilik. Minimum 5kg.", "Send clean laundry; we fold it neatly and sort by owner. Minimum 5kg.", ["pickup", "dropoff"], "Shah Alam, Klang, Subang"),
    S("s2", "t2", "🧺", "#DBEAFE", 1.5, "helai", "piece", "Gosok Baju", "Ironing",
      "Gosok baju kerja dan baju kurung. Siap dalam 24 jam.", "Ironing for workwear and baju kurung. Ready in 24 hours.", ["pickup", "dropoff"], "Shah Alam, Klang, Subang"),
    S("s3", "t7", "🪡", "#FFEDD5", 15, "helai", "item", "Jahit & Ubah Suai", "Tailoring & Alterations",
      "Pendekkan seluar, kecilkan baju, tukar zip.", "Hem trousers, take in shirts, replace zips.", ["dropoff", "pickup"], "Melaka (pos seluruh Malaysia)"),
    S("s4", "t9", "🚗", "#DCFCE7", 35, "kereta", "car", "Cuci Kereta Tanpa Air", "Waterless Car Wash",
      "Cucian luar & dalam di lokasi anda. Mesra alam.", "Exterior & interior wash at your location. Eco-friendly.", ["onsite"], "Petaling Jaya, Shah Alam"),
    S("s5", "t3", "🦶", "#EDE9FE", 60, "sesi (60 min)", "session (60 min)", "Urut Refleksologi", "Reflexology Massage",
      "Oleh terapis bertauliah yang cacat penglihatan.", "By a certified visually-impaired therapist.", ["center", "onsite"], "Cheras, KL"),
    S("s6", "t8", "🎨", "#E0E7FF", 150, "pakej logo", "logo package", "Reka Grafik & Logo", "Graphic & Logo Design",
      "3 konsep logo, 2 semakan, fail siap cetak.", "3 logo concepts, 2 revisions, print-ready files.", ["remote"], "Dalam talian / Online"),
    S("s7", "t8", "⌨️", "#F1F5F9", 25, "jam", "hour", "Kemasukan Data", "Data Entry",
      "Taip semula dokumen, Excel, katalog produk.", "Retyping documents, Excel, product catalogues.", ["remote"], "Dalam talian / Online"),
  ];

  const reviews = [
    { talent: "t1", who: "Farah", stars: 5, text: { ms: "Sambal paling sedap! Dah order kali ketiga.", en: "Best sambal! Third time ordering." } },
    { talent: "t1", who: "Azlan", stars: 5, text: { ms: "Bungkusan kemas, sampai cepat.", en: "Neat packaging, fast delivery." } },
    { talent: "t2", who: "Nadia", stars: 5, text: { ms: "Baju dilipat macam kedai. Komunikasi melalui chat sangat mudah.", en: "Folded like a shop. Chatting by text was easy." } },
    { talent: "t3", who: "Jason", stars: 5, text: { ms: "Urutan terbaik yang pernah saya dapat.", en: "Best massage I've ever had." } },
    { talent: "t4", who: "Priya", stars: 5, text: { ms: "Lukisan lebih cantik dari gambar.", en: "Painting looks even better in person." } },
    { talent: "t5", who: "Hana", stars: 4, text: { ms: "Comel sangat, anak saya suka.", en: "So cute, my kid loves it." } },
    { talent: "t6", who: "Wei Jie", stars: 5, text: { ms: "Bau kopi tu memang macam kedai kopi Ipoh!", en: "Smells exactly like an Ipoh coffee shop!" } },
    { talent: "t7", who: "Aisyah", stars: 5, text: { ms: "Jahitan kemas, harga berpatutan.", en: "Neat stitching, fair price." } },
    { talent: "t8", who: "Kevin", stars: 5, text: { ms: "Logo siap cepat dan profesional.", en: "Logo done fast and professional." } },
    { talent: "t9", who: "Rina", stars: 5, text: { ms: "Kereta berkilat, pasukan peramah.", en: "Car is spotless, friendly team." } },
  ];

  return {
    ngos, talents, categories, products, services, reviews,
    sharePct: 90,          // % of each sale that goes to the OKU entrepreneur
    impactBase: 48230,     // RM already earned by OKU talents (sample figure)
  };
})();
