# 海女バスケ「今日の獲物」制作パック

田舎の漁港で、海女のおばあちゃんたちが本気でバスケをする 30 秒の縦型ショート。
**Blender の下書き映像（プレビズ）→ Higgsfield の MAGI-2 で実写化** という流れで作ります。
構成は、いただいたプロンプト集の STEP 1〜10 の順番どおりです。

> **先に知っておいてほしいこと**
> - 参考の Instagram リールは、この作業環境から Instagram に接続できず**見られていません**。「3D の下書きを AI で実写にする」タイプの動画だと想定して作っています。雰囲気が違う場合は、リールのスクリーンショットか内容を一言で教えてください。
> - MAGI-2 での生成は、Higgsfield のコネクタ経由でこちらから実行しました。6 カットを 2 回生成し、消費は合計 151.75 クレジット（動画 12.5 × 12 本 ＋ キャラクター基準画像 1.75）。残高は 548.25 です。
> - 企画・キャラ名・セリフは仮で決めています。変えたいところは言ってください。

## このフォルダの中身

| ファイル | 中身 |
|---|---|
| `magi2/kyou-no-emono_30s_telop.mp4` | **完成版（仮）**：MAGI-2 の 6 カットをつないだ 30 秒。仮の字幕入り |
| `magi2/kyou-no-emono_30s_clean.mp4` | 同じ 30 秒の字幕なし版（CapCut での編集用。MAGI-2 の環境音つき） |
| `magi2/character_lineup.jpg` | 3 人の顔と衣装をそろえるために使った基準画像 |
| `previz/previz_full_30s.mp4` | Blender プレビズ全編（30 秒・9:16） |
| `previz/cut01_surface.mp4` 〜 `cut06_dive.mp4` | カットごとの 5 秒クリップ。**MAGI-2 の video_references に入れる素材** |
| `previz/keyframes/cut01.png` 〜 `cut06.png` | 各カットの代表フレーム（実写キーフレームを作るときの構図見本） |
| `previz/contact_sheet.png` | 全カットの一覧 |
| `blender/ama_basketball_previz.blend` | Blender ファイル（キーフレーム入り・カットごとにカメラをマーカーで切替） |
| `blender/build_previz.py` | 上の .blend と映像を作ったスクリプト（動き・カメラを数字で直せます） |

## 全体の流れ

1. **Blender**：人形と箱で「誰が・どこで・どう動くか・カメラはどう動くか」だけ決める（済）
2. **画像 AI**：海女 3 人のキャラクターシートと、背景、各カットの実写キーフレームを作る（STEP 4〜6）
3. **MAGI-2**：Blender のクリップ＋キャラ画像を参照に入れて、カットごとに 5 秒の実写動画にする（STEP 7）
4. **ElevenLabs**：セリフを作る（STEP 8）
5. **CapCut**：つなぐ・字幕・音（STEP 9）→ 投稿（STEP 10）

---

## STEP 1　企画

条件（仮）：ジャンル＝シュール×スポーツ／見てほしい人＝10〜30 代、スポーツ動画や「元気なおばあちゃん」動画が好きな層／見たあとの気持ち＝スカッとして笑える／30 秒 × 全 3 話。

| 案 | タイトル | あらすじ | 共感ポイント | ラストの衝撃 |
|---|---|---|---|---|
| A | **今日の獲物** | 夜明けの海から海女が浮上。掲げたのはアワビではなくバスケットボール。漁のあと、防波堤のコートで 3 人の「部活」が始まる。72 歳のトメがダンクを決める。 | 「うちのばあちゃんも元気すぎる」／年齢を言い訳にしない姿 | ボールが海に落ち、トメが迷わず飛び込む → 冒頭の「浮上」にそのままつながる（ループ） |
| B | 漁協 vs バスケ部 | 町の高校バスケ部が、コートを使っている海女たちに勝負を挑む。前半は若者が圧倒。 | 世代間の「なめてた相手が強い」 | 後半、海女は一度も息継ぎをせずに走り続け、高校生が先にバテる |
| C | 最後の一本 | 引退を決めた海女が、最後の漁の朝に一本だけシュートを打つ。 | 引退・別れ・仲間 | 外れたボールを拾ったのは、海女を継ぐと決めた孫娘 |

**一番バズりそうなのは A。** 理由：①最初の 1 コマ目（海からボール）が強くて説明がいらない。②白い磯着×バスケという絵のギャップが、音なし・言葉なしでも伝わる（海外にも届く）。③ラストが冒頭につながるので、ループ再生で視聴時間が伸びる。

以下、A「今日の獲物」第 1 話で進めます。

---

## STEP 2　世界観ルール

