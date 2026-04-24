# 无限英雄

一个可翻页的 AI 漫画生成器。

这个版本已经拆成两条模型链路：

- 剧情文本：`Gemini` API
- 漫画生图：第三方 `gemini-3.1-flash-image-preview`

## 本地运行

前置要求：

- Node.js 20+

安装依赖：

```bash
npm install
```

只看前端界面可以直接：

```bash
npm run dev
```

如果要在本地完整测试 `API` 代理，请使用：

```bash
vercel dev
```

打开应用后，点击页面里的 `API 密钥` 按钮，填入：

- Gemini 文本 API Key
- 第三方生图 API Key

密钥会保存在当前浏览器的 `localStorage` 中，不会写入仓库。

## 说明

- 主角和搭档图片会作为参考图传给生图接口，用于保持角色一致性。
- 浏览器现在只请求同域 `/api/*` 代理，不再直接跨域调用第三方接口。
- 生成结果支持导出为 PDF。
- 这个仓库不再依赖 AI Studio 的选钥匙能力，可以直接部署到 Vercel。
