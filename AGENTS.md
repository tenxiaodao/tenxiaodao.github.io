# Hexo 文章写作

在 `source/_posts/` 生成文章时，使用项目模板并在交付前补齐文章头。正文和元数据的标题保持一致。

- 在 Hexo 根目录运行 `npm run post -- "文章标题"`。中文标题会生成拼音短链接。需要英文短链接时加 `--slug my-post`，可用 `--categories 工具资源 --tags Hexo --tags Markdown` 设置分类和多个标签。
- 根据正文选取相关标签和一个合适的已有分类。有真实封面地址就填入 `cover`，没有时留空。按需添加 `series`、`description`、`comments` 等文章专属设置。
- 直接写入 Markdown 时，用 `npm run posts:format` 整理文章头。工具会从一级标题或文件名补标题，并生成缺少的时间、短名和固定链接。该命令处理整个文章目录。
- 修订旧文保留原有的 `date`、`permalink`、`slug` 和专属设置。内容有实质更新时填写 `updated`。仅整理格式时保留原有时间。
- 运行 `npm run posts:check` 检查格式和重复链接。检查命令不会写入文章。
