# LXMarkCarry

**0.1.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


Pack local illustrations into a Markdown copy or split embedded images into a folder ZIP. Works offline in a desktop browser.

[**Download LXMarkCarry.html**](https://github.com/xytlx/LXMarkCarry/releases/latest/download/LXMarkCarry.html) · [All downloads](https://github.com/xytlx/LXMarkCarry/releases/latest) · [Chinese guide](README.zh-CN.md)

![English workspace with the built-in example](docs/preview.png)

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

[License](LICENSE) · [Rights and credits](RIGHTS.md)
