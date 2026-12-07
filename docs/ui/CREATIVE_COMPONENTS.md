# Creative「圆环信号」控件采用说明

本说明用于延续已验收的「圆环信号」方向，不增加业务字段、状态或操作。反馈精修已由用户批准并随 PR #4 合并；预约公共壳接入的当前截图仍需单独审查。按钮、链接与下拉结构来自当前源码；示例是采用方法，不是新的公共 React 组件或业务实现。全局原则见 [UI 约定](../UI_GUIDELINES.md)。

## 先确认作用域

| 采用内容                | 所需样式与边界                                                                                                                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CreativeFeedback`      | 自动导入自己的局部 CSS，复用原 `Feedback`；不依赖 `.creative-preview` 或 A 的 CSS，可直接用于 B/C。                                                                                                  |
| 圆环主/次按钮、详情链接 | 来自 `src/app/creative/creative.css`，公共 App 已导入；以下完整交互示例用于已启用 `.creative-preview` 的页面。部分基础类虽然全局可见，不能据此认为未启用主题的页面具有相同焦点、按压与减少动态行为。 |
| 原生输入与下拉          | 标签、错误关联方式可复用；输入的尺寸、背景、边线来自所属模块的局部 CSS。下拉菜单的品牌增强由现有 `.creative-preview` 中的 `@supports (appearance: base-select)` 控制，不支持时保留原生菜单。         |

目前公共壳主题覆盖 `/`、`/explore`、`/publish`、`/listings/:id`、`/bookings`、`/bookings/:id`、`/profile`。预约路径的公共导航、背景、容器、页脚、焦点及原生下拉增强现已具备主题作用域；B/C 可以直接在自己的展示代码中采用下方现有圆环控件，不必导入 A 的私有 CSS，也不要额外嵌套 `.creative-preview`。该类还包含整页背景、纹理和 `100svh` 最小高度，整页只由公共 App 保留一个主题根节点。未知路径仍用原 404 外观，业务组件是否采用主题仍由各成员负责。

## 品牌比例与颜色

| 用途        | 当前值或规则                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| 品牌橙      | `--creative-orange: #f5793b`；用于操作与少量强调，不用作小字正文底色上的唯一提示。                       |
| 墨黑 / 纸白 | `--creative-ink: #151515` / `--creative-paper: #f8f5ef`。                                                |
| 辅助表面    | `--creative-muted: #ded8cf`、纸色表面和细边线；保留内容层次，不把全部区域改成圆角卡片。                  |
| 展示字体    | 本地 Anton 仅用于英文品牌与展示标题；中文、输入、长说明使用清晰的系统无衬线。                            |
| 控件比例    | 主按钮最小高度 52px，详情入口和重试等触控目标至少 44×44px；相邻操作保留至少 8px。                        |
| 动作        | hover 转向圆形动作标记，按住缩小动作标记；按钮本体与文字保持稳定。减少动态模式取消运动，保留状态与操作。 |

颜色变量定义在 `src/app/creative/creative.css`。`CreativeFeedback` 对所用品牌变量有回退，单独采用时不要求导入整页主题。

## 主操作、次操作和详情入口

以下结构用于已有 Creative 主题的页面。`saving` 与 `onCancel` 由页面提供；提交在所属表单处理，组件样式不处理 API。主操作保持一种明确强调，取消使用次操作；导航用 `Link`，状态变更用 `button`，不要将链接伪装为可禁用按钮。

```tsx
<div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
  <button className="creative-action is-primary" type="submit" disabled={saving} aria-busy={saving}>
    <span className="creative-action-label">{saving ? '正在保存…' : '保存修改'}</span>
    <span className="creative-action-icon" aria-hidden="true">
      {saving ? '…' : '↗'}
    </span>
  </button>
  <button
    className="creative-action is-secondary"
    type="button"
    disabled={saving}
    onClick={onCancel}
  >
    <span className="creative-reset-icon" aria-hidden="true">
      ↶
    </span>
    <span className="creative-action-label">取消编辑</span>
  </button>
</div>
```

