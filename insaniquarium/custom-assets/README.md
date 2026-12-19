# 本機自訂材質包覆寫資料夾（不會上傳至 GitHub）

本資料夾已列入專案根目錄 `.gitignore`（僅保留本說明檔），你放入的任何圖片皆**只會保留在你自己的電腦**，不會被 `git add` 或推送到公開的 GitHub Pages。

## 使用方式

1. **直接於瀏覽器匯入（推薦，線上與本機皆適用）**  
   在《怪怪水族館》標題畫面點擊 **「🎨 自訂材質」**，拖曳圖片檔或選擇整個資料夾即可即時覆寫，系統會將圖片儲存在你本機瀏覽器的 `IndexedDB`（不會上傳到任何伺服器），隨時可一鍵「還原預設 3D 材質」。
2. **放入本機資料夾（僅限本機預覽 `http://127.0.0.1:4173/insaniquarium/`）**  
   將圖片（`.png` / `.webp` / `.jpg`）依下方檔名放入此資料夾後，在「🎨 自訂材質」視窗點擊 **「掃描 custom-assets/」** 即可載入。

## 支援的覆寫檔名（共 59 項，不分大小寫，建議面向右側、透明背景 PNG）

- **魚類（10）**：`guppy_small.png`、`guppy_large.png`、`guppy_king.png`、`guppy_star.png`、`carnivore.png`、`cruncher.png`、`ultravore.png`、`starcatcher.png`、`beetlemuncher.png`、`breeder.png`
- **寵物（26，含原版全部 24 隻與雙形態）**：`stinky.png`、`stinky_hide.png`、`niko_open.png`、`niko_closed.png`、`clyde.png`、`itchy.png`、`prego.png`、`zorf.png`、`vert.png`、`gumbo.png`、`rufus.png`、`meryl.png`、`wadsworth.png`、`seymour.png`、`shrapnel.png`、`blip.png`、`rhubarb.png`、`nimbus.png`、`amp.png`、`gash.png`、`angie.png`、`presto.png`、`brinkley.png`、`nostradamus.png`、`stanley.png`、`walter.png`
- **外星人與飛彈（6）**：`sylvester.png`、`balrog.png`、`gus.png`、`destructor.png`、`cyrax.png`、`missile.png`
- **掉落物與道具（13）**：`coin_silver.png`、`coin_gold.png`、`diamond.png`、`star.png`、`beetle.png`、`pearl.png`、`chest.png`、`star_potion.png`、`egg_0.png`、`egg_1.png`、`egg_2.png`、`laser_icon.png`、`bomb.png`
- **水族箱背景（4，建議 16:9 JPG/PNG）**：`tank1.jpg`、`tank2.jpg`、`tank3.jpg`、`tank4.jpg`

> 提示：你也可以同時支援把「大珍珠」透過 `big_pearl.png` 單獨覆寫（未提供時會自動放大 `pearl.png`）。請僅使用你自己繪製、具合法授權或個人合法擁有的圖檔。
