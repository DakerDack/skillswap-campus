# Creative「圆环信号」控件采用说明

本说明用于复用已验收外观，不增加业务字段、状态或操作。按钮、链接与下拉结构来自当前源码；示例是采用方法，不是新的公共 React 组件或业务实现。全局原则见 [UI 约定](../UI_GUIDELINES.md)。

## 先确认作用域

| 采用内容                | 所需样式与边界                                                                                                                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CreativeFeedback`      | 自动导入自己的局部 CSS，复用原 `Feedback`；不依赖 `.creative-preview` 或 A 的 CSS，可直接用于 B/C。                                                                                                  |
| 圆环主/次按钮、详情链接 | 来自 `src/app/creative/creative.css`，公共 App 已导入；以下完整交互示例用于已启用 `.creative-preview` 的页面。部分基础类虽然全局可见，不能据此认为未启用主题的页面具有相同焦点、按压与减少动态行为。 |
| 原生输入与下拉          | 标签、错误关联方式可复用；输入的尺寸、背景、边线来自所属模块的局部 CSS。下拉菜单的品牌增强由现有 `.creative-preview` 中的 `@supports (appearance: base-select)` 控制，不支持时保留原生菜单。         |

目前公共壳主题覆盖 `/`、`/explore`、`/publish`、`/listings/:id`、`/profile`。`/bookings` 与 `/bookings/:id` 尚未启用该整页主题；B/C 不需要等待主题扩展即可开发业务或采用 `CreativeFeedback`。不要为获得按钮样式在局部模块套上 `.creative-preview`，该类还包含背景、纹理和 `100svh` 最小高度。需要扩大整页范围时协调公共壳，保持原路由与业务契约。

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

从更深目录导入时调整相对路径。组件自行导入 `CreativeFeedback.css`，其内部仍渲染原 `Feedback`；无需在业务模块复制 CSS，也不需要 `.creative-preview`。

| `kind`    | 外观与语义                                   | 页面责任                                                         |
| --------- | -------------------------------------------- | ---------------------------------------------------------------- |
| `loading` | 纸色、虚线圆环；原 `role="status"`。         | 在请求期间展示，禁止重复提交；不靠装饰动画说明是否仍在请求。     |
| `empty`   | 纸色、空心圆环；不新增 live region。         | 请求成功且确实无结果时展示，给出可行动的提示；错误不能当空列表。 |
| `error`   | 暖纸色、深红边线与文字；原 `role="alert"`。  | 使用真实 API 错误，保留输入，根据是否能重试传入回调。            |
| `success` | 浅鼠尾草表面、深绿文字；原 `role="status"`。 | 仅在真实请求成功后显示，不用点击、悬停或本地动效冒充成功。       |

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

`reload` 和 `errorMessage` 由页面提供。`onRetry` 仍是 `() => void`；传入后显示原生“重试”按钮，不传则不渲染。若加载期间不应继续重试，应切换到 `loading` 或不再传入回调；包装没有 `disabled` prop，不管理请求或捕获异步错误。对于返回 Promise 的页面函数，可用 `onRetry={() => void reload()}`，由页面处理结果和错误。

保持原 `Feedback` 的 props 与 ARIA，不添加 wrapper 的 `alert`/`status`，不在已有 `alert` 容器内嵌套错误反馈。圆形装饰只补充层级，不能代替可读的状态文字。重试触控目标至少 44×44px，键盘焦点可见；窄屏允许按钮移到下一行。减少动态模式不缩放重试圆标，重试功能保留。

仍需原蓝白默认外观的页面继续从 `../../shared/ui/Feedback` 导入 `Feedback`。不要通过 `CreativeFeedback` 的包装 class 给整块 B/C 内容强制换肤；只替换自己明确要采用的反馈实例。

## 接入后的实际检查

在原模块测试之外，检查 320/375px 与桌面、长中文和连续英文、键盘 Tab/Enter 重试、触屏、焦点、真实失败到重试恢复、请求中的重复操作及 `prefers-reduced-motion`。默认 `Feedback` 应继续保持原外观，未采用包装的区域不受影响。

保留业务模块现有测试和检查门槛。组件规范、截图或 isolated 反馈演示不证明预约/履约业务完成；各模块需运行真实类型、Lint、格式、单元、构建与相关 Playwright，并记录实际命令与结果。此文不预填本轮测试通过结论。
