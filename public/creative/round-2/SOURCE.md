# Creative Edition / Round 2 素材来源

日期：2026-12-03。以下均使用内置 `image_gen__imagegen`，不是 CLI/API key 模式。前三张独立生成，未输入参考截图或照片；人物透明图以本项目已有原创虚构学生照片为编辑目标，具体输入见后文。没有下载或复用第三方照片。全部是 **AI 生成或编辑的视觉素材，非用户上传封面**。

本轮只新增 `public/creative/round-2/`，没有覆写上一轮图片或字体。前三张为独立生成，后追加的 `campus-student-cutout.png` 是对本项目第一轮原创照片的内置工具背景提取编辑。文件均由生成工具的原 PNG 直接复制，源文件保留；复制后核对 SHA-256 一致。没有进行本地裁剪、调色、格式转换或 Python 图像处理。

| 本地文件            | 页面 URL                              | 实际尺寸    | 文件字节数 | 透明背景参数 |
| ------------------- | ------------------------------------- | ----------- | ---------- | ------------ |
| `camera-cutout.png` | `/creative/round-2/camera-cutout.png` | 1536 × 1024 | 2,572,100  | `true`       |
| `coding-desk.png`   | `/creative/round-2/coding-desk.png`   | 1448 × 1086 | 1,966,546  | `false`      |
| `paper-texture.png` | `/creative/round-2/paper-texture.png` | 1254 × 1254 | 2,199,228  | `false`      |

## 输出检查与用途

- `camera-cutout.png`：完整黑银相机与突出镜头，3/4 视角，无品牌或文字。PNG 为 RGBA；只读抽样确认图像角点 alpha 为 0，并存在透明/部分透明像素，可放在 CSS 橙色海报上。轻阴影保留于原 PNG，不另行抠图。
- `coding-desk.png`：黑色电脑、双手特写、奶油桌面和方向窗光；彩色代码行不作为可读文字，无可见商标。4:3 构图，可由页面 CSS 裁成横幅。
- `paper-texture.png`：轻暖奶油纸纤维纹理，无对象、污点、文字或明显方向光。仅用于局部纸边等装饰；不要覆盖正文底色。生成目标是低对比平铺，最终接缝与页面对比度仍由消费页面检查。

已查看三张生成结果并检查 PNG 文件头、实际尺寸及副本哈希。此记录不宣称网页渲染、CSS 裁剪或业务测试通过。

## camera-cutout.png

- 原文件：`$CODEX_HOME/generated_images/01a2371e-7304-7a72-8d32-a4cc73a76df2/exec-4b7877a6-aa15-4f65-ac7d-907ed4ae2d85.png`。
- 项目文件：`public/creative/round-2/camera-cutout.png`。
- SHA-256：`bd2ff8b31d47f6cea6bb24a9ad31213a5cb2028a7f546eff91e821d7b26cbbb5`。
- 内置工具参数：`transparent_background=true`；未传入任何参考图片参数。

### 完整 prompt

```text
Use case: product-mockup.
Asset type: a single photorealistic camera cutout PNG for an editorial orange poster, not a webpage or UI.
Primary request: a professional unbranded retro camera, black leatherette and brushed silver metal body with one substantial attached black lens. Show a three-quarter front side view with the lens projecting prominently, realistic metal edges, knurled controls, rubber grip and glass reflections. Preserve the complete camera and lens with a comfortable transparent margin on every side.
Composition: the camera alone, centered, large enough to show premium realistic material detail; no hands, people, strap, other props or decorative graphics.
Lighting: warm natural directional light with a very soft small contact shadow immediately beneath the camera. Keep the shadow faint and partially transparent so the camera can sit naturally on a flat orange CSS background.
Background: genuinely transparent alpha, not a white, gray, colored or checkerboard backdrop. Preserve transparent pixels around the camera and soft shadow.
Constraints: completely original object, no brand identity or recognizable product logo, no letters, no numbers, no watermark, no poster typography. A finished standalone product photograph cutout, not an illustration or 3D-looking render.
```

## coding-desk.png

- 原文件：`$CODEX_HOME/generated_images/01a2371e-7304-7a72-8d32-a4cc73a76df2/exec-fe0550a3-20f3-4603-8d36-ff6fa1b2b527.png`。
- 项目文件：`public/creative/round-2/coding-desk.png`。
- SHA-256：`e6aee97a057d91f91c0628c8a9c3fdea9fe68eaa1d8436273a44e293537216b5`。
- 内置工具参数：`transparent_background=false`；未传入任何参考图片参数。

### 完整 prompt

