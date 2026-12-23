# EduClass

EduClass convierte fotos de fichas impresas en texto editable con OCR en el navegador. La primera herramienta es gratuita y no requiere crear una cuenta.

## Demo

- [Open the EduClass Vercel preview](https://educlass-git-codex-educlass-teacher-tools-car32555s-projects.vercel.app) (Vercel marked the preview Ready).
- [Open the public project in StackBlitz](https://stackblitz.com/github/Car32555/educlass?startScript=dev&title=EduClass).

## Offer

- [Bilingual Fiverr Gig draft](marketplace/FIVERR_GIG.md)

## Ejecutar

```sh
npm install
npm run dev
```

Para generar los archivos de publicación:

```sh
npm run build
```

## Modelo de negocio propuesto

Usar el extractor gratuito para atraer docentes y academias. Después, ofrecer paquetes descargables de actividades editables por asignatura y nivel, y licencias para centros que quieran preparar lotes de materiales. La herramienta actual no cobra ni procesa pagos; antes de vender, define precios, condiciones y un canal de contacto y conecta un proveedor de pagos.

## Límites actuales

- El reconocimiento depende de la nitidez, la tipografía y el contraste de la imagen; el usuario puede corregir el resultado.
- El OCR se ejecuta en el navegador. Tesseract puede descargar datos de idioma al primer uso.
- La interfaz acepta JPG, PNG y WEBP. Convierte los PDF a imagen antes de subirlos.
- No se guardan imágenes ni textos en una cuenta o servidor.
