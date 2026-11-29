# GitHub Pages 配置（SparkOpsDoc）

站点：**https://boyang167.github.io/SparkOpsDoc/**  
仓库：**boyang167/SparkOpsDoc**

## 一、Pages 发布源

https://github.com/boyang167/SparkOpsDoc/settings/pages

| 项 | 选择 |
|----|------|
| Source | **Deploy from a branch** |
| Branch | **gh-pages** |
| Folder | **/ (root)** |

不要选 **GitHub Actions**（workflow 使用 peaceiris 推 `gh-pages` 分支，不是 artifact 部署）。

## 二、Actions 写权限

https://github.com/boyang167/SparkOpsDoc/settings/actions

**Workflow permissions** → **Read and write permissions** → Save。

## 三、验证

1. Actions 里 **build-and-deploy** 成功。  
2. **Branches** 中存在 **gh-pages** 且含 `index.html`。  
3. 访问 https://boyang167.github.io/SparkOpsDoc/

## 四、日常发布

```bash
git push origin main
```