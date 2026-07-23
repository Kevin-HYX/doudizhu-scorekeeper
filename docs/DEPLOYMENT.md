# 部署与自定义域名

项目是纯静态网页，无构建命令和环境变量。

## Vercel 部署

### Git 集成

1. 在 Vercel 中导入 GitHub 仓库 `Kevin-HYX/doudizhu-scorekeeper`
2. Framework Preset 选择 `Other`
3. Root Directory 保持仓库根目录
4. Build Command 和 Output Directory 留空
5. 部署生产版本

此后 `main` 分支的更新可以由 Vercel 自动部署。

### 命令行部署

已登录 Vercel CLI 时，可在项目根目录运行：

```powershell
vercel --prod
```

## 自定义域名

生产域名为：

```text
dizhu.kevinspace.org.cn
```

域名在 Vercel 项目中添加后，需要在阿里云 DNS 为主域名 `kevinspace.org.cn` 配置 Vercel 返回的验证或 CNAME 记录。最终以 Vercel 的域名配置检查结果为准。

## 发布后验证

```powershell
curl.exe -I https://dizhu.kevinspace.org.cn
```

应确认：

- HTTPS 证书有效
- HTTP 状态码为 `200`
- 页面标题为“斗地主计分”
- JavaScript 和 CSS 静态资源加载成功
- 安全响应头来自 `vercel.json`
