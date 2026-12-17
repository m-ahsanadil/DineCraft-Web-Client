# Credits

## Photos

All photos come from [Unsplash](https://unsplash.com) and are used under
the [Unsplash License](https://unsplash.com/license) (free for commercial
use, no permission needed; credit given here as a courtesy). They were
resized, cropped and converted to WebP; no people, logos or brand
packaging are shown.

| File | Shows | Photographer | Source |
| --- | --- | --- | --- |
| `public/images/hero-margherita.webp` | Margherita pizza on a board (home hero) | amirali mirhashemian | <https://unsplash.com/photos/pizza-with-green-leaf-on-top-zTxiTnTag78> |
| `seed/images/margherita.webp` | Margherita pizza with basil | Oscar Ramirez | <https://unsplash.com/photos/a-pizza-with-basil-leaves-on-top-of-it-YUGzqladOzU> |
| `seed/images/veggie.webp` | Vegetarian pizza with spinach and mushrooms | Razieh Bakhtom | <https://unsplash.com/photos/a-pizza-sitting-on-top-of-a-wooden-table-zwH-1HH10jc> |
| `seed/images/pepperoni.webp` | Pepperoni pizza slice | Peter Bravo de los Rios | <https://unsplash.com/photos/pepperoni-pizza-OklpRh8-Sns> |
| `seed/images/tikka.webp` | Chicken pizza with melted cheese | Omar Hakeem | <https://unsplash.com/photos/a-delicious-pizza-with-chicken-and-melted-cheese-ZXpVJ5G_TtY> |
| `seed/images/arrabbiata.webp` | Penne arrabbiata with basil | Zoshua Colah | <https://unsplash.com/photos/penne-pasta-with-tomato-sauce-dinner-ogzTpp9c7I4> |
| `seed/images/alfredo.webp` | Fettuccine alfredo | engin akyurt | <https://unsplash.com/photos/a-plate-of-food-on-a-wooden-table-Jrvcg9My0B4> |
| `seed/images/brownie.webp` | Chocolate brownie squares on a green tile | Haberdoedas | <https://unsplash.com/photos/chocolate-brownie-squares-on-green-tile-n9CXReyMUdw> |
| `seed/images/cheesecake.webp` | Basque burnt cheesecake slice | Syauqy Ayyash | <https://unsplash.com/photos/a-piece-of-cheesecake-on-a-white-plate-bu-9CTepErY> |

The `seed/images` photos are not served by the site: `npm run seed:demo`
uploads them to the shop's Cloudinary account through the API (see the
README).

If a photo is added later, record it here before committing: file path,
source URL, photographer and licence (only licences that allow free
commercial use without permission, e.g. the Unsplash or Pexels licence).

## Illustrations

Self-made for DineCraft:

- Brand mark (pizza slice) — `src/components/Customization/BrandLogo.jsx`
- Dish placeholder, empty-state and status icons — inline SVG in the
  components that use them

No stock illustrations or third-party logos are included.

## Fonts

- [Fraunces](https://fonts.google.com/specimen/Fraunces) — SIL Open Font
  License 1.1
- [Inter](https://fonts.google.com/specimen/Inter) — SIL Open Font
  License 1.1

Both are downloaded at build time by `next/font` and served by the site.