**カラーパレット**
- メイン 3 色：磯着の白 `#F4F1E8` ／ 朝焼けオレンジ `#F2A65A` ／ 海の藍 `#1F4E6B`
- 差し色：ボールのオレンジ `#D9621E`（画面の中で一番目立つ色にする）
- 場面ごと：海（カット 1・6）＝藍が多め、冷たい。コート（カット 2〜5）＝朝焼けの逆光でオレンジ。ダンク（カット 5）＝空の青と太陽だけ。

**映像のトーン**：実写ドキュメンタリー風。手持ちカメラ、35mm フィルムの粒子、朝のゴールデンアワー。CG っぽさ・アニメっぽさは出さない。

**字幕**：太いゴシック体（CapCut なら「源ノ角ゴシック Heavy」系）。白文字＋黒フチ。強調する 1 語だけ黄色 `#FFD84A`。位置は画面の下から 25〜35% の高さ（アプリのボタンに隠れない場所）。1 行 15 文字以内。

**BGM・効果音**：和太鼓と三味線を混ぜたヒップホップのビート（BPM 90 前後）。効果音は、波、磯笛（海女が息を吐く「ヒューッ」という音）、ボールが濡れたコンクリートではねる音、水しぶき。ダンクの直前だけ無音にする。

**共通スタイル指定文（すべての画像プロンプトの最後に付ける）**

