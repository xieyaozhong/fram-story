# UNLIGHT — Official Asset Attribution & Credits

## 1. Official Unlight Graphic Assets (`assets/official/`) — CC BY-ND 4.0
All files under `unlight/assets/official/` are **100% byte-for-byte unmodified original files** from the official 2019 CPA / Techway *Unlight* open-source image release (`Unlight-Images`), redistributed verbatim under **Creative Commons Attribution-NoDerivatives 4.0 International (CC BY-ND 4.0)**:

- **Copyright Holder / Licensor**: © CPA / Techway (`Unlight-Images`)
- **License**: [Creative Commons Attribution-NoDerivatives 4.0 International (CC BY-ND 4.0)](https://creativecommons.org/licenses/by-nd/4.0/) (verbatim license text bundled in [`assets/official/LICENSE`](./assets/official/LICENSE))
- **Modification Statement**: **Zero files in `assets/official/` have been modified, cropped, converted, or altered.** Original `.swf` assets (both bitmap and Flash vector `DefineShape 1–4` illustrations) are decoded and rendered at runtime in the user's browser via our client-side SWF player (`src/swfPlayer.js`).

| Directory | Contents (Unmodified Original Files) |
| --- | --- |
| `assets/official/chara/*.swf` | 674 official Character Card SWFs across **all 77 playable Unlight characters (#01 Evarist – #77 Judith)**: Normal **L1–L5**, Rare **R1–R5**, and Rebirth **N1** (`cc01..77_*.swf`, `a..esgaeogiar.swf`) |
| `assets/official/stand/*.swf` | 77 official Battle Standee SWFs (`standchara01.swf`..`standchara77.swf`, `kvgaleibb.swf`) |
| `assets/official/cutin/*.swf` | 308 official Skill Cut-In SWFs across all 77 characters (`cutinchara01..77_skl00.swf`..`skl03.swf`) |
| `assets/official/weapon/*.swf` | 81+ official Weapon Card SWFs (`item_*.swf` — Flash vector & bitmap illustrations covering all 77 characters' exclusive weapons + common weapons) & `weapon_cardframe.swf` |
| `assets/official/tex/*.png` | Official 3D Dice (`dice.png`, `dice_red.png`, `dice_c.png`, `dice_f.png`) & Swallowtail Butterfly Deck (`deck.png`) textures |
| `assets/official/game/*.swf` | Official 5-color Action Card icons (`acswd`, `acbow`, `acdef`, `acmove`, `acstar`) & Dice Clash icons (`dice_atk`, `dice_def`) |
| `assets/official/bg/*.swf` | 7 official Unlight Battle Stage SWFs (`bg_btl00a`, `01a`, `04a`, `05a`, `08a`, `09a`, `12a`) |
| `assets/official/quest/*.swf` | Official HexRealm World Maps (`map01_ch`, `map06_ch`), 11 Isometric Land Tiles (`land_*.swf`), and 77 Miniature Character Pawns (`unit_chara01..77.swf`) |
| `assets/official/lot/*.swf` | Official Traditional Chinese Darkroom Gacha Backdrop, Butler Standee, `STOCK ×` Plaque & Bronze/Silver/Gold `DRAW CARD` Buttons (`gacha_base_ch.swf`) + Silver/Violet Unlight Gacha Cards (`gacha_card.swf`) |
| `assets/official/sound/bgm/*.mp3` | 9 unmodified official Unlight BGM MP3s (`ulbgm02` Mansion Lobby, `ulbgm01` Title, `bgm012` Darkroom Gacha, `bgm000` Castle, `bgm001` Forest, `bgm005` Town, `bgm008` Cathedral, `bgm004` Graveyard, `bgm010` Boss) |
| `assets/official/sound/se/*.mp3` | 17 unmodified official Unlight SE MP3s (`ulse01`, `06`, `07`, `07_1`, `07_2`, `08`, `09`, `10_f`, `11`, `12`, `13`, `14`, `15`, `16`, `23`, `28`, `29`) |

## 2. Official Code & Game Data Reference — MIT License
Character naming, Exclusive Weapons (`WeaponCards.csv`), audio/SE cue mappings (`LobbyBGM.as`, `DuelBGM.as`, `TitleBGM.as`, `sound/se/*.as`), skill choreography (`FeatScene.as`), standee hit/attack animations (`StandCharaImage.as`), and 4-stage 3D dice clash logic (`DiceObject.as`, `DiceResult.as`) reference the MIT-licensed [`open-unlight/Unlight`](https://github.com/open-unlight/Unlight) release (Copyright © 2019 CPA).

## 3. Fallback Artwork
- `assets/portraits/*.jpg` & `assets/bg/arena_moonlit.jpg`: Original dark-Victorian fallback illustrations.
