# LXMarkCarry 0.1.0

Pack local illustrations into a Markdown copy or split embedded images into a folder ZIP. Works offline in a desktop browser. [简体中文](#简体中文)

## Start

1. Save **LXMarkCarry.html** and double-click it in Windows. No installation or server is needed. The sample is ready to download.
2. Choose **Open folder** for the smallest folder containing the document and pictures. If they sit together, **Choose files** or drop them together. When several documents are present, choose the filename above the preview. Each download covers every supported image in the current document.
3. Click a thumbnail to find its source line. Check the names and sizes. Download **Single .md** to send one file. Some readers hide data URLs. For those readers, choose **Folder ZIP**, extract all files and keep the Markdown next to the images folder.

To unpack later, open the exported .md by itself here and download **Folder ZIP**. Images are stored byte for byte as `images/figure-001.jpeg` and similar names. Repeated content shares one file. Original directory names are discarded. Repacking this extracted document produces the same portable text for supported inputs. Keep originals if the original layout matters.

## Checks and recovery

- Use UTF-8 `.md`, `.markdown` or `.mdown` files and PNG, JPEG, GIF or WebP images. Ordinary single-line inline and reference images are supported, including collapsed and shortcut references, Chinese text, spaces, angle brackets, common titles and URL-encoded paths. Prefer `![lake](<art/Mirror Lake.jpg>)` for spaces.
- Paths are relative to the selected draft and matched with Unicode normalization and case folding. A parent directory must be inside the selected root. A basename alone never guesses a subfolder. Missing images, ambiguous references, unsafe paths and invalid images block export. Fix the source path or open the correct parent folder.
- Network images stay as links. The tool never retrieves them. A document with only online links or no images has nothing to pack. Review the file before sending. Embedded content, image metadata and source HTML travel with it.
- Ordinary fenced and inline code is skipped. The preview is simplified. Long lines are abbreviated for display. HTML images, wiki syntax, multiline destinations, complex nested Markdown, query or fragment suffixes and unusual escapes are outside the supported grammar. Other text passes through. A definition shared with an ordinary link changes that link's destination too.
- Limits per operation are 5,000 selected files, 120,000 lines, 400 image occurrences, 16 MiB and 24 megapixels per image, 24 MiB total image inputs and 32 MiB per Markdown document including embedded output. Use smaller inputs if needed.
- A new import replaces the workspace. **Undo** recovers the previous import or clear once. Originals are never edited. Use a new download name and keep a backup. Closing the tab releases the workspace. Only an explicit language choice is saved locally if available. First use defaults to English. Browser file storage may vary by file location.
- **LXMarkCarry-Source.zip** contains the project and [tests](docs/testing.md). Compare downloads against **SHA256SUMS.txt**. This is the first release. No conversion of prior settings is required. Keep your previous HTML file when updating.

## 简体中文

**Markdown 插图随文打包**。在 Windows 上双击 **LXMarkCarry.html**，无需安装和联网。首次显示英文，在顶栏选“简体中文”。可以直接用示例试下载。

1. 用“打开文件夹”选择包含文稿和全部图片的最小目录。同级文件也可一起拖入或通过“选择文件”载入。多稿时在预览上方选择文件名。每次导出处理该稿全部支持的插图。
2. 点击缩略图查看位置、路径及状态。修正原稿中的缺图、歧义和越界路径后重新打开。按相对路径匹配，统一 Unicode 形式并忽略大小写，不按文件名猜测目录。
3. 选“单个 .md”可把图片嵌入副本。部分阅读器会隐藏内嵌图片，此时选“目录 ZIP”并完整解压。也可以单独打开嵌图稿再拆包。文稿和 images 目录需一起移动。

拆包保留图片原始字节，改用 `images/figure-001.jpeg` 等相对路径，重复内容共用文件。支持范围内重新嵌入可得到相同的便携稿。原目录名不会恢复，请保留原件。网络图仍需联网，工具不会下载。只有网络图或没有图片时不提供导出。

支持 UTF-8 的 .md、.markdown、.mdown 和 PNG、JPEG、GIF、WebP。支持常见单行行内及引用图片、中文、空格和网址编码。空格路径建议用 `![湖](<插图/镜湖 01.jpg>)`。跳过普通围栏和行内代码。预览简化排版并缩略过长行。HTML 图片、维基语法、多行目标、复杂嵌套、查询参数和片段后缀不在支持范围内。普通链接若共用图片引用定义也会随该定义改变。导出保留源稿中的 HTML、链接和图片元数据，分享前请自行核对。

每次最多选择 5000 个文件，单稿至多 12 万行、400 处插图。单图最多 16 MiB、2400 万像素，图片输入共 24 MiB，含嵌入输出的单稿上限为 32 MiB。新载入会替换工作区，可撤销上一次载入或清空。请另存新副本。关闭页面后工作区释放，仅在本机存储可用时记住所选语言。

**LXMarkCarry-Source.zip** 包含源码和[测试说明](docs/testing.md)，下载后可用 **SHA256SUMS.txt** 校验。首次发行无需迁移。更新时保留旧 HTML 以便回退。

[MIT](LICENSE) · [Materials and permissions / 权利说明](RIGHTS.md)
