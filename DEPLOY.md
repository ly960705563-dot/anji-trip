# 安吉旅行攻略 · 云端部署指南

## 一、创建 Supabase 项目

1. 打开 [supabase.com](https://supabase.com) 注册并新建项目（选离你最近的区域）
2. 进入项目 → **SQL Editor** → 粘贴并执行 `supabase/schema.sql` 里的所有 SQL
3. 进入 **Storage** → 新建 bucket，名字：`memories`，**Public bucket 选 On**（公开读）
4. 进入 **Authentication → Providers** → 启用 **Email** 登录（默认启用）
5. 进入 **Settings → API**，复制：
   - **Project URL**（形如 `https://xxxxx.supabase.co`）
   - **anon public key**（一长串字符串）

## 二、本地配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env，填入上面复制的值
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

启动后右上角"登录"按钮可用了。

## 三、部署到 Vercel

### 方式 A：Git 部署（推荐）

```bash
git init
git add .
git commit -m "init"
# 推送到 GitHub
gh repo create anji-trip --public --source=. --push
```

然后：
1. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录
2. **New Project** → 选择 `anji-trip` 仓库 → Import
3. 在 **Environment Variables** 添加：
   - `VITE_SUPABASE_URL` = 你的 Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = 你的 anon key
4. **Deploy** → 等待 1 分钟 → 拿到形如 `https://anji-trip.vercel.app` 的网址，发给朋友即可

### 方式 B：CLI 部署

```bash
npm i -g vercel
vercel
# 按提示登录，配置环境变量
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel --prod
```

## 四、配置认证回调

部署完成后，到 Supabase：
**Authentication → URL Configuration**：
- **Site URL** 改为你的 Vercel 域名（如 `https://anji-trip.vercel.app`）
- **Redirect URLs** 添加 `https://anji-trip.vercel.app/**`

## 五、常见问题

| 问题 | 解决 |
|---|---|
| 登录后没反应 | 检查 Vercel 环境变量是否正确，重新部署 |
| 注册收不到邮件 | 在 Supabase → Auth → Email Templates 看下发送日志，确认没进垃圾邮件 |
| 图片上传失败 | 确认 `memories` bucket 已创建且为 Public；执行 schema 末尾的 Storage 策略 |
| 想重置数据 | 在 Supabase → Table Editor 直接清空对应表 |

## 六、数据归属

每个用户的数据（手记、印章、清单、行程）都通过 RLS 隔离，**只有登录用户本人能读写自己的数据**。未登录时仍可使用本地模式（数据存浏览器），登录后自动接管到云端。