```
Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

---

## STEP 3　脚本（第 1 話・30 秒）

登場人物：トメ（72・エース）／サチ（65・ディフェンス）／キヨ（68・パス役）

| 秒数 | 映像 | セリフ・テロップ | 効果音 | その秒の仕掛け |
|---|---|---|---|---|
| 0–5 | 【カット 1】水面すれすれのカメラ。海からバスケットボールを掴んだ手が飛び出し、トメが浮上。ボールを高く掲げ、わきに抱えてニヤリ。奥の防波堤の上にゴールが見える。 | トメ「今日の獲物や」／テロップ「今日の獲物」 | 水しぶき、磯笛 | 1 コマ目から「海×ボール」。なぜ？で指を止める |
| 5–10 | 【カット 2】朝日に向かってコートへ歩く 3 人の後ろ姿。真ん中のトメがドリブル。 | テロップ「漁のあとは」→「部活。」 | 波、ドリブル音、BGM イン | 謎の答え（部活）と、3 人そろった絵の強さ |
| 10–15 | 【カット 3】地面すれすれ。トメの低いドリブル → クロスオーバー。サチが逆を突かれて尻もち。トメがカメラの横を抜けていく。 | テロップ「トメ（72）」／サチ「あかん！」 | ドリブル連打、キュッ、ドスン | 年齢のテロップで驚き → 尻もちで笑い |
| 15–20 | 【カット 4】高い位置から。トメが背中越しにパス → キヨが受けて、ゴールへ高くふわりと投げる。トメが走り込んで踏み切る。 | キヨ「トメさん！」／テロップ「息止め 3 分の肺活量」 | パスの風切り音、BGM が盛り上がる | ボールが宙に浮いたまま次のカットへ（結果が気になる） |
| 20–25 | 【カット 5】真下からのスローモーション。トメが空中でボールを掴み、朝日を背にダンク。リングにぶら下がる。 | テロップ「海女ダンク」 | 一瞬無音 → ドン！ → リングのきしみ | スッキリする答え。保存・シェアされる 1 枚 |
| 25–30 | 【カット 6】ボールがはねて防波堤を越え、海へ。サチが肩をすくめる。トメは助走をつけて防波堤から飛び込む。水しぶき。 | サチ「あーあ」／トメ「取ってくる」／テロップ「明日、漁協と試合。」 | ポチャン、走る足音、ザブン | 飛び込み → カット 1 の浮上につながるループ。最後の一言で次回へ |

**手直しのメモ（STEP 3-2 ぶん）**：離脱しやすいのは 5〜10 秒（歩くだけ）。ここは BGM の入りとテロップ 2 枚の切り替えを合わせ、後半 2 秒は早めにカット 3 へ切り替えても成立するように作ってあります。

---

## STEP 4　AI 俳優（キャラクター）

実在の人物ではなく、3 人ともオリジナルです。Blender の人形は帯の色（赤・藍・黄）で 3 人を見分けられるようにしてあり、実写でも同じ色のひもを腰に巻かせます。

### トメ（72）— エース
① 設定：海女歴 57 年。無口で、口より先に体が動く。チームの点取り屋。
② 見た目を固定する説明：
```
Tome, a 72-year-old Japanese woman, small and wiry (145 cm), deeply sun-tanned weathered face with strong laugh lines, a small dark mole on her left cheek, one silver front tooth, white hair in a tight low bun. She wears a traditional ama diver outfit: white cotton headscarf tied over her hair, a round vintage diving mask pushed up on her forehead, long-sleeved white cotton isogi top, white cotton pants, a RED cord tied around her waist, black rubber-soled jika-tabi boots.
```
③ キャラクターシート用プロンプト：
```
Character reference sheet on a plain light-gray background. Tome, a 72-year-old Japanese woman, small and wiry (145 cm), deeply sun-tanned weathered face with strong laugh lines, a small dark mole on her left cheek, one silver front tooth, white hair in a tight low bun. She wears a traditional ama diver outfit: white cotton headscarf tied over her hair, a round vintage diving mask pushed up on her forehead, long-sleeved white cotton isogi top, white cotton pants, a RED cord tied around her waist, black rubber-soled jika-tabi boots. Top row: full-body front view, side view, back view, standing straight, same outfit in all three. Bottom row: four close-up face shots with the same face — joyful laugh, angry glare, sad, calm confident smirk. Even soft studio light. Photorealistic live-action still, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade. No CGI look, no anime, no illustration, no text, no watermark.
```
④ キャラ固定文（毎回コピペ）：
```
Tome: 72-year-old small wiry Japanese ama diver, tanned wrinkled face, mole on left cheek, silver front tooth, white headscarf, round diving mask on forehead, white cotton isogi outfit, RED waist cord, black jika-tabi.
```

### サチ（65）— ディフェンス
① 設定：おしゃべりで負けず嫌い。毎回トメに抜かれて文句を言う。
② 見た目を固定する説明：
```
Sachi, a 65-year-old Japanese woman, tall and sturdy (154 cm), round friendly face, a gap between her front teeth, short gray bob haircut showing under her scarf, thick eyebrows. She wears a traditional ama diver outfit: white cotton headscarf, a round vintage diving mask pushed up on her forehead, long-sleeved white cotton isogi top, white cotton pants, an INDIGO BLUE cord tied around her waist, black rubber-soled jika-tabi boots.
```
③ キャラクターシート用プロンプト：トメの③の人物説明の部分を、上の②に入れ替えて使います。
④ キャラ固定文：
```
Sachi: 65-year-old tall sturdy Japanese ama diver, round face, gap-toothed, short gray bob, white headscarf, round diving mask on forehead, white cotton isogi outfit, INDIGO BLUE waist cord, black jika-tabi.
```

### キヨ（68）— パス役
① 設定：おっとりして、いつも笑っている。パスだけは誰よりも正確。
② 見た目を固定する説明：
```
Kiyo, a 68-year-old Japanese woman, slim and slightly stooped (150 cm), narrow gentle face with smiling crescent eyes, a long gray braid hanging over her right shoulder, thin wire-rimmed round glasses. She wears a traditional ama diver outfit: white cotton headscarf, a round vintage diving mask pushed up on her forehead, long-sleeved white cotton isogi top, white cotton pants, a YELLOW cord tied around her waist, black rubber-soled jika-tabi boots.
```
③ キャラクターシート用プロンプト：トメの③の人物説明の部分を、上の②に入れ替えて使います。
④ キャラ固定文：
```
Kiyo: 68-year-old slim Japanese ama diver, gentle narrow face, smiling eyes, long gray braid over right shoulder, round wire glasses, white headscarf, round diving mask on forehead, white cotton isogi outfit, YELLOW waist cord, black jika-tabi.
```

**同じ顔を保つコツ 3 つ**
1. 最初にキャラクターシートを 1 人 1 枚だけ確定させ、以後のすべての生成でその画像を参照（image_references）に入れる。文章だけで毎回作らない。Higgsfield なら「Seedream 5.5」がキャラクターシート向きです。
2. 目印（ほくろ・銀歯・三つ編み・帯の色）は必ず毎回プロンプトに書く。帯の色は Blender の人形と同じなので、動画 AI が「誰がどの人形か」を取り違えにくくなります。
3. 顔が小さく映る引きの絵（カット 2・4・6）で顔を作らせない。顔はアップのカット（1・3）で見せ、引きは後ろ姿やシルエットで逃がす。

---

## STEP 5　背景・ロケーション

場所は架空の漁村「潮見浜（しおみはま）」。実在の地名は使いません。

| 場所 | 使う秒数 | 雰囲気と色 |
|---|---|---|
| 沖の海面（防波堤を見上げる） | 0–5 | 冷たい藍色。正面から朝日が当たる。静か |
| 防波堤のコート（海・朝日向き） | 5–10、20–30 | 逆光のオレンジ。長い影。主役の場所 |
| 防波堤のコート（集落・山向き） | 10–20 | 順光で明るい。生活感 |
| ゴール真下（空を見上げる） | 20–25 | 空の青と太陽だけ。余計なものなし |

人は入れず、あとでキャラクターと合わせる前提のプロンプトです（共通スタイル指定文は入れてあります）。

**沖の海面（防波堤を見上げる）（0–5 秒）**
```
Empty scene, no people. Water-level view from the sea looking back at a weathered concrete seawall of a small Japanese fishing village at dawn, a rusty handmade basketball hoop standing on top of the seawall, wooden utility poles, green forested hills behind, calm dark teal water filling the lower half of the frame with small ripples, warm low sunlight hitting the wall. Low angle just above the water surface, deep perspective. Vertical 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**防波堤のコート（海・朝日向き）（5–10、20–30 秒）**
```
Empty scene, no people. A cracked old concrete half basketball court on a fishing harbor quay in rural Japan at sunrise, faded white court lines, a rusty handmade hoop with a weathered wooden backboard and a net made of fishing rope, a low concrete seawall behind the hoop, calm sea beyond with a small red torii gate on a rock offshore and two small white fishing boats, the sun low on the horizon straight ahead, strong backlight with long shadows on wet concrete, orange fishing floats and wooden tubs at the edge of the court. Low wide angle, strong depth. Vertical 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**防波堤のコート（集落・山向き）（10–20 秒）**
```
Empty scene, no people. The same old concrete basketball court on a fishing harbor quay in rural Japan, seen facing inland in warm early-morning front light: a terraced village of old wooden houses with dark tiled roofs climbing a green hillside, a white kei truck parked by the court, a red vending machine, wooden utility poles and wires, faded white court lines on cracked concrete. Very low camera near the ground, wide angle. Vertical 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**ゴール真下（空を見上げる）（20–25 秒）**
```
Empty scene, no people. Extreme low angle looking straight up at a rusty handmade basketball hoop with a weathered wooden backboard and a fishing-rope net, against a clear dawn sky fading from orange near the horizon to deep blue above, the rising sun flaring in the lower corner of the frame, a strip of concrete seawall at the bottom. Dramatic upward perspective. Vertical 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

---

## STEP 6　カットごとの画像（実写キーフレーム）

各カットの「1 枚絵」を作ります。**おすすめの作り方**：画像 AI（Higgsfield の Nano Banana Pro など、参照画像を入れられるモデル）に、①`previz/keyframes/cutNN.png`（Blender の構図）、②キャラクターシート、③背景画像 を参照として入れ、下のプロンプトを貼る。こうすると Blender と同じ構図のまま実写になります。

すべて 9:16。各プロンプトの頭に次の 1 文を付けてください：
```
Use the first reference image (a gray 3D blockout) only for composition, poses and camera angle; replace the mannequins with the real people from the character sheets.
```

**カット 1（0–5 秒）浮上**
```
Tome: 72-year-old small wiry Japanese ama diver, tanned wrinkled face, mole on left cheek, silver front tooth, white headscarf, round diving mask on forehead, white cotton isogi outfit, RED waist cord, black jika-tabi. She bursts up out of the dark teal sea, soaking wet, right arm stretched straight up holding an orange basketball high above her head like a prize catch, mouth open in a triumphant grin, water streaming off her arm and face, spray frozen in the air. Background: weathered concrete seawall with a rusty basketball hoop on top, two tiny figures in white waving from the wall, green hills. Camera: water-level medium close-up, slightly looking up at her, front-lit by warm sunrise. 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**カット 2（5–10 秒）コートへ歩く 3 人**
```
Three elderly Japanese ama divers seen from behind, walking side by side onto an old concrete basketball court toward the rising sun. Center — Tome: 72-year-old small wiry Japanese ama diver, white headscarf, white cotton isogi outfit, RED waist cord, black jika-tabi, dribbling an orange basketball with her right hand. Left — Sachi: 65-year-old tall sturdy ama diver, white isogi outfit, INDIGO BLUE waist cord, stretching her arms in front of her. Right — Kiyo: 68-year-old slim ama diver, long gray braid, white isogi outfit, YELLOW waist cord, adjusting her headscarf with her left hand. Wet clothes, wet footprints behind them, long shadows stretching toward the camera. Background: rusty handmade hoop, low seawall, calm sea, small red torii gate on an offshore rock, sun low on the horizon straight ahead. Camera: low angle from behind at knee height, wide lens, full bodies, strong backlight and rim light. 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**カット 3（10–15 秒）クロスオーバー**
```
Tome: 72-year-old small wiry Japanese ama diver, tanned wrinkled face, mole on left cheek, silver front tooth, white headscarf, round diving mask on forehead, white cotton isogi outfit, RED waist cord, black jika-tabi. She faces the camera in a very low dribbling stance, orange basketball just leaving her right hand toward the ground, eyes locked forward with a fierce focused stare, left arm out for balance. In the left foreground with her back to the camera — Sachi: 65-year-old tall sturdy ama diver, short gray bob, white isogi outfit, INDIGO BLUE waist cord, crouched in a wide defensive stance with both arms spread. Background: terraced village of old wooden houses with dark tiled roofs, white kei truck, red vending machine, green hills, warm front light. Camera: ground-level low angle, wide lens, both full bodies in frame. 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**カット 4（15–20 秒）パスとロブ**
```
High angle view of the old concrete half court by the sea. Right foreground — Kiyo: 68-year-old slim Japanese ama diver, gentle narrow face, smiling eyes, long gray braid over right shoulder, round wire glasses, white headscarf, white cotton isogi outfit, YELLOW waist cord, catching an orange basketball at chest height with both hands, calm smile. Left middle distance — Tome: 72-year-old small wiry ama diver, white isogi outfit, RED waist cord, sprinting toward the hoop, looking back over her shoulder. Center — Sachi: 65-year-old tall sturdy ama diver, INDIGO BLUE waist cord, sitting on the ground where she fell, looking up. Background: rusty handmade hoop in the upper right, seawall, calm sea with a small white fishing boat, green headland, soft sunrise sky. Camera: elevated crane shot looking down across the court, wide lens. 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**カット 5（20–25 秒）海女ダンク**
```
Tome: 72-year-old small wiry Japanese ama diver, tanned wrinkled face, white headscarf, round diving mask on forehead, white cotton isogi outfit, RED waist cord, black jika-tabi. She is high in the air at the peak of an impossible jump, right arm fully extended slamming an orange basketball down through a rusty hoop, knees tucked, loose white sleeves and headscarf tails whipping in the wind, water droplets flying off her wet clothes, face fierce and joyful. Background: nothing but dawn sky fading from orange to deep blue, weathered wooden backboard, fishing-rope net, the rising sun flaring in the lower left corner. Camera: extreme low angle from the ground looking straight up, wide lens, heroic silhouette with rim light. 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

