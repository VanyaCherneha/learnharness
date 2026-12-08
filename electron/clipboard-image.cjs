/*
 * Clipboard image paste: a clipboard bitmap has no OS path, so save it as a
 * PNG under `dir` and return that path (null when the clipboard holds no image).
 * Electron 44 removed clipboard.readImage(); the async read()/getType() API is
 * the only way to get the bytes.
 * shortcut: pasted files are never cleaned up, add pruning if the folder grows.
 */
const { randomBytes } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

async function saveClipboardImage(clipboard, dir) {
	const item = (await clipboard.read()).find((entry) => entry.types.includes("image/png"));
	if (!item) return null;
	const bytes = Buffer.from(await (await item.getType("image/png")).arrayBuffer());
	if (bytes.length === 0) return null;
	fs.mkdirSync(dir, { recursive: true });
	const file = path.join(dir, `paste-${new Date().toISOString().replace(/[:.]/g, "-")}-${randomBytes(3).toString("hex")}.png`);
	fs.writeFileSync(file, bytes);
	return file;
}

module.exports = { saveClipboardImage };
