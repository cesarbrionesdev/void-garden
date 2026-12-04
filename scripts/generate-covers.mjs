import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const coverDirectory = path.join(root, "public", "images", "covers");
const brandDirectory = path.join(root, "public", "images", "brand");

fs.mkdirSync(coverDirectory, { recursive: true });
fs.mkdirSync(brandDirectory, { recursive: true });

const palettes = [
  { bg: "#e9ecdc", ink: "#101a13", accent: "#4e7a48", motif: "orb", label: "DISEÑO" },
  { bg: "#0c1510", ink: "#e8ebda", accent: "#b6e36b", motif: "arches", label: "DISEÑO" },
  { bg: "#dfe6d5", ink: "#112018", accent: "#3f6b4b", motif: "grid", label: "DESARROLLO" },
  { bg: "#0f1712", ink: "#e4e8d6", accent: "#8fbf6a", motif: "bands", label: "DESARROLLO" },
  { bg: "#080d0a", ink: "#e9e7d8", accent: "#d6ff7a", motif: "ripple", label: "RENDIMIENTO" },
  { bg: "#121a14", ink: "#e3e9dc", accent: "#7fae8a", motif: "columns", label: "SEO" },
  { bg: "#e8e4d2", ink: "#1a1a12", accent: "#6b7f3f", motif: "fold", label: "ACCESIBILIDAD" },
  { bg: "#0b100d", ink: "#e8e4d4", accent: "#c9d98a", motif: "eclipse", label: "PRODUCTO" },
  { bg: "#101712", ink: "#dfe8dc", accent: "#9fe870", motif: "dots", label: "PRODUCTO" },
];

const covers = [
  { file: "leer-de-noche.jpg", palette: 0, label: "LIBROS" },
  { file: "peliculas-que-se-quedan.jpg", palette: 7, label: "CINE" },
  { file: "jugar-sin-prisa.jpg", palette: 2, label: "VIDEOJUEGOS" },
  { file: "fotografiar-la-oscuridad.jpg", palette: 4, label: "FOTOGRAFÍA" },
  { file: "discos-de-invierno.jpg", palette: 3, label: "MÚSICA" },
  { file: "diario-de-un-jardin.jpg", palette: 8, label: "DIARIO" },
  { file: "libros-que-vuelven.jpg", palette: 5, label: "LIBROS" },
  { file: "el-silencio-en-el-cine.jpg", palette: 1, label: "CINE" },
  { file: "mundos-vacios.jpg", palette: 6, label: "VIDEOJUEGOS" },
];