**カット 6（25–30 秒）飛び込み**
```
View from the court toward the sea at sunrise. Tome: 72-year-old small wiry Japanese ama diver, white headscarf, white cotton isogi outfit, RED waist cord, black jika-tabi — caught mid-air in a clean head-first dive over a low concrete seawall, body stretched horizontal, arms pointed forward, toward the sea where an orange basketball floats. Left foreground, seen from behind — Sachi: 65-year-old tall sturdy ama diver, INDIGO BLUE waist cord, shrugging with both palms up. Next to her — Kiyo: 68-year-old slim ama diver, long gray braid, YELLOW waist cord, pointing at the ball. Background: rusty handmade hoop on the right, glittering path of sunlight on calm water, small red torii gate on an offshore rock, green headland. Camera: slightly elevated behind the two onlookers, wide lens. 9:16. Photorealistic live-action still, shot on 35mm film with a handheld documentary camera, golden-hour sunrise light over a rural Japanese fishing village, natural skin texture with real wrinkles and pores, soft film grain, muted teal-and-amber color grade, shallow depth of field, vertical 9:16. No CGI look, no anime, no illustration, no text, no watermark.
```

---

## STEP 7　動画にする（Higgsfield MAGI-2）

### MAGI-2 の設定（Higgsfield のモデル情報で確認済み）
- モデル：**MAGI-2**（Sand AI）／アスペクト比 **9:16**／長さ **5 秒**／解像度は 1080p 固定
- 参照に入れられるもの：参照画像 最大 10 枚、参照動画 最大 5 本（1 本 2〜30 秒・合計 30 秒まで）
- **注意**：「最初のフレーム（start_image）」と「参照（画像・動画）」は同時に使えません。どちらか片方です。
- 音：`generate_audio` はオン（環境音用）。セリフは STEP 8 で別に作るので、プロンプトで「会話なし・音楽なし」と指定します。
- `enhance_prompt` はオフ（勝手に書き換えられると Blender の動きから外れやすいため）

