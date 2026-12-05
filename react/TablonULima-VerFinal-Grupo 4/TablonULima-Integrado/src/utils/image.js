export const MAX_AVATAR_MB = 2;
export const AVATAR_TYPES = /^image\/(png|jpeg|webp)$/;

function cargar(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    img.src = src;
  });
}

// Recorta la imagen a un cuadrado y la reduce, para no llenar el límite de localStorage.
export async function resizeImage(src, size) {
  const img = await cargar(src);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const s = Math.min(img.width, img.height);
  canvas.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.85);
}

// Reduce una fotografía manteniendo su proporción (lado mayor = maxLado) y la comprime en JPG.
export async function optimizarFoto(src, maxLado = 1000, calidad = 0.78) {
  const img = await cargar(src);
  const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', calidad);
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}
