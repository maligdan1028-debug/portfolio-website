import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative } from 'node:path';
const root = process.cwd();
const data = JSON.parse(readFileSync(resolve(root, 'content/portfolio.json'), 'utf8'));
const errors = [];
const ids = new Set();
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 20 || (major === 20 && minor < 19)) errors.push('Node.js 需要不低于 20.19');
if (!Array.isArray(data.projects) || !data.projects.length) errors.push('请至少保留一个作品');
for (const p of data.projects ?? []) {
  if (!p.id || ids.has(p.id)) errors.push(`作品编号缺失或重复：${p.id}`);
  ids.add(p.id);
  if (!p.title?.trim()) errors.push(`作品标题为空：${p.id}`);
  if (p.image) {
    const path = resolve(root, 'public', p.image.replace(/^\//, ''));
    if (relative(resolve(root, 'public'), path).startsWith('..') || !existsSync(path)) errors.push(`素材不存在：${p.image}`);
  }
}
if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push('联系邮箱格式不正确');
for (const file of ['app/page.tsx', 'app/portfolio.tsx', 'app/globals.css', 'app/layout.tsx']) if (!existsSync(resolve(root, file))) errors.push(`缺少文件：${file}`);
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`模板检查通过：${data.projects.length} 个作品；图片留空时显示占位框；联系方式留空时显示待补充；Node.js ${process.versions.node}。`);