### 実際に生成した設定（6 カットとも成功）
- 参照動画：そのカットの Blender クリップ（`previz/cutNN_….mp4`）1 本
- 参照画像：`magi2/character_lineup.jpg`（カット 2 の生成結果から作った 3 人の正面写真）1 枚。カット 2 だけは参照画像なし
- 9:16・5 秒・1080p・音あり・`enhance_prompt` オフ。1 本 12.5 クレジット、生成は 1 本あたり 3〜5 分
- 結果：6 カットとも、構図・カメラ・人物の位置とタイミングは Blender のとおりに再現されました
- 動きが人間っぽくなかった件（2 回目の生成で対応）：1 回目は「参照動画と同じ動き・同じ姿勢を厳密に保つ」と指示したため、Blender の人形の硬い動きまでなぞっていました。2 回目は次のように変えています。`magi2/` の 30 秒版は 2 回目のものです
  - カット 1〜3：参照動画を使わず、1 回目の生成結果の 1 コマ目を「最初のフレーム（start_image）」にして、動きは文章だけで指示（MAGI-2 に自然に演じさせる）
  - カット 4〜6：Blender の参照動画は残し、「構図・カメラ・立ち位置・出来事の順番の参考だけに使い、人形の硬い動きや姿勢はコピーしない。本物の人間のように動く」と指示。カット 5 は「三つ編みなし」も明記
