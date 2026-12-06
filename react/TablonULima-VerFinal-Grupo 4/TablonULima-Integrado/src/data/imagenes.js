// Fotografías de ejemplo. En seed.json una foto se escribe 'img:<nombre de archivo sin extensión>'
// (por ejemplo 'img:aviso1_2'). Las fotos que sube el usuario se guardan como data URL y se usan tal cual.
const archivos = import.meta.glob('../assets/**/*.{jpg,jpeg,png,webp,jfif}', { eager: true, import: 'default' });

const MAPA = {};
for (const [ruta, url] of Object.entries(archivos)) {
  MAPA[ruta.split('/').pop().replace(/\.\w+$/, '')] = url;
}

export function resolverFoto(src) {
  if (!src) return null;
  if (src.startsWith('img:')) return MAPA[src.slice(4)] || null;
  return src;
}

export const portada = aviso => resolverFoto(aviso?.fotos?.[0]);

export const FOTO_CAMPUS = MAPA.f1Ulima;