function grid(ink, columns = 18, rows = 9) {
  const lines = [];
  for (let index = 1; index < columns; index += 1) {
    const x = (1600 / columns) * index;
    lines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="900" stroke="${ink}" stroke-opacity="0.055" stroke-width="1"/>`,
    );
  }
  for (let index = 1; index < rows; index += 1) {
    const y = (900 / rows) * index;
    lines.push(
      `<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="${ink}" stroke-opacity="0.055" stroke-width="1"/>`,
    );
  }
  return lines.join("");
}

function motif(name, ink, accent, bg) {
  switch (name) {
    case "orb":
      return `
        <circle cx="1090" cy="420" r="292" fill="${accent}"/>
        <circle cx="1090" cy="420" r="356" fill="none" stroke="${ink}" stroke-opacity="0.24" stroke-width="1.5"/>
        <circle cx="1090" cy="420" r="424" fill="none" stroke="${ink}" stroke-opacity="0.12" stroke-width="1.5"/>
        <path d="M-40 718C300 640 640 806 980 690s440-120 700-56" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="2"/>
        <rect x="160" y="170" width="150" height="4" fill="${ink}" opacity="0.55"/>
      `;
    case "arches":
      return `
        <g fill="none" stroke="${accent}" stroke-linecap="round">
          <path d="M-80 950A760 760 0 0 1 680 190" stroke-width="3" stroke-opacity="0.9"/>
          <path d="M-80 950A650 650 0 0 1 570 300" stroke-width="2" stroke-opacity="0.65"/>
          <path d="M-80 950A540 540 0 0 1 460 410" stroke-width="2" stroke-opacity="0.4"/>
          <path d="M-80 950A430 430 0 0 1 350 520" stroke-width="1.5" stroke-opacity="0.25"/>
        </g>
        <circle cx="1230" cy="270" r="118" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.5"/>
        <circle cx="1230" cy="270" r="6" fill="${accent}"/>
      `;
    case "grid": {
      const cells = [];
      for (let row = 0; row < 5; row += 1) {
        for (let column = 0; column < 6; column += 1) {
          const filled =
            (row === 1 && column >= 2) ||
            (row === 2 && column >= 3) ||
            (row === 3 && column >= 4) ||
            (row === 2 && column === 1);
          cells.push(
            `<rect x="${900 + column * 94}" y="${230 + row * 94}" width="72" height="72" rx="3" fill="${filled ? accent : ink}" fill-opacity="${filled ? (row === 2 && column === 5 ? "0.9" : "0.72") : "0.07"}" stroke="${ink}" stroke-opacity="0.12"/>`,
          );
        }
      }
      return `${cells.join("")}
        <circle cx="420" cy="480" r="225" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.8"/>
        <circle cx="420" cy="480" r="160" fill="none" stroke="${ink}" stroke-width="1" stroke-opacity="0.25"/>
        <path d="M260 760H760" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      `;
    }
    case "bands":
      return `
        <g transform="rotate(-24 800 450)">
          <rect x="-300" y="260" width="2200" height="92" fill="${accent}" fill-opacity="0.82"/>
          <rect x="-300" y="392" width="2200" height="22" fill="${ink}" fill-opacity="0.22"/>
          <rect x="-300" y="452" width="2200" height="46" fill="${accent}" fill-opacity="0.18"/>
          <rect x="-300" y="548" width="2200" height="148" fill="${ink}" fill-opacity="0.06"/>
          <rect x="-300" y="736" width="2200" height="3" fill="${ink}" fill-opacity="0.4"/>
        </g>
        <circle cx="1250" cy="690" r="88" fill="none" stroke="${ink}" stroke-opacity="0.4" stroke-width="1.5"/>
        <circle cx="1250" cy="690" r="36" fill="${accent}"/>
      `;
    case "ripple":
      return `
        <g fill="none" stroke="${accent}" stroke-width="2">
          <circle cx="1010" cy="430" r="70" stroke-opacity="0.95"/>
          <circle cx="1010" cy="430" r="145" stroke-opacity="0.65"/>
          <circle cx="1010" cy="430" r="220" stroke-opacity="0.4"/>
          <circle cx="1010" cy="430" r="295" stroke-opacity="0.24"/>
          <circle cx="1010" cy="430" r="370" stroke-opacity="0.12"/>
        </g>
        <circle cx="1010" cy="430" r="16" fill="${accent}"/>
        <path d="M170 230h310M170 262h190" stroke="${ink}" stroke-width="2" stroke-opacity="0.35"/>
        <circle cx="300" cy="650" r="118" fill="${accent}" fill-opacity="0.12"/>
      `;
    case "columns":
      return `
        <g>
          <rect x="880" y="150" width="92" height="600" fill="${ink}" fill-opacity="0.12"/>
          <rect x="992" y="230" width="140" height="520" fill="${accent}" fill-opacity="0.82"/>
          <rect x="1152" y="110" width="56" height="640" fill="${ink}" fill-opacity="0.2"/>
          <rect x="1228" y="300" width="190" height="450" fill="${accent}" fill-opacity="0.28"/>
          <rect x="1438" y="190" width="34" height="560" fill="${ink}" fill-opacity="0.35"/>
        </g>
        <circle cx="420" cy="390" r="170" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.8"/>
        <path d="M250 610H760" stroke="${ink}" stroke-width="1" stroke-opacity="0.3"/>
      `;
    case "fold":
      return `
        <g>
          <path d="M850 120L1500 420L1180 850L560 570Z" fill="${accent}" fill-opacity="0.28"/>
          <path d="M760 80L1310 610L990 870L420 350Z" fill="none" stroke="${accent}" stroke-width="2.5" stroke-opacity="0.85"/>
          <path d="M1010 180L1480 690" stroke="${ink}" stroke-width="1.5" stroke-opacity="0.35"/>
          <path d="M640 240L1120 760" stroke="${ink}" stroke-width="1.5" stroke-opacity="0.2"/>
        </g>
        <circle cx="350" cy="300" r="115" fill="${ink}" fill-opacity="0.08"/>
        <circle cx="350" cy="300" r="115" fill="none" stroke="${ink}" stroke-width="1" stroke-opacity="0.28"/>
      `;
    case "eclipse":
      return `
        <circle cx="1110" cy="430" r="300" fill="${ink}" fill-opacity="0.92"/>
        <circle cx="990" cy="390" r="300" fill="${bg}" fill-opacity="0.98"/>
        <circle cx="1110" cy="430" r="300" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.5"/>
        <path d="M170 690H760" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        <path d="M170 724H560" stroke="${ink}" stroke-width="1" stroke-opacity="0.3"/>
        <circle cx="690" cy="240" r="9" fill="${accent}"/>
      `;
    case "dots": {
      const dots = [];
      for (let row = 0; row < 10; row += 1) {
        for (let column = 0; column < 14; column += 1) {
          const x = 760 + column * 54;
          const y = 170 + row * 54;
          const distance = Math.hypot(x - 1180, y - 470);
          const radius = distance < 170 ? 7 : distance < 300 ? 4.5 : 2.6;
          const opacity = distance < 170 ? 0.9 : distance < 300 ? 0.55 : 0.24;
          dots.push(
            `<circle cx="${x}" cy="${y}" r="${radius}" fill="${distance < 210 ? accent : ink}" fill-opacity="${opacity}"/>`,
          );
        }
      }
      return `${dots.join("")}
        <circle cx="365" cy="420" r="190" fill="none" stroke="${ink}" stroke-opacity="0.22" stroke-width="1.5"/>
        <circle cx="365" cy="420" r="120" fill="${accent}" fill-opacity="0.12"/>
      `;
    }
    default:
      return "";
  }
}

function makeCover({ bg, ink, accent, label, motif: theme }) {
  return `
  <svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="noise" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    </defs>
    <rect width="1600" height="900" fill="${bg}"/>
    ${grid(ink)}
    ${motif(theme, ink, accent, bg)}
    <rect width="1600" height="900" filter="url(#noise)" opacity="0.055"/>
    <rect x="42" y="42" width="1516" height="816" fill="none" stroke="${ink}" stroke-opacity="0.1"/>
    <g font-family="Helvetica, Arial, sans-serif" letter-spacing="4" font-size="15" fill="${ink}" fill-opacity="0.62">
      <text x="72" y="92">VOID GARDEN / FIELD NOTES</text>
      <text x="1528" y="92" text-anchor="end">${label}</text>
    </g>
    <g>
      <text x="72" y="834" font-family="Georgia, 'Times New Roman', serif" font-size="27" fill="${ink}" letter-spacing="1">Void Garden</text>
      <circle cx="238" cy="825" r="4" fill="${accent}"/>
      <text x="1528" y="834" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="14" letter-spacing="4" fill="${ink}" fill-opacity="0.55">NATURALEZA / OSCURIDAD</text>
    </g>
  </svg>`;
}

for (const cover of covers) {
  const palette = palettes[cover.palette];
  await sharp(Buffer.from(makeCover({ ...palette, label: cover.label })))
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(coverDirectory, cover.file));
  console.log(`cover: ${cover.file}`);
}

const ogSvg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="1200" height="630" fill="#0a100c"/>
  <circle cx="1020" cy="170" r="230" fill="#b6e36b"/>
  <circle cx="1020" cy="170" r="300" fill="none" stroke="#e9ebdc" stroke-opacity="0.18"/>
  <circle cx="940" cy="140" r="230" fill="#0a100c"/>
  <g stroke="#e9ebdc" stroke-opacity="0.07">
    <line x1="80" y1="0" x2="80" y2="630"/><line x1="160" y1="0" x2="160" y2="630"/><line x1="240" y1="0" x2="240" y2="630"/><line x1="320" y1="0" x2="320" y2="630"/><line x1="400" y1="0" x2="400" y2="630"/><line x1="480" y1="0" x2="480" y2="630"/><line x1="560" y1="0" x2="560" y2="630"/><line x1="640" y1="0" x2="640" y2="630"/><line x1="720" y1="0" x2="720" y2="630"/><line x1="800" y1="0" x2="800" y2="630"/><line x1="880" y1="0" x2="880" y2="630"/><line x1="960" y1="0" x2="960" y2="630"/><line x1="1040" y1="0" x2="1040" y2="630"/><line x1="1120" y1="0" x2="1120" y2="630"/>
  </g>
  <rect width="1200" height="630" filter="url(#noise)" opacity="0.06"/>
  <g font-family="Helvetica, Arial, sans-serif" font-size="15" letter-spacing="5" fill="#e9ebdc" fill-opacity="0.6">
    <text x="80" y="92">HISTORIAS · IMÁGENES · MUNDOS</text>
    <text x="1120" y="92" text-anchor="end">VOIDGARDEN.BLOG</text>
  </g>
  <text x="76" y="340" font-family="Georgia, 'Times New Roman', serif" font-size="122" fill="#e9ebdc" letter-spacing="-4">Void Garden</text>
  <circle cx="800" cy="326" r="12" fill="#b6e36b"/>
  <text x="80" y="414" font-family="Helvetica, Arial, sans-serif" font-size="27" fill="#e9ebdc" fill-opacity="0.75">Un cuaderno personal sobre historias, imágenes y mundos.</text>
  <line x1="80" y1="496" x2="460" y2="496" stroke="#b6e36b" stroke-width="4"/>
  <text x="80" y="548" font-family="Helvetica, Arial, sans-serif" font-size="17" letter-spacing="2" fill="#e9ebdc" fill-opacity="0.55">LIBROS · CINE · JUEGOS · FOTOGRAFÍA</text>
</svg>`;

await sharp(Buffer.from(ogSvg))
  .jpeg({ quality: 90, mozjpeg: true })
  .toFile(path.join(root, "public", "og-default.jpg"));

const logoSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="96" fill="#0b120e"/>
  <rect x="36" y="36" width="440" height="440" rx="68" fill="none" stroke="#b6e36b" stroke-opacity="0.2"/>
  <text x="256" y="388" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="300" fill="#e9ebdc">V</text>
  <circle cx="374" cy="146" r="26" fill="#b6e36b"/>
</svg>`;

await sharp(Buffer.from(logoSvg))
  .png()
  .toFile(path.join(brandDirectory, "logo.png"));

for (const size of [192, 512]) {
  await sharp(Buffer.from(logoSvg))
    .resize(size, size)
    .png()
    .toFile(path.join(root, "public", `icon-${size}.png`));
}

await sharp(Buffer.from(logoSvg))
  .resize(180, 180)
  .png()
  .toFile(path.join(root, "app", "apple-icon.png"));

fs.writeFileSync(
  path.join(root, "app", "icon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b120e"/><text x="32" y="48" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="46" fill="#e9ebdc">V</text><circle cx="48" cy="14" r="4" fill="#b6e36b"/></svg>`,
);

console.log("brand: og-default.jpg, logo.png, icons");