- カクつきの原因と直し方：MAGI-2 の出力（25fps）には、1 秒に 1 コマ、同じコマの繰り返しが入っていました。繰り返しコマを抜いて 24fps に戻すと滑らかになります（クレジット不要。`magi2/` の 30 秒版は修正済み）
- 気になる点：衣装は磯着というより白い作業着＋黒い長靴の解釈になっています（6 カットで統一はされています）。カット 5 では、トメの後ろ姿にキヨの三つ編みが混ざっています。直す場合はそのカットだけ撮り直してください

### やり方 A（まずこちら）— Blender を参照動画にする
カットごとに 1 回ずつ生成します。
- 参照動画：`previz/cutNN_….mp4`（そのカットの 5 秒）
- 参照画像：キャラクターシート 3 枚 ＋ そのカットの実写キーフレーム（STEP 6）＋ 背景（STEP 5）
- プロンプト：下の「共通の前置き」＋ カットごとの文

### やり方 B（A で動きが崩れるカットだけ）— 実写キーフレームから始める
- 最初のフレーム：STEP 6 の実写キーフレーム（参照は入れない）
- プロンプト：カットごとの文だけ（前置きは不要）

> どちらが MAGI-2 でうまくいくかは、こちらでは生成して確かめられていません。**まずカット 2（歩くだけで一番やさしい）を A で 1 本だけ作り**、Blender の動きとカメラがどれくらい守られるかを見てから残りを作るのが安全です。クレジットの目安は **1 秒あたり 2.5 クレジット**（Higgsfield 公式ブログの記載。5 秒のカット 1 本で約 12.5、6 カット全部で約 75、撮り直しを 2〜3 回見込むと 150〜225）。実際の数字は生成ボタンの横の表示で確認してください。

**共通の前置き（やり方 A で、各カットの文の前に付ける）**
```
Turn the reference video (a gray 3D blockout animation) into photorealistic live-action footage. Keep exactly the same camera position, camera movement, timing, body positions and ball trajectory as the reference video. Replace the white mannequins with the real elderly women from the reference images: red waist cord = Tome, indigo blue waist cord = Sachi, yellow waist cord = Kiyo. Replace the simple blocks with the real location from the reference images.
```

**カット 1 — 浮上**
```
Water-level shot at dawn. An orange basketball gripped in a wet hand bursts out of the calm dark sea, then 72-year-old ama diver Tome rises up to her chest, holding the ball high above her head. Water streams down her arm and face, she gasps and breaks into a wide triumphant grin showing a silver tooth, then tucks the ball under her right arm and waves with her left hand. Ripples spread around her, her body bobs gently. On the seawall behind, two tiny women in white wave back. Camera: handheld, floating just above the water, slowly pushing in. Keep her face, wrinkles and headscarf identical throughout; hands have five fingers; the ball stays round and orange. Audio: water splash, a sharp whistling exhale, gentle waves. No dialogue, no music.
```

**カット 2 — コートへ歩く**
```
Three elderly ama divers in wet white cotton outfits walk away from the camera onto an old concrete basketball court toward the rising sun. The small woman in the center dribbles an orange basketball with her right hand in a steady rhythm; the tall woman on the left stretches her arms in front of her; the slim woman on the right adjusts her headscarf with her left hand. Wet footprints, long shadows, sun flare between them. Camera: low angle from behind, following them at walking pace and slowly dropping back. Natural walking gait, feet planted on the ground, no sliding; the ball bounces realistically and never passes through a hand. Audio: ball bouncing on wet concrete, soft footsteps, distant waves and seagulls. No dialogue, no music.
```

**カット 3 — クロスオーバー**
```
Ground-level shot. Tome, 72, dribbles very low and fast with her right hand, eyes locked on her defender. Sachi, 65, with her back to the camera, crouches with arms spread and shuffles sideways. Tome fakes right, snaps the ball across to her left hand, and explodes past; Sachi lunges the wrong way, loses her balance and drops onto her backside with her legs in the air. Tome sprints straight past the camera, filling the frame. Camera: low handheld near the ground, panning to follow Tome as she passes. Loose sleeves and headscarf flutter with each move. Keep both faces consistent; hands have five fingers; the ball stays round and is always either in a hand or bouncing. Audio: rapid dribbling, a foot squeak on concrete, a thud, a surprised yelp. No music.
```

**カット 4 — パスとロブ**
```
High angle over the court. Tome sprints toward the hoop while dribbling, then whips a behind-the-back pass to Kiyo on the right. Kiyo, calm and smiling, catches it with both hands, dips her knees, and floats a high, soft lob toward the rim. Tome cuts to the basket, plants both feet and takes off. Sachi sits on the ground in the middle and watches the ball go over her head. Camera: elevated crane shot that pans and tilts up with the ball until the hoop is in frame, ending with the ball hanging in the air above the rim. Realistic ball arc, no teleporting ball, only one ball. Audio: dribble, the slap of a caught pass, a soft grunt, wind. No dialogue, no music.
```

