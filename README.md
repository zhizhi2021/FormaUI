# Forma Glacier & Mono

![React 19](https://img.shields.io/badge/React-19-2563eb) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0e7490) [![MIT](https://img.shields.io/badge/License-MIT-15803d)](LICENSE)

109 个纯平面 React 组件、2 个 Hooks、12 个矢量插画场景。组件直接以 TypeScript 源码交付，在 React 19 和 Tailwind CSS v4 项目中使用，无需额外的 UI、动效或图标库。仓库还提供零依赖 Node.js MCP 服务和 Agent Skill。

## Preview · 界面预览

| 通用企业后台 · 组织架构与编制管理 | 营销与激励中心（克制纯扁平语义色） |
| --- | --- |
| ![通用企业后台 — 组织架构](docs/screenshots/admin-organization.png) | ![通用企业后台 — 营销与激励](docs/screenshots/admin-campaigns.png) |

| 成员可编辑抽屉（原生 `<dialog>` 滑入/滑出） | 12 场景 30° 等轴测纯扁平插画库 |
| --- | --- |
| ![成员编辑抽屉](docs/screenshots/admin-drawer.png) | ![12 场景等轴测插画库](docs/screenshots/illustrations.png) |

| 智能算力与发布控制台（Cloud Dashboard） |
| --- |
| ![云算力控制台](docs/screenshots/dashboard.png) |

## Design philosophy · 设计原则

- **0px 层级**　通过留白、色阶与轮廓区分信息。禁用装饰阴影、渐变和背景模糊。
- **曲线有据**　同心圆角满足 `R_out = R_in + gap`。内凹圆角满足 `F <= H - R_bay`，避免路径相交。
- **四套主题**　在同一个 `<html>` 上设置 `data-accent="glacier"` 或 `"mono"`，搭配 `data-theme="light"` 或 `"dark"`。奖励场景另有 promo、gold、violet、mint 四组语义色。
- **原生交互**　抽屉、底部面板与模态框使用 `<dialog>`。动效尊重 `prefers-reduced-motion`，仅过渡必要属性。

[组件索引](skills/forma-glacier-mono/references/components.md) · [令牌表](skills/forma-glacier-mono/references/tokens.md) · [组合示例](skills/forma-glacier-mono/references/patterns.md)

## Quick start · 本地运行

推荐 Node.js 24 LTS 和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

### Live demo · 本地预览

以下链接使用 Vite 默认端口。若端口被占用，在终端显示的地址后追加对应片段。

| View | 内容 |
| --- | --- |
| [Gallery · #gallery](http://localhost:5173/#gallery) | 组件画廊与交互示例 |
| [Dashboard · #dashboard](http://localhost:5173/#dashboard) | 默认首页，指标卡片与图表 |
| [Enterprise Admin · #admin](http://localhost:5173/#admin) | 企业管理工作台 |
| [Auth & Status · #auth](http://localhost:5173/#auth) | 登录、验证与状态页 |

### Usage · 接入已有项目

保留 `src/components/forma/` 与 `src/styles/` 的相对位置，启用 Tailwind CSS v4，在入口引入一次 `./styles/globals.css`。以下示例放在 `src/` 下。

```tsx
import { FlatCard, PillButton, useFormaTheme } from "./components/forma";

export function Welcome() {
  const { theme, toggleTheme } = useFormaTheme();
  return (
    <FlatCard title="Forma">
      <PillButton onClick={toggleTheme}>
        切换到{theme === "light" ? "深色" : "浅色"}模式
      </PillButton>
    </FlatCard>
  );
}
```

## MCP Server · 本地工具服务

仅需 Node.js，可直接启动，无需安装前端依赖。保留完整仓库，服务从自身路径读取组件、样式与技能文件。使用标准 stdio，每行一条 UTF-8 JSON-RPC 消息。手动调试可用 `npm run mcp --silent`。客户端直接启动 `node`，避免 npm 日志干扰协议。

下例使用 `/path/to/forma-glacier-mono`，请替换为本机仓库绝对路径。已有配置时仅合并 `forma` 条目。若桌面应用无法找到 Node.js，将 `node` 换成可执行文件绝对路径。

### [Claude Code](https://code.claude.com/docs/en/mcp)

```sh
claude mcp add --transport stdio --scope local forma -- node "/path/to/forma-glacier-mono/mcp/server.mjs"
claude mcp list
```

### [Cursor](https://cursor.com/docs/context/mcp)

项目配置文件为 `.cursor/mcp.json`。

```json
{
  "mcpServers": {
    "forma": {
      "command": "node",
      "args": ["/path/to/forma-glacier-mono/mcp/server.mjs"]
    }
  }
}
```

### [Codex CLI](https://developers.openai.com/codex/mcp)

```sh
codex mcp add forma -- node "/path/to/forma-glacier-mono/mcp/server.mjs"
codex mcp list
```

也可直接在 `~/.codex/config.toml` 中添加以下配置。两种方式任选其一。

```toml
[mcp_servers.forma]
command = "node"
args = ["/path/to/forma-glacier-mono/mcp/server.mjs"]
```

### [Antigravity](https://antigravity.google/docs/mcp/?tab=ide)

在 MCP Servers 面板选择 **Copy Config File Path**，打开对应的 `mcp_config.json`，合并配置并刷新服务列表。

```json
{
  "mcpServers": {
    "forma": {
      "command": "node",
      "args": ["/path/to/forma-glacier-mono/mcp/server.mjs"]
    }
  }
}
```

### Tools & resources · 能力速查

| Tool | 示例参数 | 用途 |
| --- | --- | --- |
| `list_components` | `{"category":"forms","limit":5}` | 按类别浏览组件 |
| `search_components` | `{"query":"leadingIcon"}` | 匹配名称、属性、导出与描述 |
| `get_component` | `{"name":"FlatInput","includeSource":false}` | 查看路径、接口与导入语句，默认含源码 |
| `get_tokens` | `{"section":"motion"}` | 查询 colors、promo、radius、motion 或 all |
| `list_illustrations` | `{}` | 获取插画目录与 JSX |
| `audit_forma_code` | `{"code":"<div className='shadow-md' />"}` | 返回违规位置与修复建议 |

资源包括 `forma://catalog`（JSON）、`forma://tokens`（完整 CSS）、`forma://skill`（技能说明）。审计仅静态匹配字面量，动态类名、几何关系与键盘行为仍需人工检查。提交片段时排除调色板定义。

## Agent Skill · 安装与使用

将 [forma-glacier-mono](skills/forma-glacier-mono/) 整个目录复制到客户端的技能目录，保留 `SKILL.md` 和 `references/`。例如在仓库根目录为 Codex 安装用户级技能。

```powershell
New-Item -ItemType Directory -Force "$HOME/.agents/skills"
Copy-Item -Recurse ./skills/forma-glacier-mono "$HOME/.agents/skills/"
```

macOS 或 Linux 可执行以下命令。

```sh
mkdir -p ~/.agents/skills
cp -R skills/forma-glacier-mono ~/.agents/skills/
```

重新打开会话，输入「使用 $forma-glacier-mono 组合一个带签到奖励的仪表盘，检查四套主题和减少动态效果设置」。技能可独立使用，连接 MCP 后还能按需读取当前源码。

## Verification · 验证

```sh
npm run mcp:test
npx tsc --noEmit
npm run build
npm run preview
```

新增组件时同步更新公共导出与技能组件索引。修改主题时同步检查令牌表。MCP 在请求时读取本地文件。

## License · 许可

[MIT](LICENSE) © 2026 Forma Glacier & Mono contributors