实际页面优先使用自己模块的布局类设置上述 `flex`、换行和间距；示例的行内样式仅为展示所需容器，不要求引入 A 的 `.listings-actions`。保持按钮可见文字，不用装饰箭头代替名称。`disabled` 或已禁用的 `fieldset` 用于真实请求期间的防重复；`aria-busy` 只说明状态，不能代替禁用及业务提交保护。

详情导航保留真实 ID，采用原 `Link` 与独立的圆环箭头，不嵌入翻转按钮：

```tsx
import { Link } from 'react-router-dom';

<Link className="creative-detail-link" to={`/listings/${listing.id}`}>
  查看详情 <span aria-hidden="true">↗</span>
</Link>;
```

`.creative-detail-link` 的圆环样式依赖最后一个 `span`，不要把非装饰说明放入这个位置。整张技能海报的 3D、ARIA 与键盘模型由现有 `FlipSkill` 维护；业务页不复制实现或把新的按钮嵌进翻面按钮。

## 原生字段、标签与错误

已有公共下拉增强继续使用原生 `select`。在支持的浏览器中采用品牌弧角菜单、圆形选中标记；其他浏览器使用原生回退。不要改为自制 `div` 菜单，也不截获 Enter、Space、方向键或 Escape 来实现第二套选择行为。

下面结构放在组件内，`useId()` 为每次挂载生成字段 ID。`value`、`error`、`onChange` 与 `kind` 由所属页面管理；示例中的 `.feature-field`、`.feature-field-error` 是模块内局部类示意，不是已提供的公共样式。

```tsx
const id = useId();
const helpId = `${id}-help`;
const errorId = `${id}-error`;

return (
  <>
    <div className="feature-field">
      <label htmlFor={`${id}-text`}>说明（必填）</label>
      <p id={helpId}>写清希望获得或能够提供的帮助。</p>
      <textarea
        id={`${id}-text`}
        value={value}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${helpId} ${errorId}` : helpId}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p className="feature-field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>

    <div className="feature-field">
      <label htmlFor={`${id}-kind`}>供需类型</label>
      <select id={`${id}-kind`} value={kind} onChange={onKindChange}>
        <option value="">全部</option>
        <option value="offer">提供技能</option>
        <option value="need">寻求帮助</option>
      </select>
    </div>
  </>
);
```

组件需从 `react` 导入 `useId`。上述供需选择是筛选用法；编辑已发布帖子时不得借此修改不可变的 `kind`。分类仍是自由文本精确匹配，不从示例推导新的分类枚举。

所属模块可参考 A 当前字段的视觉比例：16px 输入文字、约 52px 最小控件高度、13px 适度弧角和纸色表面；焦点同时有清晰外轮廓与橙色边线，错误有深红文字和就地说明。将 CSS 限定在自己的表单内，不导入 A 的 `creative-listing-form.css`、`creative-explore.css`，不写全局 `input`/`button` 覆盖。手机允许单列和长文本换行，避免固定宽度。

已有 A 表单保留提交时聚焦错误摘要、锚点进入对应字段、取消编辑后返焦的行为；视觉接入不修改它们。新页面也应在实际校验后给出可定位的错误，不能每次输入或失焦时抢焦点。

## 独立采用 CreativeFeedback

例如从 `src/features/booking/index.tsx` 或 `src/features/fulfillment/index.tsx` 采用：

```tsx
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';

