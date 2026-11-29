# Portfolio Website

麻灵丹个人作品集网站。仓库根目录包含可直接托管的静态网站：主页 `index.html`，作品集内容位于 `portfolio/`。

## 本地预览

在仓库根目录运行：

```sh
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。请通过 HTTP 预览，以确保页面中的视频、字体和项目资源能正常加载。

## 源文件

`source/` 保存 React/Vite 作品集应用源文件和所需素材；在 `source/` 中运行 `npm install` 后执行 `npm run build` 可重新构建。构建脚本会先将分段的动态设计视频恢复成 MP4，再构建应用。
