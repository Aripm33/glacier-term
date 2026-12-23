const mainFiles = import.meta.glob(
  './assets/*.{png,jpg,jpeg,webp,svg,PNG,JPG,JPEG,WEBP,SVG}',
  { eager: true, import: 'default' }
);

const galleryFiles = import.meta.glob(
  './assets/gallery/*.{png,jpg,jpeg,webp,svg,PNG,JPG,JPEG,WEBP,SVG}',
  { eager: true, import: 'default' }
);

const baseName = (path) => path.split('/').pop().replace(/\.[^.]+$/, '');

const byName = Object.fromEntries(
  Object.entries(mainFiles).map(([path, url]) => [baseName(path).toLowerCase(), url])
);

export const images = {
  logo: byName.logo ?? null,
  home: byName.home ?? null,
  about: byName.about ?? null,
  music: byName.music ?? null,
  contact: byName.contact ?? null,
};

// Nama file dipakai sebagai teks alternatif, misalnya "pensi-2023.webp" -> "Glacier Term: pensi 2023"
export const gallery = Object.entries(galleryFiles)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, src], i) => {
    const name = baseName(path).replace(/[-_]+/g, ' ').trim();
    const isGeneric = /^(img|dsc|dscf|pxl|photo|foto)?[\s\d.]*$/i.test(name);
    return { src, alt: isGeneric ? `Foto Glacier Term ${i + 1}` : `Glacier Term: ${name}` };
  });