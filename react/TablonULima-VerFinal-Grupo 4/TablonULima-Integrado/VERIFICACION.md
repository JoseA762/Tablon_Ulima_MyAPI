# Verificación antes de cada pull request

Este archivo reemplaza las notas de integración anteriores (la versión que se armó fuera de Git).
La integración ahora sigue el [contrato del grupo](./CONTRATO.md): una rama por parte y un PR revisado por otro integrante.

## Comprobaciones mínimas en la rama

1. `npm install` y `npm run build` terminan sin errores.
2. `npm run dev`: con las cuentas de demostración del README, recorrer las vistas de la parte y **recargar la página** en cada una
   (la ruta debe mantenerse; ya no se vuelve a `/catalogo`).
3. Las acciones de escritura muestran una notificación; las destructivas piden confirmación en un diálogo del grupo.
4. Las vistas que pueden quedar sin datos muestran su estado vacío (probar con una cuenta nueva).
5. Los datos creados (avisos, favoritos, ofertas, acuerdos, calificaciones) siguen ahí después de recargar.

## Comprobaciones después de fusionar en main

1. `npm run build` en `main`.
2. Recorrido completo: publicar un aviso → aparece en el catálogo → otro usuario oferta → el vendedor acepta →
   coordinan punto y horario → ambos confirman la entrega → ambos se califican.
