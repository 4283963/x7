# Private Gallery

一个加密的私人图片画廊系统，包含三个组件：

- **art-vault** - Node.js 后端，文件加密存储服务
- **art-gallery** - Next.js 前端画廊界面
- **art-keygen** - CLI 工具，用于生成临时访问令牌

## 特性

- 🔒 **端到端加密**：所有图片存储时使用 AES-256-CTR 加密
- 🎫 **临时令牌**：使用 JWT 生成有时效的访问令牌
- 🖼️ **精美画廊**：瀑布流布局的现代化画廊界面
- 🚫 **防盗链**：直接复制图片链接无法在其他地方访问
- 📤 **上传功能**：支持拖拽上传图片

## 快速开始

### 1. 初始化设置

```bash
chmod +x setup.sh
./setup.sh
```

### 2. 生成访问令牌

```bash
cd art-keygen

# 生成 1 小时有效的令牌
npm start -- generate

# 生成 24 小时有效的令牌
npm start -- generate --expires=24h

# 生成仅访问特定文件的令牌
npm start -- generate --scope=<file-id> --expires=30m

# 复制到剪贴板
npm start -- generate --copy
```

### 3. 启动服务

**终端 1 - 启动后端：**
```bash
cd art-vault
npm start
```

**终端 2 - 启动前端：**
```bash
cd art-gallery
npm run dev
```

### 4. 访问画廊

打开浏览器访问 `http://localhost:3000`，粘贴令牌即可访问。

## 使用 Docker

```bash
docker-compose up -d
```

## 架构说明

### 安全机制

1. **文件加密**：
   - 上传时使用 AES-256-CTR 加密
   - 每个文件使用独立的 IV（初始化向量）
   - 加密密钥存储在 `.encryption-key` 文件中

2. **访问令牌**：
   - JWT 令牌由 `art-keygen` 生成
   - 令牌包含作用域（scope）和过期时间
   - 所有 API 请求需要在 Header 中携带令牌
   - 直接访问图片需要在 URL 中携带令牌

3. **防盗链**：
   - 图片 URL 包含临时令牌参数
   - 令牌过期后链接失效
   - 令牌作用域限制只能访问特定文件

### API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/upload` | 上传加密图片 |
| GET | `/api/files` | 列出所有文件 |
| GET | `/api/files/:id` | 获取文件元数据 |
| GET | `/api/files/:id/raw?token=...` | 获取解密后的图片 |
| DELETE | `/api/files/:id` | 删除文件 |

## 项目结构

```
.
├── art-vault/          # 加密存储后端
│   ├── src/
│   │   ├── crypto.js   # 加密/解密逻辑
│   │   ├── storage.js  # 文件存储管理
│   │   ├── auth.js     # JWT 验证
│   │   ├── routes.js   # API 路由
│   │   └── index.js    # 服务入口
│   └── package.json
├── art-gallery/        # Next.js 前端
│   ├── src/
│   │   ├── components/ # React 组件
│   │   ├── lib/api.ts  # API 客户端
│   │   └── app/        # Next.js 页面
│   └── package.json
├── art-keygen/         # CLI 令牌工具
│   ├── src/index.js    # CLI 入口
│   └── package.json
├── docker-compose.yml
└── setup.sh
```

## 安全注意事项

- 🔐 `.encryption-key` 和 `.jwt-secret` 文件包含敏感信息，请勿提交到版本控制
- 🚨 生成的令牌应妥善保管，不要分享给不信任的人
- ⏰ 使用短时效的令牌（如 30m 或 1h）提高安全性
- 📋 特定文件访问令牌（scope）比全局令牌更安全

## License

MIT