<CreativeFeedback kind="loading">正在加载预约…</CreativeFeedback>;
```

从更深目录导入时调整相对路径。组件自行导入 `CreativeFeedback.css`，其内部仍渲染原 `Feedback`；无需在业务模块复制 CSS，也不需要 `.creative-preview`。样式自行声明既有本地 Anton，复用 `/creative/anton.ttf` 与 `/creative/round-2/paper-texture.png`，不请求外部图片或字体。

反馈使用纸色基底、顶部局部线条、既有纸纹、轻微错位纸层与单角收口，不以四块不同颜色的圆角框区分状态。英文状态题签采用 Anton，中文正文为 16px，按真实内容换行；成功反馈另用紧凑比例与 15px 正文，避免每次成功都占据大型提示区。

| `kind`    | 外观、题签与语义                                                | 页面责任                                                                                       |
| --------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `loading` | `ONE MOMENT.`、虚线圆环；原 `role="status"`。                   | 在请求期间展示，禁止重复提交；不靠装饰动画说明是否仍在请求。                                   |
| `empty`   | `TAKE NOTE.`、错位双环；不新增 live region。                    | 用于成功读取后的空结果或中性业务说明（如帖子已下架）；给出下一步提示，不能将请求错误当空列表。 |
| `error`   | `TRY AGAIN.`、橙黑圆环、深红顶部线条与正文；原 `role="alert"`。 | 使用真实 API 错误，保留输入，根据是否能重试传入回调。                                          |
| `success` | `ALL SET.`、紧凑纸面与鼠尾草圆标；原 `role="status"`。          | 仅在真实请求成功后显示，不用点击、悬停或本地动效冒充成功。                                     |

`TAKE NOTE.` 是中性题签，不表示“尚未创建任何帖子”，因此也适合承载已下架、已有预约不受影响等真实说明。四种英文题签均显式 `aria-hidden`；纸纹、圆环和品牌双斜线不承载业务信息，读屏仍以调用方传入的真实中文内容为准。

以下是四种接口用法的查阅示例，业务页面根据自己的实际状态选择渲染，不应将四种状态同时填入页面：

```tsx
<>
  <CreativeFeedback kind="loading">正在加载预约…</CreativeFeedback>
  <CreativeFeedback kind="empty">暂时没有符合条件的预约。</CreativeFeedback>
  <CreativeFeedback kind="error" onRetry={reload}>
    {errorMessage}
  </CreativeFeedback>
  <CreativeFeedback kind="success">修改已保存。</CreativeFeedback>
</>
```

`reload` 和 `errorMessage` 由页面提供。`onRetry` 仍是 `() => void`；传入后由包装渲染一个原生 `button` 并直接调用该回调，不传则不渲染。原 `Feedback` 文件和默认重试按钮保持不变，包装不重复传入 `onRetry`，因此不会生成两个重试入口。若加载期间不应继续重试，应切换到 `loading` 或不再传入回调；包装没有 `disabled` prop，不管理请求或捕获异步错误。对于返回 Promise 的页面函数，可用 `onRetry={() => void reload()}`，由页面处理结果和错误。

重试采用橙色文字面与独立黑圆 `↗`，按钮最小高度 52px；箭头显式 `aria-hidden`，可访问名称仍是“重试”。hover 仅转向动作圆钮，按住将圆钮缩至 0.88，按钮本体与文字不跳位；`prefers-reduced-motion` 取消这些旋转、缩放和过渡，操作保留。键盘焦点可见，窄容器将操作放在正文下方，宽容器才并排。

保持原 `Feedback` 的 props 与 ARIA，不添加 wrapper 的 `alert`/`status`，不在已有 `alert` 容器内嵌套错误反馈。题签和圆形装饰只补充视觉层级，不能代替可读的状态文字。

仍需原蓝白默认外观的页面继续从 `../../shared/ui/Feedback` 导入 `Feedback`。不要通过 `CreativeFeedback` 的包装 class 给整块 B/C 内容强制换肤；只替换自己明确要采用的反馈实例。

## 接入后的实际检查

在原模块测试之外，检查 320/375px 与桌面、长中文和连续英文、键盘 Tab/Enter 重试、触屏、焦点、真实失败到重试恢复、请求中的重复操作及 `prefers-reduced-motion`。默认 `Feedback` 应继续保持原外观，未采用包装的区域不受影响。

保留业务模块现有测试和检查门槛。组件规范、截图或 isolated 反馈演示不证明预约/履约业务完成；各模块需运行真实类型、Lint、格式、单元、构建与相关 Playwright，并记录实际命令与结果。此文不预填本轮测试通过结论。
