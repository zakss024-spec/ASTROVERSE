// Indonesian → English keyword translation used by the space-image search API.

/**
 * Indonesian → English vocabulary.
 * The NASA / Wikimedia archives are English-only, so lesson captions written in
 * Indonesian must be turned into English keywords before searching.
 * Multi-word phrases are matched first (longest first), then single words.
 */
const phrases: [string, string][] = [
  ["radiasi latar gelombang mikro kosmik", "cosmic microwave background"],
  ["gelombang mikro kosmik", "cosmic microwave background"],
  ["lontaran massa korona", "coronal mass ejection"],
  ["planet di bintang lain", "exoplanet"],
  ["planet di luar tata surya", "exoplanet"],
  ["stasiun ruang angkasa", "international space station"],
  ["teleskop luar angkasa", "space telescope"],
  ["banyak panjang gelombang", "multiwavelength"],
  ["cakram protoplanet", "protoplanetary disk"],
  ["pilar pilar penciptaan", "pillars of creation"],
  ["bintang neutron", "neutron star"],
  ["gelombang gravitasi", "gravitational waves"],
  ["materi gelap", "dark matter"],
  ["energi gelap", "dark energy"],
  ["zona laik huni", "habitable zone"],
  ["horizon peristiwa", "event horizon"],
  ["cakram akresi", "accretion disk"],
  ["panjang gelombang", "wavelength"],
  ["pergeseran merah", "redshift"],
  ["pergeseran doppler", "doppler shift"],
  ["cuaca antariksa", "space weather"],
  ["angin matahari", "solar wind"],
  ["angin surya", "solar wind"],
  ["bintik matahari", "sunspot"],
  ["awan molekul", "molecular cloud"],
  ["awan gas", "gas cloud"],
  ["nebula planeter", "planetary nebula"],
  ["nebula kepiting", "crab nebula"],
  ["bima sakti", "milky way"],
  ["tata surya", "solar system"],
  ["lubang hitam", "black hole"],
  ["alam semesta", "universe"],
  ["ruang angkasa", "space"],
  ["luar angkasa", "space"],
  ["ruang waktu", "spacetime"],
  ["katai putih", "white dwarf"],
  ["planet katai", "dwarf planet"],
  ["sabuk kuiper", "kuiper belt"],
  ["sabuk asteroid", "asteroid belt"],
  ["gunung api", "volcano"],
  ["pasang surut", "tides"],
  ["kemiringan sumbu", "axial tilt"],
  ["sumbu rotasi", "rotation axis"],
  ["garis spektrum", "spectral lines"],
  ["medan dalam", "deep field"],
  ["siklus hidup", "life cycle"],
  ["bulan galilea", "galilean moons"],
  ["bagian dalam", "interior"],
  ["bagian inti", "core"],
  ["planet merah", "red planet"],
  ["planet terestrial", "terrestrial planets"],
  ["bintang muda", "young stars"],
  ["di luar", "outer"]
];

// Whole-caption overrides for generic headings that translate poorly word by word.
const captionOverrides: [string, string][] = [
  ["delapan planet dan dunia yang berbeda", "planets solar system comparison"],
  ["mengukur jarak kosmik", "cosmic distance ladder stars galaxies"],
  ["mengukur jarak paralaks dan lilin standar", "stellar parallax cepheid supernova distance"],
  ["tata surya yang tersisa hari ini", "solar system asteroid belt comet kuiper belt"],
  ["bulan cincin dan planet katai", "moons rings dwarf planet pluto"],
  ["gerhana matahari dan bulan", "solar eclipse lunar eclipse"],
  ["angin surya dan cuaca antariksa", "solar wind space weather aurora"],
  ["kelompok gugus dan tabrakan galaksi", "colliding galaxies galaxy cluster"],
  ["biosignatur dan kehati hatian ilmiah", "exoplanet atmosphere biosignature"],
  ["materi gelap dan energi gelap", "dark matter dark energy universe"]
];

