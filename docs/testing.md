# Verifying 0.1.0

Opening the app requires only a desktop browser. The following commands are for maintainers, from the root of a trusted checkout or extracted source ZIP. Use Node.js 24, Python 3.10+ and a separately available Playwright with Chrome and Edge installed. The application includes no test tools.

```sh
node tests/core.cjs
node tests/ui.cjs
```

Each accepts an optional path to the released HTML as its first argument. The browser test also accepts an existing output directory as its second argument for screenshots and a unique test subfolder. Without it the subfolder goes in the system temporary directory. Copy the printed artifacts path into the last argument below.

```sh
python tests/verify_zip.py "PATH_TO_ARTIFACTS"
```

## Coverage

- Core tests read the shipped script directly. Twenty synthetic UTF-8 drafts use two distinct PNGs per draft, a repeated image, same-name paths, a title and references. The extracted directory is treated as a fresh input. The final portable Markdown must match the first, including every supported image. Additional cases cover code, escapes, Unicode, ambiguous definitions, invalid images, blocked paths and limits.
- Browser tests open the file URL in fresh offline contexts. They exercise loading a directory, switching documents, dropping synthetic files, opening a single portable file, invalid encoding, unsupported content, network links, inert HTML, preserving original bytes, clearing, undoing and downloading. The Python check independently opens both ZIP downloads from both browsers, verifies CRCs and paths, compares the pictures to the input bytes and reconstructs each portable copy.
- Language checks cover a Chinese browser locale with English first launch, switching both ways, preserved selection and format, reopening the page, invalid preference and blocked storage. Keyboard tests include Enter on a thumbnail and Escape in Help. Viewports include 1440×930, 1280×768, 1024×720, 960×650 and 768×480 desktop windows. The root text size is also set to 200%. These checks do not reproduce every browser zoom setting or screen reader.
- Tested on Windows build 22631 with Edge 159 and Chrome 158 via Playwright 1.62.1. macOS has not been tested. Browser file pickers, download locations and OS associations vary. Playwright supplies selected files directly. No actual file-manager double-click or second physical computer is claimed.

## Manual smoke check

Open the HTML alone while disconnected. Observe all four sample pictures, inspect a later picture, switch languages and download the .md. In a fresh workspace, open only that file and choose Folder ZIP. Extract everything into a new directory, open it in the tool, then move one picture out of that test directory. Reopening the folder should report the missing image. Restore it and try again.
