export interface CityCoordinate {
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  timezoneOffset: 7 | 8 | 9;
}

export const INDONESIAN_CITIES: CityCoordinate[] = [
  // 1. Aceh (WIB)
  { name: 'Banda Aceh', province: 'Aceh', latitude: 5.5483, longitude: 95.3238, timezoneOffset: 7 },
  { name: 'Lhokseumawe', province: 'Aceh', latitude: 5.1801, longitude: 97.1507, timezoneOffset: 7 },
  { name: 'Langsa', province: 'Aceh', latitude: 4.4683, longitude: 97.9683, timezoneOffset: 7 },
  { name: 'Meulaboh', province: 'Aceh', latitude: 4.1364, longitude: 96.1286, timezoneOffset: 7 },
  { name: 'Sabang', province: 'Aceh', latitude: 5.8933, longitude: 95.3214, timezoneOffset: 7 },

  // 2. Sumatera Utara (WIB)
  { name: 'Medan', province: 'Sumatera Utara', latitude: 3.5952, longitude: 98.6722, timezoneOffset: 7 },
  { name: 'Pematangsiantar', province: 'Sumatera Utara', latitude: 2.9595, longitude: 99.0687, timezoneOffset: 7 },
  { name: 'Binjai', province: 'Sumatera Utara', latitude: 3.6001, longitude: 98.4854, timezoneOffset: 7 },
  { name: 'Padangsidimpuan', province: 'Sumatera Utara', latitude: 1.3794, longitude: 99.2725, timezoneOffset: 7 },
  { name: 'Sibolga', province: 'Sumatera Utara', latitude: 1.7427, longitude: 98.7792, timezoneOffset: 7 },
  { name: 'Tebing Tinggi', province: 'Sumatera Utara', latitude: 3.3285, longitude: 99.1625, timezoneOffset: 7 },

  // 3. Sumatera Barat (WIB)
  { name: 'Padang', province: 'Sumatera Barat', latitude: -0.9471, longitude: 100.4172, timezoneOffset: 7 },
  { name: 'Bukittinggi', province: 'Sumatera Barat', latitude: -0.3055, longitude: 100.3692, timezoneOffset: 7 },
  { name: 'Payakumbuh', province: 'Sumatera Barat', latitude: -0.2202, longitude: 100.6308, timezoneOffset: 7 },
  { name: 'Solok', province: 'Sumatera Barat', latitude: -0.7897, longitude: 100.6542, timezoneOffset: 7 },
  { name: 'Pariaman', province: 'Sumatera Barat', latitude: -0.6194, longitude: 100.1200, timezoneOffset: 7 },

  // 4. Riau (WIB)
  { name: 'Pekanbaru', province: 'Riau', latitude: 0.5071, longitude: 101.4478, timezoneOffset: 7 },
  { name: 'Dumai', province: 'Riau', latitude: 1.6670, longitude: 101.4432, timezoneOffset: 7 },
  { name: 'Bengkalis', province: 'Riau', latitude: 1.4790, longitude: 102.1190, timezoneOffset: 7 },
  { name: 'Tembilahan', province: 'Riau', latitude: -0.3193, longitude: 103.1620, timezoneOffset: 7 },

  // 5. Kepulauan Riau (WIB)
  { name: 'Tanjungpinang', province: 'Kepulauan Riau', latitude: 0.9186, longitude: 104.4665, timezoneOffset: 7 },
  { name: 'Batam', province: 'Kepulauan Riau', latitude: 1.0456, longitude: 104.0305, timezoneOffset: 7 },
  { name: 'Tanjung Balai Karimun', province: 'Kepulauan Riau', latitude: 1.0033, longitude: 103.4264, timezoneOffset: 7 },
  { name: 'Ranai (Natuna)', province: 'Kepulauan Riau', latitude: 3.9450, longitude: 108.3886, timezoneOffset: 7 },

  // 6. Jambi (WIB)
  { name: 'Jambi', province: 'Jambi', latitude: -1.6101, longitude: 103.6131, timezoneOffset: 7 },
  { name: 'Sungai Penuh', province: 'Jambi', latitude: -2.0617, longitude: 101.3917, timezoneOffset: 7 },
  { name: 'Muara Bungo', province: 'Jambi', latitude: -1.4958, longitude: 102.1233, timezoneOffset: 7 },

  // 7. Sumatera Selatan (WIB)
  { name: 'Palembang', province: 'Sumatera Selatan', latitude: -2.9761, longitude: 104.7754, timezoneOffset: 7 },
  { name: 'Lubuklinggau', province: 'Sumatera Selatan', latitude: -3.2967, longitude: 102.8617, timezoneOffset: 7 },
  { name: 'Prabumulih', province: 'Sumatera Selatan', latitude: -3.4328, longitude: 104.2356, timezoneOffset: 7 },
  { name: 'Pagar Alam', province: 'Sumatera Selatan', latitude: -4.0222, longitude: 103.2494, timezoneOffset: 7 },
  { name: 'Baturaja', province: 'Sumatera Selatan', latitude: -4.1292, longitude: 104.1670, timezoneOffset: 7 },

  // 8. Kepulauan Bangka Belitung (WIB)
  { name: 'Pangkalpinang', province: 'Kepulauan Bangka Belitung', latitude: -2.1316, longitude: 106.1169, timezoneOffset: 7 },
  { name: 'Tanjung Pandan (Belitung)', province: 'Kepulauan Bangka Belitung', latitude: -2.7410, longitude: 107.6383, timezoneOffset: 7 },

  // 9. Bengkulu (WIB)
  { name: 'Bengkulu', province: 'Bengkulu', latitude: -3.7928, longitude: 102.2608, timezoneOffset: 7 },
  { name: 'Curup', province: 'Bengkulu', latitude: -3.4703, longitude: 102.5210, timezoneOffset: 7 },

  // 10. Lampung (WIB)
  { name: 'Bandar Lampung', province: 'Lampung', latitude: -5.4292, longitude: 105.2610, timezoneOffset: 7 },
  { name: 'Metro', province: 'Lampung', latitude: -5.1131, longitude: 105.3067, timezoneOffset: 7 },
  { name: 'Kotabumi', province: 'Lampung', latitude: -4.8289, longitude: 104.8833, timezoneOffset: 7 },

  // 11. DKI Jakarta (WIB)
  { name: 'Jakarta', province: 'DKI Jakarta', latitude: -6.2088, longitude: 106.8456, timezoneOffset: 7 },
  { name: 'Jakarta Selatan', province: 'DKI Jakarta', latitude: -6.2615, longitude: 106.8106, timezoneOffset: 7 },
  { name: 'Jakarta Timur', province: 'DKI Jakarta', latitude: -6.2250, longitude: 106.9004, timezoneOffset: 7 },
  { name: 'Jakarta Barat', province: 'DKI Jakarta', latitude: -6.1683, longitude: 106.7588, timezoneOffset: 7 },
  { name: 'Jakarta Utara', province: 'DKI Jakarta', latitude: -6.1384, longitude: 106.8640, timezoneOffset: 7 },

  // 12. Banten (WIB)
  { name: 'Serang', province: 'Banten', latitude: -6.1200, longitude: 106.1503, timezoneOffset: 7 },
  { name: 'Tangerang', province: 'Banten', latitude: -6.1783, longitude: 106.6319, timezoneOffset: 7 },
  { name: 'Tangerang Selatan', province: 'Banten', latitude: -6.2886, longitude: 106.7179, timezoneOffset: 7 },
  { name: 'Cilegon', province: 'Banten', latitude: -6.0023, longitude: 106.0111, timezoneOffset: 7 },
  { name: 'Pandeglang', province: 'Banten', latitude: -6.3089, longitude: 106.1067, timezoneOffset: 7 },

  // 13. Jawa Barat (WIB)
  { name: 'Bandung', province: 'Jawa Barat', latitude: -6.9175, longitude: 107.6191, timezoneOffset: 7 },
  { name: 'Bekasi', province: 'Jawa Barat', latitude: -6.2383, longitude: 106.9756, timezoneOffset: 7 },
  { name: 'Bogor', province: 'Jawa Barat', latitude: -6.5971, longitude: 106.8060, timezoneOffset: 7 },
  { name: 'Depok', province: 'Jawa Barat', latitude: -6.4025, longitude: 106.7942, timezoneOffset: 7 },
  { name: 'Cirebon', province: 'Jawa Barat', latitude: -6.7320, longitude: 108.5523, timezoneOffset: 7 },
  { name: 'Tasikmalaya', province: 'Jawa Barat', latitude: -7.3274, longitude: 108.2207, timezoneOffset: 7 },
  { name: 'Sukabumi', province: 'Jawa Barat', latitude: -6.9277, longitude: 106.9300, timezoneOffset: 7 },
  { name: 'Garut', province: 'Jawa Barat', latitude: -7.2279, longitude: 107.9087, timezoneOffset: 7 },
  { name: 'Karawang', province: 'Jawa Barat', latitude: -6.3227, longitude: 107.3376, timezoneOffset: 7 },
  { name: 'Cimahi', province: 'Jawa Barat', latitude: -6.8722, longitude: 107.5425, timezoneOffset: 7 },

  // 14. Jawa Tengah (WIB)
  { name: 'Semarang', province: 'Jawa Tengah', latitude: -6.9932, longitude: 110.4203, timezoneOffset: 7 },
  { name: 'Surakarta (Solo)', province: 'Jawa Tengah', latitude: -7.5755, longitude: 110.8243, timezoneOffset: 7 },
  { name: 'Magelang', province: 'Jawa Tengah', latitude: -7.4797, longitude: 110.2177, timezoneOffset: 7 },
  { name: 'Pekalongan', province: 'Jawa Tengah', latitude: -6.8898, longitude: 109.6746, timezoneOffset: 7 },
  { name: 'Tegal', province: 'Jawa Tengah', latitude: -6.8694, longitude: 109.1402, timezoneOffset: 7 },
  { name: 'Purwokerto', province: 'Jawa Tengah', latitude: -7.4243, longitude: 109.2396, timezoneOffset: 7 },
  { name: 'Kudus', province: 'Jawa Tengah', latitude: -6.8048, longitude: 110.8405, timezoneOffset: 7 },
  { name: 'Cilacap', province: 'Jawa Tengah', latitude: -7.7279, longitude: 109.0059, timezoneOffset: 7 },

  // 15. DI Yogyakarta (WIB)
  { name: 'Yogyakarta', province: 'DI Yogyakarta', latitude: -7.7956, longitude: 110.3695, timezoneOffset: 7 },
  { name: 'Sleman', province: 'DI Yogyakarta', latitude: -7.7163, longitude: 110.3556, timezoneOffset: 7 },
  { name: 'Bantul', province: 'DI Yogyakarta', latitude: -7.8881, longitude: 110.3289, timezoneOffset: 7 },
  { name: 'Wonosari (Gunungkidul)', province: 'DI Yogyakarta', latitude: -7.9668, longitude: 110.6025, timezoneOffset: 7 },

  // 16. Jawa Timur (WIB)
  { name: 'Surabaya', province: 'Jawa Timur', latitude: -7.2575, longitude: 112.7521, timezoneOffset: 7 },
  { name: 'Malang', province: 'Jawa Timur', latitude: -7.9666, longitude: 112.6326, timezoneOffset: 7 },
  { name: 'Kediri', province: 'Jawa Timur', latitude: -7.8480, longitude: 112.0178, timezoneOffset: 7 },
  { name: 'Jember', province: 'Jawa Timur', latitude: -8.1845, longitude: 113.6681, timezoneOffset: 7 },
  { name: 'Madiun', province: 'Jawa Timur', latitude: -7.6298, longitude: 111.5239, timezoneOffset: 7 },
  { name: 'Banyuwangi', province: 'Jawa Timur', latitude: -8.2192, longitude: 114.3691, timezoneOffset: 7 },
  { name: 'Sidoarjo', province: 'Jawa Timur', latitude: -7.4478, longitude: 112.7183, timezoneOffset: 7 },
  { name: 'Gresik', province: 'Jawa Timur', latitude: -7.1566, longitude: 112.6555, timezoneOffset: 7 },
  { name: 'Sumenep (Madura)', province: 'Jawa Timur', latitude: -7.0086, longitude: 113.8617, timezoneOffset: 7 },

  // 17. Bali (WITA)
  { name: 'Denpasar', province: 'Bali', latitude: -8.6705, longitude: 115.2126, timezoneOffset: 8 },
  { name: 'Singaraja (Buleleng)', province: 'Bali', latitude: -8.1120, longitude: 115.0882, timezoneOffset: 8 },
  { name: 'Gianyar', province: 'Bali', latitude: -8.5441, longitude: 115.3253, timezoneOffset: 8 },
  { name: 'Tabanan', province: 'Bali', latitude: -8.5413, longitude: 115.1252, timezoneOffset: 8 },

  // 18. Nusa Tenggara Barat (WITA)
  { name: 'Mataram', province: 'Nusa Tenggara Barat', latitude: -8.5833, longitude: 116.1167, timezoneOffset: 8 },
  { name: 'Bima', province: 'Nusa Tenggara Barat', latitude: -8.4606, longitude: 118.7267, timezoneOffset: 8 },
  { name: 'Sumbawa Besar', province: 'Nusa Tenggara Barat', latitude: -8.4932, longitude: 117.4202, timezoneOffset: 8 },
  { name: 'Praya (Lombok Tengah)', province: 'Nusa Tenggara Barat', latitude: -8.7058, longitude: 116.2703, timezoneOffset: 8 },

  // 19. Nusa Tenggara Timur (WITA)
  { name: 'Kupang', province: 'Nusa Tenggara Timur', latitude: -10.1772, longitude: 123.6070, timezoneOffset: 8 },
  { name: 'Labuan Bajo', province: 'Nusa Tenggara Timur', latitude: -8.4964, longitude: 119.8877, timezoneOffset: 8 },
  { name: 'Ende', province: 'Nusa Tenggara Timur', latitude: -8.8432, longitude: 121.6623, timezoneOffset: 8 },
  { name: 'Maumere', province: 'Nusa Tenggara Timur', latitude: -8.6199, longitude: 122.2111, timezoneOffset: 8 },
  { name: 'Waingapu', province: 'Nusa Tenggara Timur', latitude: -9.6556, longitude: 120.2644, timezoneOffset: 8 },

  // 20. Kalimantan Barat (WIB)
  { name: 'Pontianak', province: 'Kalimantan Barat', latitude: -0.0263, longitude: 109.3425, timezoneOffset: 7 },
  { name: 'Singkawang', province: 'Kalimantan Barat', latitude: 0.9092, longitude: 108.9846, timezoneOffset: 7 },
  { name: 'Ketapang', province: 'Kalimantan Barat', latitude: -1.8325, longitude: 109.9742, timezoneOffset: 7 },
  { name: 'Sintang', province: 'Kalimantan Barat', latitude: 0.0684, longitude: 111.4981, timezoneOffset: 7 },

  // 21. Kalimantan Tengah (WIB)
  { name: 'Palangka Raya', province: 'Kalimantan Tengah', latitude: -2.2136, longitude: 113.9108, timezoneOffset: 7 },
  { name: 'Sampit', province: 'Kalimantan Tengah', latitude: -2.5318, longitude: 112.9496, timezoneOffset: 7 },
  { name: 'Pangkalan Bun', province: 'Kalimantan Tengah', latitude: -2.6832, longitude: 111.6259, timezoneOffset: 7 },

  // 22. Kalimantan Selatan (WITA)
  { name: 'Banjarmasin', province: 'Kalimantan Selatan', latitude: -3.3186, longitude: 114.5944, timezoneOffset: 8 },
  { name: 'Banjarbaru', province: 'Kalimantan Selatan', latitude: -3.4422, longitude: 114.8325, timezoneOffset: 8 },
  { name: 'Martapura', province: 'Kalimantan Selatan', latitude: -3.4106, longitude: 114.8506, timezoneOffset: 8 },
  { name: 'Kotabaru', province: 'Kalimantan Selatan', latitude: -3.2378, longitude: 116.2289, timezoneOffset: 8 },

  // 23. Kalimantan Timur (WITA)
  { name: 'Samarinda', province: 'Kalimantan Timur', latitude: -0.5022, longitude: 117.1536, timezoneOffset: 8 },
  { name: 'Balikpapan', province: 'Kalimantan Timur', latitude: -1.2379, longitude: 116.8529, timezoneOffset: 8 },
  { name: 'Bontang', province: 'Kalimantan Timur', latitude: 0.1333, longitude: 117.5000, timezoneOffset: 8 },
  { name: 'Tenggarong', province: 'Kalimantan Timur', latitude: -0.4150, longitude: 116.9897, timezoneOffset: 8 },
  { name: 'Tanjung Redeb (Berau)', province: 'Kalimantan Timur', latitude: 2.1553, longitude: 117.4981, timezoneOffset: 8 },

  // 24. Kalimantan Utara (WITA)
  { name: 'Tanjung Selor', province: 'Kalimantan Utara', latitude: 2.8375, longitude: 117.3653, timezoneOffset: 8 },
  { name: 'Tarakan', province: 'Kalimantan Utara', latitude: 3.3274, longitude: 117.5785, timezoneOffset: 8 },
  { name: 'Nunukan', province: 'Kalimantan Utara', latitude: 4.1356, longitude: 117.6625, timezoneOffset: 8 },

  // 25. Sulawesi Utara (WITA)
  { name: 'Manado', province: 'Sulawesi Utara', latitude: 1.4748, longitude: 124.8421, timezoneOffset: 8 },
  { name: 'Bitung', province: 'Sulawesi Utara', latitude: 1.4404, longitude: 125.1217, timezoneOffset: 8 },
  { name: 'Tomohon', province: 'Sulawesi Utara', latitude: 1.3236, longitude: 124.8392, timezoneOffset: 8 },
  { name: 'Kotamobagu', province: 'Sulawesi Utara', latitude: 0.7272, longitude: 124.3164, timezoneOffset: 8 },

  // 26. Gorontalo (WITA)
  { name: 'Gorontalo', province: 'Gorontalo', latitude: 0.5435, longitude: 123.0568, timezoneOffset: 8 },
  { name: 'Limboto', province: 'Gorontalo', latitude: 0.6253, longitude: 122.9781, timezoneOffset: 8 },

  // 27. Sulawesi Tengah (WITA)
  { name: 'Palu', province: 'Sulawesi Tengah', latitude: -0.8917, longitude: 119.8707, timezoneOffset: 8 },
  { name: 'Luwuk', province: 'Sulawesi Tengah', latitude: -0.9516, longitude: 122.7875, timezoneOffset: 8 },
  { name: 'Poso', province: 'Sulawesi Tengah', latitude: -1.3959, longitude: 120.7524, timezoneOffset: 8 },

  // 28. Sulawesi Barat (WITA)
  { name: 'Mamuju', province: 'Sulawesi Barat', latitude: -2.6748, longitude: 118.8885, timezoneOffset: 8 },
  { name: 'Majene', province: 'Sulawesi Barat', latitude: -3.5403, longitude: 118.9707, timezoneOffset: 8 },
  { name: 'Polewali Mandar', province: 'Sulawesi Barat', latitude: -3.4137, longitude: 119.3435, timezoneOffset: 8 },

  // 29. Sulawesi Selatan (WITA)
  { name: 'Makassar', province: 'Sulawesi Selatan', latitude: -5.1477, longitude: 119.4327, timezoneOffset: 8 },
  { name: 'Parepare', province: 'Sulawesi Selatan', latitude: -4.0135, longitude: 119.6255, timezoneOffset: 8 },
  { name: 'Palopo', province: 'Sulawesi Selatan', latitude: -2.9926, longitude: 120.1969, timezoneOffset: 8 },
  { name: 'Watampone (Bone)', province: 'Sulawesi Selatan', latitude: -4.5386, longitude: 120.3279, timezoneOffset: 8 },
  { name: 'Bulukumba', province: 'Sulawesi Selatan', latitude: -5.5561, longitude: 120.1944, timezoneOffset: 8 },

  // 30. Sulawesi Tenggara (WITA)
  { name: 'Kendari', province: 'Sulawesi Tenggara', latitude: -3.9985, longitude: 122.5130, timezoneOffset: 8 },
  { name: 'Baubau', province: 'Sulawesi Tenggara', latitude: -5.4633, longitude: 122.6022, timezoneOffset: 8 },
  { name: 'Kolaka', province: 'Sulawesi Tenggara', latitude: -4.0592, longitude: 121.6003, timezoneOffset: 8 },

  // 31. Maluku (WIT)
  { name: 'Ambon', province: 'Maluku', latitude: -3.6954, longitude: 128.1814, timezoneOffset: 9 },
  { name: 'Tual', province: 'Maluku', latitude: -5.6305, longitude: 132.7470, timezoneOffset: 9 },
  { name: 'Masohi', province: 'Maluku', latitude: -3.2981, longitude: 128.9600, timezoneOffset: 9 },

  // 32. Maluku Utara (WIT)
  { name: 'Ternate', province: 'Maluku Utara', latitude: 0.7893, longitude: 127.3870, timezoneOffset: 9 },
  { name: 'Sofifi', province: 'Maluku Utara', latitude: 0.7364, longitude: 127.5586, timezoneOffset: 9 },
  { name: 'Tidore Kepulauan', province: 'Maluku Utara', latitude: 0.6836, longitude: 127.4414, timezoneOffset: 9 },

  // 33. Papua (WIT)
  { name: 'Jayapura', province: 'Papua', latitude: -2.5916, longitude: 140.6690, timezoneOffset: 9 },
  { name: 'Biak', province: 'Papua', latitude: -1.1767, longitude: 136.0822, timezoneOffset: 9 },
  { name: 'Serui', province: 'Papua', latitude: -1.8833, longitude: 136.2333, timezoneOffset: 9 },

  // 34. Papua Barat (WIT)
  { name: 'Manokwari', province: 'Papua Barat', latitude: -0.8615, longitude: 134.0620, timezoneOffset: 9 },
  { name: 'Fakfak', province: 'Papua Barat', latitude: -2.9264, longitude: 132.2961, timezoneOffset: 9 },

  // 35. Papua Barat Daya (WIT)
  { name: 'Sorong', province: 'Papua Barat Daya', latitude: -0.8762, longitude: 131.2558, timezoneOffset: 9 },
  { name: 'Waisai (Raja Ampat)', province: 'Papua Barat Daya', latitude: -0.4317, longitude: 130.8225, timezoneOffset: 9 },

  // 36. Papua Tengah (WIT)
  { name: 'Nabire', province: 'Papua Tengah', latitude: -3.3639, longitude: 135.4961, timezoneOffset: 9 },
  { name: 'Timika (Mimika)', province: 'Papua Tengah', latitude: -4.5468, longitude: 136.8874, timezoneOffset: 9 },

  // 37. Papua Pegunungan (WIT)
  { name: 'Wamena', province: 'Papua Pegunungan', latitude: -4.0981, longitude: 138.9519, timezoneOffset: 9 },

  // 38. Papua Selatan (WIT)
  { name: 'Merauke', province: 'Papua Selatan', latitude: -8.4932, longitude: 140.4018, timezoneOffset: 9 },
];

export const INDONESIAN_PROVINCES: string[] = Array.from(
  new Set(INDONESIAN_CITIES.map((c) => c.province))
);
