export type GenderCode = "L" | "P";
export type GenderSource = "manual" | "auto" | "unknown";

/**
 * Tebakan gender dari nama (nama Indonesia). Ini heuristik, jadi bisa salah.
 * Kalau salah, admin tinggal mengubahnya di Dashboard Admin -> Siswa;
 * nilai yang diisi manual selalu menang atas tebakan ini.
 */

// Penanda yang kuat: kalau muncul di bagian mana pun dari nama, cukup untuk memutuskan.
const STRONG_FEMALE = new Set([
  "siti", "sitti", "nur", "nurul", "putri", "puteri", "dewi", "ayu", "sri", "dyah", "ni", "neng", "eneng",
]);

const STRONG_MALE = new Set([
  "muhammad", "muhamad", "mohammad", "mohamad", "mochammad", "mochamad", "moch", "moh", "m",
  "ahmad", "achmad", "akhmad", "abdul", "abdur", "abdullah", "bagus", "putra",
]);

const FEMALE_NAMES = new Set([
  "aisyah", "aisha", "alya", "alia", "alifah", "alifia", "alisha", "amelia", "amel", "amanda", "anisa", "annisa",
  "anissa", "anita", "anindya", "annika", "aprilia", "arumi", "aulia", "aura", "azahra", "azzahra", "azkia",
  "balqis", "bella", "belinda", "bunga", "callista", "camelia", "cantika", "chelsea", "cindy", "citra", "clara",
  "dahlia", "dania", "dara", "davina", "dea", "della", "devi", "diana", "dina", "dinda", "dita", "elsa", "elisa",
  "elia", "erika", "erlina", "esti", "evi", "fadhila", "fadila", "fanny", "fani", "farah", "farida", "fatimah",
  "fatma", "fauziah", "febi", "febiola", "felisa", "fina", "fira", "fitri", "fitria", "fitriani", "ghina", "gina",
  "hana", "hanifah", "hani", "hasna", "hesti", "hilda", "husna", "ica", "ika", "indah", "indri", "intan", "irma",
  "jasmine", "jihan", "julia", "kania", "kartika", "kayla", "keisha", "keysha", "kesya", "kezia", "khadijah",
  "khairunnisa", "kiara", "kinanti", "kirana", "laila", "laras", "latifah", "layla", "lena", "lestari", "lia",
  "lidya", "lina", "linda", "lisa", "lutfiah", "maharani", "maira", "maulida", "maya", "mega", "melati", "melia",
  "meli", "mila", "mira", "mirna", "mutiara", "mutia", "nabila", "nabilla", "nadia", "nadya", "nadine", "naila",
  "najwa", "nayla", "nayra", "nazwa", "nia", "nika", "nisa", "nisrina", "novia", "nuraini", "nurhalizah",
  "nurhaliza", "olivia", "permata", "qonita", "rachel", "rahma", "rahmah", "raisa", "rani", "ratih", "ratna",
  "rena", "renata", "reni", "rere", "rina", "rini", "risa", "riska", "rizka", "rosa", "rosita", "rossa", "ruth",
  "sabrina", "safa", "safira", "salma", "salsa", "salsabila", "sarah", "sari", "selvi", "shafira", "shalsa",
  "sheila", "shinta", "sinta", "sofia", "sonia", "suci", "syifa", "syafira", "syakira", "tania", "tara", "tasya",
  "tiara", "tika", "tiffany", "ulfa", "umi", "vania", "vanya", "veronica", "vina", "vira", "vivi", "wulan",
  "yuni", "yuliana", "yulia", "yasmin", "yasmine", "zahra", "zahwa", "zalfa", "zara", "zhafira", "zulfa",
]);

const MALE_NAMES = new Set([
  "adi", "adit", "aditya", "adrian", "afif", "agung", "agus", "akbar", "alan", "aldi", "aldo", "alex", "alfa",
  "alfian", "ali", "alif", "alvin", "andi", "andika", "andre", "andri", "andrian", "angga", "anwar", "arga",
  "ari", "arif", "arkan", "arya", "aryo", "aslam", "azka", "aziz", "bagas", "bambang", "bayu", "bima", "bintang",
  "budi", "candra", "chandra", "damar", "dani", "daniel", "danu", "david", "dika", "dimas", "dion", "dzaky",
  "edo", "eko", "endra", "erik", "fachri", "fadli", "fadhil", "fahmi", "fahri", "fajar", "farel", "farhan",
  "fathur", "fauzan", "fauzi", "fikri", "firman", "ghani", "ghazi", "gilang", "hafiz", "haikal", "hanif",
  "harun", "hasan", "hendra", "hendri", "herman", "ibnu", "ikhsan", "ilham", "imam", "iqbal", "irfan", "irvan",
  "ivan", "jaya", "jefri", "joko", "kevin", "krisna", "kris", "lutfi", "luthfi", "malik", "maulana", "mahesa",
  "naufal", "naufan", "nizar", "nugraha", "nugroho", "pandu", "rafa", "rafi", "rafli", "raffi", "rafael", "raka",
  "rama", "ramadhan", "rangga", "reza", "rezky", "rian", "ridho", "ridwan", "rifki", "rifky", "rio", "rizal",
  "rizky", "rizki", "rizqi", "robby", "rudi", "sandi", "satria", "sigit", "surya", "tegar", "teguh", "umar",
  "vino", "vito", "wildan", "yoga", "yudha", "yudi", "yusuf", "zaki", "zidan", "zaky", "zulkifli", "zaidan",
  "zayyan",
]);

const FEMALE_SUFFIX = /(wati|sari|yanti|ningsih|ningrum|lestari|tuti|nisa|nissa|inah)$/;
const MALE_SUFFIX = /(anto|yanto|wanto|ono|wan|ullah|illah|uddin|ddin|rahman)$/;

function tokenize(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z\s.'-]/g, " ")
    .replace(/[.'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function guessGender(name: string): GenderCode | null {
  const tokens = tokenize(name);
  if (tokens.length === 0) return null;

  const strongFemale = tokens.some((token) => STRONG_FEMALE.has(token));
  const strongMale = tokens.some((token) => STRONG_MALE.has(token));
  if (strongFemale && !strongMale) return "P";
  if (strongMale && !strongFemale) return "L";

  for (const token of tokens) {
    if (FEMALE_NAMES.has(token)) return "P";
    if (MALE_NAMES.has(token)) return "L";
  }

  for (const token of tokens) {
    if (token.length > 3 && FEMALE_SUFFIX.test(token)) return "P";
    if (token.length > 3 && MALE_SUFFIX.test(token)) return "L";
  }

  return null;
}

/**
 * Gender yang tersimpan (diisi admin) selalu dipakai lebih dulu.
 * Kalau kosong, pakai tebakan dari nama.
 */
export function resolveGender<T extends { name: string; gender: GenderCode | null }>(student: T) {
  if (student.gender) {
    return {
      ...student,
      genderResolved: student.gender as GenderCode | null,
      genderSource: "manual" as GenderSource,
    };
  }

  const guess = guessGender(student.name);
  return {
    ...student,
    genderResolved: guess,
    genderSource: (guess ? "auto" : "unknown") as GenderSource,
  };
}
