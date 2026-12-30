import {
  mkdirSync,
  writeFileSync,
  rmSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import { resolve, relative } from "node:path";
import { deflateRawSync } from "node:zlib";

const outDir = resolve(process.cwd(), "dist-xboard/Forma");
const zipPath = resolve(process.cwd(), "dist-xboard/Forma.zip");
mkdirSync(outDir, { recursive: true });

// Remove Vite's temporary HTML entry from theme root (Xboard uses dashboard.blade.php)
const htmlEntry = resolve(outDir, "xboard.html");
if (existsSync(htmlEntry)) {
  rmSync(htmlEntry);
}

// 1. Xboard ThemeService config.json
const themeConfig = {
  name: "Forma",
  description: "Forma Glacier & Mono — 零阴影雕塑几何风格 Xboard 用户前端主题",
  version: "1.0.0",
  images: "",
  configs: [
    {
      label: "默认色系",
      placeholder: "请选择默认品牌色系",
      field_name: "accent",
      field_type: "select",
      select_options: {
        glacier: "Glacier 冰川蓝",
        mono: "Mono 云石黑",
      },
      default_value: "glacier",
    },
    {
      label: "默认明暗模式",
      placeholder: "请选择默认明暗外观",
      field_name: "mode",
      field_type: "select",
      select_options: {
        light: "浅色模式",
        dark: "深色模式",
      },
      default_value: "light",
    },
    {
      label: "首页模式",
      placeholder: "请选择默认首页展示样式",
      field_name: "home_page",
      field_type: "select",
      select_options: {
        landing: "常规首页",
        download: "APP 下载页",
      },
      default_value: "landing",
    },
    {
      label: "顶部全局公告条",
      placeholder: "留空则不显示顶部横幅公告",
      field_name: "announcement",
      field_type: "input",
      default_value: "",
    },
    {
      label: "下载页展示模式",
      placeholder: "请选择下载页客户端展示方式",
      field_name: "download_mode",
      field_type: "select",
      select_options: {
        auto: "自动（配置下载直链时仅展示自研客户端）",
        official: "自研客户端模式（精简，仅展示官方 APP）",
        third_party: "第三方客户端模式（展示全部主流客户端）",
      },
      default_value: "auto",
    },
    {
      label: "自研客户端名称",
      placeholder: "留空默认显示「站点名 客户端」",
      field_name: "download_app_name",
      field_type: "input",
      default_value: "",
    },
    {
      label: "自研客户端版本号",
      placeholder: "例如 v2.4.0（选填）",
      field_name: "download_app_version",
      field_type: "input",
      default_value: "",
    },
    {
      label: "Windows 客户端下载链接",
      placeholder: "留空使用内置推荐客户端下载源",
      field_name: "download_windows",
      field_type: "input",
      default_value: "",
    },
    {
      label: "macOS 客户端下载链接",
      placeholder: "留空使用内置推荐客户端下载源",
      field_name: "download_macos",
      field_type: "input",
      default_value: "",
    },
    {
      label: "iOS 客户端下载链接",
      placeholder: "留空使用内置推荐客户端下载源",
      field_name: "download_ios",
      field_type: "input",
      default_value: "",
    },
    {
      label: "Android 客户端下载链接",
      placeholder: "留空使用内置推荐客户端下载源",
      field_name: "download_android",
      field_type: "input",
      default_value: "",
    },
    {
      label: "Linux 客户端下载链接",
      placeholder: "留空使用内置推荐客户端下载源",
      field_name: "download_linux",
      field_type: "input",
      default_value: "",
    },
    {
      label: "自定义页脚 HTML",
      placeholder: "可插入 Crisp / Chatwoot 客服脚本或统计代码",
      field_name: "custom_html",
      field_type: "textarea",
      default_value: "",
    },
  ],
};

writeFileSync(
  resolve(outDir, "config.json"),
  JSON.stringify(themeConfig, null, 2) + "\n",
  "utf8"
);

// 2. Xboard Laravel Blade view (dashboard.blade.php)
const bladeTemplate = `<!doctype html>
<html lang="zh-CN" data-accent="{{ $theme_config['accent'] ?? 'glacier' }}" data-theme="{{ $theme_config['mode'] ?? 'light' }}">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{ $title }}</title>
  @if(!empty($logo))
  <link rel="icon" href="{{ $logo }}" />
  @endif
  <link rel="stylesheet" href="/theme/{{ $theme }}/assets/forma-xboard.css?v={{ $version }}" />
  <script type="module" crossorigin src="/theme/{{ $theme }}/assets/forma-xboard.js?v={{ $version }}"></script>
</head>

<body>
  <script>
    window.routerBase = "/";
    window.settings = {
      title: @json($title),
      assets_path: '/theme/{{ $theme }}/assets',
      theme: {
        accent: @json($theme_config['accent'] ?? 'glacier'),
        mode: @json($theme_config['mode'] ?? 'light')
      },
      version: @json($version),
      description: @json($description),
      announcement: @json($theme_config['announcement'] ?? ''),
      home_page: @json($theme_config['home_page'] ?? 'landing'),
      download_mode: @json($theme_config['download_mode'] ?? 'auto'),
      download_app_name: @json($theme_config['download_app_name'] ?? ''),
      download_app_version: @json($theme_config['download_app_version'] ?? ''),
      downloads: {
        windows: @json($theme_config['download_windows'] ?? ''),
        macos: @json($theme_config['download_macos'] ?? ''),
        ios: @json($theme_config['download_ios'] ?? ''),
        android: @json($theme_config['download_android'] ?? ''),
        linux: @json($theme_config['download_linux'] ?? '')
      },
      i18n: ['zh-CN', 'zh-TW', 'en-US', 'ru-RU'],
      logo: @json($logo)
    };
  </script>
  <div id="app"></div>
  {!! $theme_config['custom_html'] ?? '' !!}
</body>

</html>
`;

writeFileSync(resolve(outDir, "dashboard.blade.php"), bladeTemplate, "utf8");

// 3. Build zero-dependency upload-ready Forma.zip for Xboard Admin ThemeService::upload()
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFiles(dir, baseDir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...collectFiles(full, baseDir));
    } else {
      const rel = relative(baseDir, full).replace(/\\/g, "/");
      results.push({ name: `Forma/${rel}`, data: readFileSync(full) });
    }
  }
  return results;
}

function createZipBuffer(files) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.name, "utf8");
    const raw = file.data;
    const compressed = deflateRawSync(raw, { level: 9 });
    const crc = crc32(raw);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localChunks.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralChunks.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralDir, eocd]);
}

const zipFiles = collectFiles(outDir, outDir);
writeFileSync(zipPath, createZipBuffer(zipFiles));

console.log("[Forma Xboard] Theme packaged cleanly at:", outDir);
console.log("[Forma Xboard] Upload-ready ZIP archive:", zipPath);