**カット 5 — 海女ダンク（スローモーション）**
```
Extreme slow motion, extreme low angle looking straight up at the hoop against the dawn sky. Tome, 72, rises through the air far higher than any human could, catches the falling orange basketball above her head with her right hand, arches her back, and slams it down through the rusty hoop. The fishing-rope net snaps upward, the backboard shakes, water droplets fly off her wet white clothes and glitter in the sunlight. She hangs from the rim by one hand, legs swinging, as the ball drops through the net. The rising sun flares in the lower corner of the frame. Camera: on the ground looking up, very slowly drifting forward. Keep her face and outfit consistent; the arm and hand stay anatomically correct; the ball goes through the ring, not through the backboard. Audio: near silence, then a deep heavy slam, the rim creaking. No dialogue, no music.
```

**カット 6 — 飛び込み**
```
View from the court toward the sea at sunrise. Tome drops from the rim and lands in a crouch. The orange basketball bounces once off the concrete, sails over the low seawall and splashes into the sea. Sachi, seen from behind on the left, shrugs with both palms up; Kiyo points at the floating ball. Tome shades her eyes with her hand, then without hesitating sprints three steps, leaps over the seawall and dives head-first into the sea in a clean arc, entering the water with a splash near the ball. Camera: slightly elevated, handheld, tilting down from the hoop to the water. Realistic gravity and timing; the splash is where she enters; only one ball. Audio: ball bounce, a small splash, running footsteps, a big splash, waves. No music.
```

**ループのコツ**：カット 6 の最後（水しぶき）とカット 1 の最初（水面から手とボール）が、同じ海・同じ光・同じカメラの低さになるほど、つなぎ目が気持ちよくなります。カット 1 の背景画像をカット 6 の参照にも入れてください。

---

## STEP 8　声（ElevenLabs）

MAGI-2 の音は環境音だけ使い、セリフは別に作って編集で重ねます。モデルは Eleven v3 以降（角かっこの演技指示が使えるもの）を想定しています。

| 人物 | 合う声 |
|---|---|
| トメ（72） | 70 代女性。低めでかすれ気味、ゆっくり、短く言い切る。感情を出さないのが面白い |
| サチ（65） | 60 代女性。高めで大きい、早口、感情が全部出る |
| キヨ（68） | 60 代後半女性。やわらかく明るい、少し間のびした話し方 |

**そのまま貼る台本**（1 行ずつ別々に生成すると、編集でタイミングを合わせやすいです）

```
【トメ／カット1】
[out of breath, proud, low voice] ……今日の獲物や。

【サチ／カット3】
[shouting, panicked] あかんっ！

【キヨ／カット4】
[cheerful, calling out] トメさーん！

【サチ／カット6】
[sighs, exasperated] あーあ……。

【トメ／カット6】
[calm, flat, matter-of-fact] ……取ってくる。
```

- 「……」の位置で半拍の間を入れます。トメの 2 つのセリフは、言う前に 0.3 秒の無音を置くと効きます。
- 読み方：獲物＝えもの／漁協＝ぎょきょう（テロップのみ）／海女＝あま（テロップのみ）。読み間違えるときは、ひらがなで「きょうのえものや」と入力してください。

---

## STEP 9　編集（CapCut）

1. **新規プロジェクト**を 9:16（1080×1920）、30fps で作る。
2. **並べる**：カット 1〜6 を順番に置き、それぞれ 5 秒に切る（合計 30 秒）。カット 2 は冒頭 0.5 秒を削って 4.5 秒にしてもよい（テンポが上がる）。
3. **つなぎ**：すべて効果なしの直つなぎ。カット 4→5 だけ、切り替わる 2 コマに白フラッシュを入れる。
4. **色**：全体に「調整」でコントラスト +10、彩度 −5、色温度をほんの少し暖色へ。カット 1 と 6 の海だけ、色温度を少し青へ（海＝藍、コート＝オレンジの差をはっきりさせる）。
5. **字幕**（太ゴシック・白＋黒フチ・画面の下から 25〜35% の高さ）：
   - 0.3–2.5 秒「今日の**獲物**」（獲物だけ黄色）
   - 5.2–7.0 秒「漁のあとは」→ 7.0–9.5 秒「**部活。**」
   - 10.3–12.5 秒「トメ（**72**）」（画面左上に小さく、名前テロップ風）
   - 16.0–19.0 秒「息止め 3 分の**肺活量**」
   - 22.5–24.8 秒「**海女ダンク**」（ここだけ画面中央・特大。0.2 秒で 120%→100% に縮むアニメ）
   - 28.0–30.0 秒「明日、**漁協**と試合。」
