# Punchline

A browser-based meme editor by [Zain Asif](https://github.com/ZainAsif767). Pick a photo or upload your own, edit the captions and typography, then download a PNG.

![Punchline editor with a sample cat meme](public/social.png)

## Run it

With Node 24 installed, run `npm ci` followed by `npm run dev`. Run `npm test` to check the layout helpers and `npm run lint` for ESLint. `npm run build` type-checks the project and generates a static site in `build/`. Host that directory at the site root.

## How it works

The original React project fetched a new list of meme images on every render. This version starts with bundled photos so editing works without a template service. The **More** button requests additional templates from Imgflip, then reuses the list during that session. Personal uploads stay in the browser.

React and TypeScript manage the editing controls. A single Canvas renderer draws the photo and fits each caption to the image. The PNG comes from the preview canvas itself. CSS scales the on-screen preview while the exported pixels retain the image’s aspect ratio.

## Image sources

The six starter photos are from [Unsplash](https://unsplash.com/license). Each filename keeps the source identifier. Use your own or appropriately licensed material when sharing creations.

- [Photo 1514888286974-6c03e2ca1dba](https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba)
- [Photo 1517849845537-4d257902454a](https://images.unsplash.com/photo-1517849845537-4d257902454a)
- [Photo 1518717758536-85ae29035b6d](https://images.unsplash.com/photo-1518717758536-85ae29035b6d)
- [Photo 1533738363-b7f9aef128ce](https://images.unsplash.com/photo-1533738363-b7f9aef128ce)
- [Photo 1573865526739-10659fec78a5](https://images.unsplash.com/photo-1573865526739-10659fec78a5)
- [Photo 1587300003388-59208cc962cb](https://images.unsplash.com/photo-1587300003388-59208cc962cb)
