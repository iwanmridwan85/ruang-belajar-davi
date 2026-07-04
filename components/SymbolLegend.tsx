import Icon from "./Icon";

type Row = [string, string];

// Notasi umum (dipakai di semua mata kuliah)
const COMMON: Row[] = [
  ["^", "Pangkat/kuadrat — ditulis pakai ^ (x^2 = x², x^3 = x³)"],
  ["/", "Pembagian atau pecahan (3/4 = tiga per empat)"],
  ["√", "Akar kuadrat (√9 = 3)"],
  ["· ×", "Perkalian (2·3 = 2×3 = 6)"],
  ["≈", "Kira-kira / hampir sama dengan"],
  ["≤ ≥", "Kurang / lebih dari atau sama dengan"],
  ["≠", "Tidak sama dengan"],
  ["→", "Menuju / mendekati"],
  ["±", "Plus-minus (dua kemungkinan)"],
  ["Δ", "Delta — selisih atau perubahan (Δx = perubahan x)"],
  ["x_0", "Subskrip/indeks: x_0 dibaca 'x nol', v_1 dibaca 'v satu'"],
];

const MATH: Row[] = [
  ["∫", "Integral (menghitung luas / total)"],
  ["Σ", "Sigma — penjumlahan berturut-turut"],
  ["∞", "Tak hingga"],
  ["π", "Pi ≈ 3,14"],
  ["θ", "Theta — lambang sudut"],
  ["lim", "Limit — nilai yang didekati"],
  ["f'(x), dy/dx", "Turunan fungsi (laju perubahan)"],
  ["∂", "Turunan parsial (∂f/∂x)"],
  ["∇", "Nabla — gradien"],
  ["det(A)", "Determinan matriks A"],
];

const PHYS: Row[] = [
  ["θ", "Theta — sudut"],
  ["ω", "Omega — kecepatan sudut (rad/s)"],
  ["μ", "Mu — koefisien gesek"],
  ["ε", "Epsilon — permitivitas (kelistrikan)"],
  ["Ω", "Ohm — satuan hambatan listrik"],
  ["°", "Derajat (satuan sudut)"],
  ["π", "Pi ≈ 3,14"],
  ["v_0, F_net", "Subskrip: v_0 = kecepatan awal, F_net = gaya total"],
];

const CHEM: Row[] = [
  ["->", "Arah reaksi kimia (2H2 + O2 -> 2H2O)"],
  ["<=>", "Reaksi kesetimbangan (bolak-balik)"],
  ["Δ", "Perubahan (ΔH = perubahan entalpi)"],
  ["angka kecil", "Jumlah atom: H2O = 2 atom H + 1 atom O"],
  ["Na+, SO4^2-", "Ion & muatannya (SO4^2- bermuatan 2 negatif)"],
  ["[X]", "Konsentrasi molar zat X (mol/L)"],
];

function rowsFor(slug: string): Row[] {
  if (slug.startsWith("kimia")) return [...COMMON, ...CHEM];
  if (slug.startsWith("fisika")) return [...COMMON, ...PHYS];
  // kalkulus, matematika-terapan, dan lainnya
  return [...COMMON, ...MATH];
}

export default function SymbolLegend({ subject }: { subject: string }) {
  const rows = rowsFor(subject);
  return (
    <details className="legend">
      <summary>
        <Icon name="info" size={16} />
        <span>Keterangan Simbol &amp; Lambang</span>
        <Icon name="chevron-right" size={16} className="legend-chev" />
      </summary>
      <div className="legend-grid">
        {rows.map(([sym, mean], i) => (
          <div className="legend-row" key={i}>
            <span className="sym">{sym}</span>
            <span className="mean">{mean}</span>
          </div>
        ))}
      </div>
    </details>
  );
}