const words: Record<string, string> = {
  // astronomy objects
  merkurius: "mercury", venus: "venus", bumi: "earth", mars: "mars", jupiter: "jupiter",
  saturnus: "saturn", uranus: "uranus", neptunus: "neptune", bulan: "moon", matahari: "sun",
  bintang: "star", galaksi: "galaxy", planet: "planet", eksoplanet: "exoplanet", komet: "comet",
  asteroid: "asteroid", meteor: "meteor", meteorit: "meteorite", nebula: "nebula", pulsar: "pulsar",
  magnetar: "magnetar", supernova: "supernova", protobintang: "protostar", gugus: "cluster",
  korona: "corona", aurora: "aurora", flare: "solar flare", maria: "maria", basalt: "basalt",
  satelit: "satellite", rover: "rover", roket: "rocket", wahana: "spacecraft", astronaut: "astronaut",
  astronom: "astronomer", astronomi: "astronomy", teleskop: "telescope", interferometer: "interferometer",
  detektor: "detector", laboratorium: "laboratory", stasiun: "station", cermin: "mirror",
  // surface / geology
  kawah: "crater", tumbukan: "impact", permukaan: "surface", dataran: "plains", delta: "river delta",
  sungai: "river", danau: "lake", samudra: "ocean", retakan: "cracks", es: "ice", batuan: "rock",
  vulkanik: "volcanic", hidrokarbon: "hydrocarbon", semburan: "plume", cakrawala: "horizon",
  // physics / description
  atmosfer: "atmosphere", magnetosfer: "magnetosphere", cincin: "rings", badai: "storm",
  awan: "cloud", cahaya: "light", spektrum: "spectrum", radiasi: "radiation", inti: "core",
  gravitasi: "gravity", struktur: "structure", orbit: "orbit", rotasi: "rotation", gerhana: "eclipse",
  fase: "phases", lapisan: "layers", unsur: "elements", akresi: "accretion", jet: "jet", berkas: "beam",
  transit: "transit", radial: "radial", kecepatan: "velocity", metode: "method",
  kurva: "light curve", ekspansi: "expansion", inframerah: "infrared", tampak: "visible",
  komposisi: "composition", mikrogravitasi: "microgravity", peluncuran: "launch", mesin: "engine",
  bertingkat: "stage", tipis: "thin", gelap: "dark", miring: "tilted", warna: "color",
  purba: "ancient", air: "water", iklim: "climate", merah: "red", raksasa: "giant", cakram: "disk",
  melayang: "floating", berolahraga: "exercise", eksperimen: "experiment", buatan: "artificial",
  pengamatan: "earth observation", rendah: "low", geostasioner: "geostationary", ekor: "tail",
  koma: "coma", doppler: "doppler", paralaks: "parallax", lilin: "standard candle",
  mendarat: "landing", melintasi: "flyby", sejarah: "history", transkrip: "transcript",
  jurnal: "journal", publikasi: "publications", panduan: "guide", arsip: "archives", misi: "mission",
  peta: "map", tekstur: "texture", pembentukan: "formation", terbentuk: "formation",
  lahir: "birth", berkembang: "evolution", berakhir: "death", kosmik: "cosmic", jarak: "distance",
  mengukur: "measuring", mendeteksi: "detecting", menemukan: "discovering", pencarian: "search",
  kehidupan: "life", delapan: "eight", empat: "four", dua: "two", manusia: "human",
  // illustration words (kept so diagram/illustration requests are honoured)
  bayangan: "shadow", penggabungan: "merger", mengorbit: "orbiting", musim: "seasons",
  ilustrasi: "illustration", diagram: "diagram", visualisasi: "visualization", konsep: "concept",
  artistik: "artist", animasi: "animation", perbandingan: "comparison", klasifikasi: "classification",
  urutan: "sequence", pemandangan: "view", detail: "detail"
};

const dropWords = new Set([
  "sistem","pita","pergantian","malam",
  "dan","yang","dari","di","ke","pada","untuk","dengan","sebuah","dalam","atau","ini","itu","saat",
  "sebagai","satu","para","oleh","hingga","tempat","banyak","saling","terlihat","tampil","menampilkan",
  "dikenal","utuh","hari","sekitar","tersisa","bagaimana","mengenal","membaca","cara","mengetahui",
  "menyimpan","menghidupi","mencapai","melakukan","menjelajahi","berinteraksi","mengelilingi","berada",
  "mulai","bersinar","sangat","dekat","jauh","tepi","wilayah","bagian","contoh","sisa","sederhana",
  "diamati","objek","dunia","prinsip","perjalanan","alamat","batas","ekstrem","ragam",
  "berbeda","lain","luar","ilmiah","kehati","hati","gaya","antariksa","ruang","waktu","riak",
  "nasa","foto","citra","tersusun","tentang","serta","kita","kami","anda",
  "terhadap","antara","melalui","adalah","akan","dapat","telah","juga","lebih","paling","tidak","bukan",
  "tingkat","skala","besar","kecil","pertama","kedua","ketiga","keempat","salah"
]);

function clean(value: string) {
  return value
    .replace(/^\s*\d+[.)-]?\s*/, "")
    .replace(/[–—‑-]/g, " ")
    .replace(/[^\p{L}\p{N} *]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Turn a caption (Indonesian, English or mixed) into an ordered list of English keywords. */
export function keywordsFor(value: string) {
  const original = clean(value);
  const lower = original.toLowerCase();

  for (const [from, to] of captionOverrides) {
    if (lower === from) return to.split(" ");
  }

  // Protect multi-word phrases with placeholders, longest first.
  let text = " " + lower + " ";
  const sorted = [...phrases].sort((a, b) => b[0].length - a[0].length);
  const held: string[] = [];
  for (const [from, to] of sorted) {
    const needle = " " + from + " ";
    while (text.includes(needle)) {
      held.push(to);
      text = text.replace(needle, " \u0000" + (held.length - 1) + "\u0000 ");
    }
  }

  // Remember which tokens started with a capital letter (proper names such as Webb, Orion, Jezero).
  const capitalised = new Set(original.split(" ").filter(w => /^\p{Lu}/u.test(w)).map(w => w.toLowerCase()));

  const out: string[] = [];
  for (const token of text.split(" ").filter(Boolean)) {
    const placeholder = token.match(/^\u0000(\d+)\u0000$/);
    if (placeholder) { out.push(...held[Number(placeholder[1])].split(" ")); continue; }
    if (Object.prototype.hasOwnProperty.call(words, token)) { out.push(...words[token].split(" ")); continue; }
    if (dropWords.has(token)) continue;
    if (/^\d+$/.test(token)) { out.push(token); continue; }
    // Unknown word: keep only if it looks like a proper name or an English term already.
    if (capitalised.has(token) || /^[a-z]*[*]$/.test(token)) out.push(token.replace(/\*/g, ""));
  }
  return [...new Set(out.filter(Boolean))];
}
