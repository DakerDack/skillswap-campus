# Creative Edition 素材来源

2026-12-11 新增八类技能的原创编辑配图；完整提示词、原始 PNG 校验与 WebP/缩略图交付方式见 [category-themes/SOURCE.md](category-themes/SOURCE.md)。原摄影、编程及首页素材保持原样。

记录日期：2026-12-03。此目录只包含项目使用的字体、原创生成照片及其来源记录；四张设计参考图没有复制到这里。

## Anton Display 字体

- 本地文件：`anton.ttf`，170,812 字节；从官方 `Anton-Regular.ttf` 原样保存，仅调整文件名，未修改字体内容。
- 来源：[Google Fonts / google/fonts / ofl/anton](https://github.com/google/fonts/tree/main/ofl/anton)。
- 官方字体：[Anton-Regular.ttf](https://github.com/google/fonts/blob/main/ofl/anton/Anton-Regular.ttf)。本次通过同仓库的 GitHub Contents API 获取原始字节，因 raw 域名直连被重置。
- 官方许可：[OFL.txt](https://github.com/google/fonts/blob/main/ofl/anton/OFL.txt)；完整原文保留为 [OFL-Anton.txt](OFL-Anton.txt)。
- Copyright 2020 The Anton Project Authors；字体采用 SIL Open Font License 1.1。分发此字体时保留随附版权与许可文件，不将字体单独售卖。
- 官方字体 Git blob SHA：`4d65707db9d8663ccfa99cd28cd3a4e0025be178`。
- 官方许可 Git blob SHA：`93feddee37145696e123ea65a6772cab09663f9e`。
- 两份下载均校验内容长度和官方 Git blob SHA；未禁用 TLS 验证。

| 文件            | SHA-256                                                            |
| --------------- | ------------------------------------------------------------------ |
| `anton.ttf`     | `a4ba3a92350ebb031da0cb47630ac49eb265082ca1bc0450442f4a83ab947cab` |
| `OFL-Anton.txt` | `ee67e6ee22790b7929f1a3769ca2801d565c64b5a9096942c1adf5596de9c9e4` |

## 校园摄影照片

- 本地文件：`campus-camera.png`，1254 × 1254，2,447,425 字节。
- 来源：内置 `image_gen` 工具原创生成，非用户上传照片；没有输入参考图片或特定真实人物图像。
- 图中人物是虚构大学生，素材没有文字或品牌标识；用途为首页 CSS collage 的摄影照片。
- 文件为生成工具返回的原始 PNG 的逐字节副本，未裁剪、调色、转换格式或经 Python 处理；原生成文件保留不动。
- SHA-256：`c7a9e7903c9a4cb3dfd89fa4a2eedd6a840a3018dd49b1bfc5e1145386b372c6`。
- 完整生成 prompt 与工具记录见 [SOURCE.md](SOURCE.md)。

## 2026-12-10 海报交付副本

`round-2/camera-cutout.webp`、`round-2/coding-desk.webp` 由相邻同名原始PNG以Pillow WebP quality=95、method=6、exact=True编码。原始PNG、其生成来源和元数据原样保留；副本不裁切、不改尺寸、构图或颜色意图，透明通道保持。编码是有损交付优化，不冒称新生成素材或像素无损；picture/source使用WebP，原PNG作为回退。具体体积及视觉核对见 docs/development/A-poster-preload-2026-12-10.md。

## 2026-12-13 首页与纸纹交付副本

`round-2/campus-student-cutout.webp` 与 `round-2/paper-texture.webp` 从相邻同名 PNG 通过 `cwebp -m 6 -exact` 分别以质量 94 和 88 编码。保留原图、尺寸及透明通道。人物用 picture，纸纹用 CSS image-set，均可回退原 PNG。编码为有损压缩。校园场景与预约视图使用项目内联 SVG，无外部图片请求。
