# Image Compressor Pro

A personal image-compression web project built with Next.js, React and TypeScript. The current browser interface lets users select multiple images, resize and encode them as JPEG, preview the results, and download individual files or a ZIP archive.

## Current behavior

- Multi-image selection on `/compress`.
- Browser Canvas processing with a maximum bounding size of 800 × 800 pixels, preserving aspect ratio.
- JPEG output with a quality setting of 0.9.
- Individual downloads and batch ZIP export using JSZip.
- Tailwind CSS interface.

JPEG encoding is lossy, and output may not always be smaller than the input. Transparency and animated formats are not preserved by this processing path. Downloads currently retain the original names even when output is JPEG; output filename handling is an area for the planned revamp.

## Stack

Next.js 14, React 18, TypeScript, Tailwind CSS, browser Canvas/FileReader APIs and JSZip.

## Run locally

```sh
git clone https://github.com/prathibha97/image-compressor-pro.git
cd image-compressor-pro
npm install
npm run dev
```

Open [localhost:3000/compress](http://localhost:3000/compress).

For a local production build:

```sh
npm run build
npm start
```

## Project structure

- `app/compress/page.tsx` — browser processing, previews and downloads.
- `utils/compress.ts` — a related browser-only compression helper.
- `app/api/compress/route.ts` — experimental server route; it currently references browser APIs and should not be treated as a working server-side compression service.

## Development status

A revamp is planned. Input/error handling, output naming, processing controls and automated tests are areas to improve. The current package has no test script. The documentation was checked against source; application execution and deployment behavior were not verified in this update.

## Contributions

Feel free to contribute to the project by submitting issues or pull requests. Contributions are always welcome!

## License

This project is licensed under the MIT License