6. **セリフ**を置く：トメ「今日の獲物や」1.2 秒／サチ「あかん！」13.2 秒／キヨ「トメさん！」17.6 秒／サチ「あーあ」27.0 秒／トメ「取ってくる」27.8 秒。
7. **BGM**：5.0 秒（カット 2 の頭）から入れる。0–5 秒は波の音だけ。20.0–21.5 秒は BGM を無音まで下げ、ダンクの瞬間（22.9 秒あたり）に元の音量へ一気に戻す。27.5 秒から下げ始め、30 秒で波の音だけに戻す（冒頭と同じ音になるのでループが自然）。セリフがある間は BGM を −8dB。
8. **効果音**：0.0 秒 水しぶき＋磯笛／5.0 秒〜 ドリブル／13.4 秒 ドスン（尻もち）／22.9 秒 低い「ドン」／26.0 秒 ポチャン／29.2 秒 ザブン。
9. **止まって見える所に動きを足す**：カット 2 に「ゆっくりズームイン（100→106%）」。カット 5 のダンクの瞬間に「画面揺れ」を 0.3 秒。カット 6 の最後の 0.5 秒に軽いズームイン。
10. **書き出し**：1080p・30fps。書き出したら音なしで一度見て、絵だけで内容が分かるか確認する。

---

## STEP 10　投稿とテスト

**投稿文**
- TikTok：`漁のあとは部活。トメさん（72）の本気を見てほしい。あなたの地元の最強おばあちゃんは何してる？👇`
- Instagram リール：`今日の獲物は、アワビじゃなかった。防波堤バスケ部、毎朝活動中。最後まで見ると、もう 1 回見たくなります。あなたならトメさんを止められる？`
- YouTube ショート：タイトル `【海女ダンク】72歳、漁のあとにダンクを決める` ／説明 `海女さん × バスケ。※AIで制作したフィクションです。次回、漁協チームと試合。誰が勝つと思う？`

※ AI で作った映像は、各アプリの「AI 生成コンテンツ」ラベルをオンにしてください。実在の海女さんの映像だと誤解されないようにするためです。

**ハッシュタグ（各 10 個まで）**
- TikTok：`#海女 #バスケ #ダンク #おばあちゃん #漁師町 #田舎暮らし #AI動画 #ショートドラマ #スカッと #おすすめ`
- Instagram：`#海女 #バスケットボール #ダンクシュート #元気なおばあちゃん #漁村 #田舎 #AI映像 #ショートフィルム #リール #日本の風景`
- YouTube：`#shorts #海女 #バスケ #ダンク #おばあちゃん #AI動画 #ショートドラマ #漁師町 #スポーツ #japan`

**冒頭 3 秒の別パターン（どれが一番見られるか試す）**
1. 今の案：海からボールが飛び出す（「なぜ？」で止める）
2. ダンクの瞬間から始める（カット 5 の 1 秒を頭に置き、「数分前」のテロップでカット 1 へ）
3. 文字で始める：尻もちの瞬間（カット 3）＋テロップ「72 歳に抜かれた」

**投稿に向いている曜日と時間帯**（一般的な目安です。自分のアカウントのインサイトで実際に見られている時間を優先してください）
- 平日：朝 7〜8 時（通勤）、夜 20〜22 時　／　土日：朝 9〜11 時、夜 20〜22 時
- 3 パターンは同じ曜日・同じ時間帯で、日をずらして出すと比べやすいです。

**チェックする数字と直し方**

| 数字 | 悪いときの直し方 |
|---|---|
| 最初の 3 秒で残った人の割合 | 冒頭パターンを替える。1 コマ目にテロップを最初から出す |
| 平均視聴時間・最後まで見た割合 | 5〜10 秒の歩きを短くする。テロップの切り替えを増やす |
| ループ率（平均視聴時間が 30 秒を超えるか） | カット 6 の終わりとカット 1 の頭の色・音をそろえる |
| コメント数 | 投稿文の質問を変える。最後のテロップを質問にする（例：「漁協に勝てると思う？」） |
| シェア・保存 | ダンクのカットを 0.5 秒長くする。サムネをダンクの 1 枚にする |

---

## Blender のプレビズを直したいとき

`blender/build_previz.py` の `shot1()`〜`shot6()` が各カットです。人物の位置・ポーズ・カメラ（`cam` と `tgt`）・ボールの軌道が数字で書いてあります。

```
pip install bpy                                  # Blender 5.x の Python 版
python build_previz.py --blend out.blend         # .blend を作り直す
python build_previz.py --render frames --res 540 960 --samples 10   # 全 720 コマを出力
```

Blender 本体で `ama_basketball_previz.blend` を開けば、タイムライン上で直接キーフレームを動かすこともできます（カット 1 = 1〜120 フレーム、以降 120 フレームごと）。
