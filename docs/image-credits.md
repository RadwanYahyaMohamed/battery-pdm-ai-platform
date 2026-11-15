# Image credits

Every image on the platform is listed here. All third-party images were found through
[Openverse](https://openverse.org) and their license was **confirmed on the original source page**
(Wikimedia Commons via its file-metadata API, Flickr via the license field on the photo page)
before use. All were converted to WebP and resized with `sharp`.

Only licenses that allow use without asking permission were accepted: **CC0 1.0**,
**Public Domain Mark 1.0** and **CC BY 2.0** (attribution required, given below and on the About page).
No brand logos, Dribbble or Awwwards material, Google Images results or identifiable people are used.

| File | Source | Author | Original | License |
| --- | --- | --- | --- | --- |
| `public/images/hero/18650-lithium-ion-cells.webp` | Wikimedia Commons | Sevenethics | [18650 and 21700 lithium ion battery cell](https://commons.wikimedia.org/w/index.php?curid=161583411) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/images/hero/plasma-energy-abstract.webp` | Flickr | romainguy | [Electric Storm](https://www.flickr.com/photos/24046097@N00/3712378856) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/images/sections/battery-energy-storage-system.webp` | Flickr | Bureau of Land Management California | [Desert Sunlight Battery Energy Storage System](https://www.flickr.com/photos/50976304@N07/52945816430) | [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) |
| `public/images/sections/industrial-factory-hall.webp` | Flickr | kasuog | [the factory hall](https://www.flickr.com/photos/145427818@N02/41300396520) | [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) |
| `public/images/sections/raspberry-pi-5-board.webp` | Wikimedia Commons | SparkFun Electronics | [23551-raspberry-pi-5](https://commons.wikimedia.org/w/index.php?curid=138514068) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), **attribution required** |
| `public/images/sections/circuit-board-macro.webp` | Flickr | D Coetzee | [Macro shot of a circuit board](https://www.flickr.com/photos/29507259@N02/3777753546) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/images/sections/battery-bms-boards.webp` | Wikimedia Commons | Retired electrician | [Generic Chinese 3S, 4S, 6S BMS boards for lithium batteries 01](https://commons.wikimedia.org/w/index.php?curid=112489499) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/images/sections/electronics-lab-bench.webp` | Flickr | geekabit | [electronics-workbench](https://www.flickr.com/photos/184075130@N04/52512158193) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

**Modifications:** all images were resized and re-encoded to WebP. The Raspberry Pi 5 photo
(CC BY 2.0) is credited as: *"23551-raspberry-pi-5" by SparkFun Electronics, CC BY 2.0, resized and converted to WebP.*

## Self-made assets (project team)

| File | Notes |
| --- | --- |
| `public/images/illustrations/battery-spark.svg` | 3D-style battery illustration for the sidebar promo card (also inlined as a React component). No suitable free-license 3D render could be verified, so it was drawn in the same visual style. |
| `public/images/placeholders/team-avatar.svg` | Neutral team-member silhouette. Replace with real team photos. |
| `public/images/placeholders/test-rig-photo-placeholder.svg` | Clearly marked placeholder. Replace with a real photo of our 18650 test rig. |

## Considered but not used

Two CC0 images from StockSnap and rawpixel looked suitable, but their source pages block
automated access, so the license could not be confirmed on the source page. They were replaced
by verifiable Flickr images.

## Adding a new image

1. Use only Unsplash, Pexels, Pixabay, Wikimedia Commons (CC0 / PD / CC BY) or similar.
2. Open the source page and confirm the license.
3. Convert to WebP with `sharp` (hero ≤ 300 KB, others ≤ 150 KB) and place it in `public/images/<folder>/`.
4. Add it to `src/lib/images.ts` **and** to the table above.
