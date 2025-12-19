# Reclamaciones económicas SPPLB (Vercel - versión segura)

## Despliegue en Vercel
1. Sube esta carpeta a un repositorio en GitHub.
2. En Vercel: **New Project** → Importa el repo.
3. No hace falta configurar build (es un sitio estático).
4. La web se sirve desde `/public` y la descarga segura desde `/api/download`.

## Cómo funciona la seguridad
- Los DOCX están en `private_files/` (no públicos).
- La allowlist está en `data/allowed_emails.json` (no pública).
- El navegador llama a `POST /api/download` con `{ email, doc }`.
- El servidor valida el email y entrega el DOCX como adjunto.

## Añadir/quitar correos autorizados
Edita `data/allowed_emails.json` y vuelve a desplegar.