```text
Use case: photorealistic-natural.
Asset type: a single original high-quality editorial photograph for a university skills platform cover, not a webpage or finished graphic.
Primary request: a real-feeling university study desk scene with an unbranded black laptop and a young adult student's two hands typing. Close-up from a three-quarter side angle, showing the keyboard, natural hand anatomy, and the laptop display. No face or identifiable person is shown.
Scene/backdrop: a simple warm cream desk in a quiet university study environment, with softly blurred neutral background. No other focal props, no clutter.
Screen: a dark code editor with small colored program-like lines suggesting real coding, but the marks are abstract, non-legible and not a screenshot of any named software. No logos, no recognizable app branding or readable headings.
Composition: landscape 4:3 photograph that can also be cropped to a short banner; keep both hands, main keyboard area and screen visually clear within the central safe area. Tactile editorial crop rather than a stock image with empty fake copy space.
Lighting/mood: directional natural window light, warm highlights, rich deep-gray shadows, gentle realistic film grain, thoughtful student creativity.
Color palette: black and deep charcoal laptop, cream tabletop, restrained natural skin tones and small colored code accents.
Constraints: entirely original image, no references or specific real-person likeness, no text overlays, no watermark, no brand marks, no UI mockup, no collage, no illustration or plastic 3D rendering.
```

## paper-texture.png

- 原文件：`$CODEX_HOME/generated_images/01a2371e-7304-7a72-8d32-a4cc73a76df2/exec-ade8bffd-102b-4930-89a9-d4566265ec2c.png`。
- 项目文件：`public/creative/round-2/paper-texture.png`。
- SHA-256：`4354b0c20f2817a432aad95fcdcfaf59e7f4aa74d5b793d82a44ee2eb3fbbf1c`。
- 内置工具参数：`transparent_background=false`；未传入任何参考图片参数。

### 完整 prompt

```text
Use case: photorealistic-natural.
Asset type: one seamless tiling raster texture of very light warm cream recycled paper for small decorative paper edges, not a webpage or printed design.
Primary request: a completely flat, evenly lit, clean warm-cream paper surface with extremely subtle fine recycled-paper fibers, soft delicate natural grain and very low contrast. The overall paper should feel light and quiet, close to a clean warm off-white, so body text placed nearby remains visually clean.
Composition: square, full-frame paper only, uniform illumination from edge to edge and designed to tile without a visible seam. No directional gradient, vignette, folds, torn edges, crumples, shadows, stains, dirt, coarse flecks or yellow aging. Texture variations should be tiny and restrained, not noisy.
Constraints: no objects, no lettering, no marks, no logos, no borders, no watermark. Entirely original texture with no reference images. Opaque background.
```

## campus-student-cutout.png（原照片的透明背景编辑）

- 编辑目标：`public/creative/campus-camera.png`，本项目上一轮通过内置工具生成的原创虚构学生照片；不是第三方肖像或用户上传。
- 原工具输出：`$CODEX_HOME/generated_images/01a2371c-2155-71c3-95e4-847ec9a22f08/exec-289c7e36-27f3-4bf1-9975-2fb4732867e2.png`。
- 项目文件：`public/creative/round-2/campus-student-cutout.png`。
- 内置工具参数：`referenced_image_paths=["D:/SkillSwap Campus/public/creative/campus-camera.png"]`、`transparent_background=true`；使用内置编辑流程，没有 CLI/API key 或本地抠图程序。
- 实际尺寸：1254 × 1254；文件字节数：1,704,236；像素格式：32bpp ARGB。
- SHA-256：`2662b8938efdf3c3c8421ad1d27e8648747b92a8c2abd05e82eb117a27e55d19`，与原工具输出一致。
- 已实际查看结果：保留同一人物、衣着、背包、橙肩带、双臂和相机，移除墙及背景；四角 alpha 均为 0。页面上的缩放、遮挡与最终发丝边缘观感仍需在真实合成截图中检查，素材检查不代表页面视觉验收。

### 完整编辑 prompt

```text
Use case: background-extraction.
Asset type: one photorealistic transparent PNG cutout for a university editorial collage.
Input image 1 is the EDIT TARGET: the existing original generated campus photograph. Edit this exact image; do not invent a different person.
Primary request: remove the entire stone wall and ALL background pixels, leaving only the same fictional young adult woman and her existing belongings isolated on genuinely transparent alpha.
Preserve invariants aggressively: the same face, hairstyle and loose hair strands, downward gaze, natural three-quarter pose, black/charcoal hoodie, backpack, orange camera strap, both arms and hands, exact black camera and lens, warm natural photographic lighting, skin tones and tactile fabric detail. Keep her head, hair bun, shoulders, half-body/waist area, both arms and the complete camera/lens intact. Do not crop fingers, elbows, hair or the camera; if necessary give a little transparent breathing room around the subject. Preserve the source identity and realistic anatomy without beautification or pose changes.
Composition: a compact half-body cutout filling most of the canvas, with a small transparent margin around the outer silhouette. The background between the arms/strap and body must also be transparent where appropriate. Refine natural flyaway-hair edges cleanly; avoid white halos, hard sticker outlines or residual stone-wall texture.
Background: true transparent alpha, not a white/gray/black/checkerboard picture. No replacement scene, floor, studio backdrop, frame or rectangular shadow.
Constraints: change only background extraction and necessary framing. No added people or objects, no typography, letters, numbers, logos, watermarks, paper pieces or graphics. Keep the result an original natural photograph, not an illustration.
```
