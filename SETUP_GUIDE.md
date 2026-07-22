# AGSi QA Slot Machine — Dev Environment Setup Guide

## What Was Done: File Split Summary

The original single `slot_machine_candidate_test.html` has been refactored into three files:

```
slot_machine_qa/
├── index.html        ← Structure and content only (no inline CSS or JS)
├── css/
│   └── styles.css    ← All styles extracted from the <style> block
└── js/
    └── script.js     ← All JavaScript extracted from the <script> block
```

The `index.html` now links to the external files using:
- `<link rel="stylesheet" href="css/styles.css" />` in the `<head>`
- `<script src="js/script.js"></script>` just before `</body>`

---

## Step-by-Step: VS Code + Live Server Setup

### Step 1 — Install VS Code

1. Go to [https://code.visualstudio.com](https://code.visualstudio.com)
2. Download and install the version for your operating system (Windows, Mac, or Linux)
3. Launch VS Code once installation is complete

---

### Step 2 — Open the Project Folder

1. In VS Code, go to **File → Open Folder**
2. Navigate to and select the `slot_machine_qa` folder you downloaded
3. Click **Open**
4. You should now see the folder structure in the **Explorer** panel on the left:
   ```
   slot_machine_qa/
   ├── index.html
   ├── css/
   │   └── styles.css
   └── js/
       └── script.js
   ```

---

### Step 3 — Install the Live Server Extension

Live Server creates a local web server that automatically refreshes your browser whenever you save a file — no manual reloading needed.

1. Click the **Extensions** icon in the left sidebar (looks like four squares)
   - Or press `Ctrl+Shift+X` (Windows/Linux) / `Cmd+Shift+X` (Mac)
2. In the search box, type: `Live Server`
3. Find **Live Server** by **Ritwick Dey** (it has millions of downloads)
4. Click **Install**
5. Wait for installation to complete — you'll see a small "Go Live" button appear in the bottom status bar

---

### Step 4 — Launch the Local Server

**Option A — From the status bar (easiest):**
1. Make sure `index.html` is open in the editor
2. Click **Go Live** in the bottom-right corner of VS Code
3. Your default browser will open automatically at `http://127.0.0.1:5500`

**Option B — Right-click method:**
1. Right-click on `index.html` in the Explorer panel
2. Select **"Open with Live Server"**

**Option C — Command Palette:**
1. Press `Ctrl+Shift+P` (Windows/Linux) / `Cmd+Shift+P` (Mac)
2. Type: `Live Server: Open with Live Server`
3. Press **Enter**

---

### Step 5 — Verify Everything Works

Once the browser opens, confirm:
- [ ] The name entry overlay appears with the 🎰 animation
- [ ] After entering a name, the slot machine loads
- [ ] The **Game** and **Assignment** tabs both work
- [ ] Spinning the reels animates correctly
- [ ] The Paytable, Rules, and History sections display

---

### Step 6 — Making Changes (Your Dev Workflow)

1. Open any file in VS Code (`index.html`, `css/styles.css`, or `js/script.js`)
2. Make your edit
3. Press `Ctrl+S` (Windows/Linux) / `Cmd+S` (Mac) to save
4. The browser tab **automatically refreshes** — no manual action needed

**Tip:** Use VS Code's split editor to view two files side-by-side:
- Right-click a tab → **Split Right**
- Or drag a tab to the right side of the editor

---

### Step 7 — Stop the Server

When you're done:
- Click **Port: 5500** (or the server indicator) in the bottom status bar
- Or press `Ctrl+Shift+P` → type `Live Server: Stop Live Server`

---

## Recommended Additional VS Code Extensions

| Extension | Publisher | Purpose |
|-----------|-----------|---------|
| **Prettier** | Prettier | Auto-formats HTML, CSS, and JS on save |
| **ESLint** | Microsoft | Flags JavaScript errors as you type |
| **HTML CSS Support** | ecmel | CSS class autocomplete in HTML files |
| **indent-rainbow** | oderwat | Color-codes indentation levels for readability |
| **GitLens** | GitKraken | Enhanced Git history and blame views |

To install any of these: Extensions panel (`Ctrl+Shift+X`) → search by name → Install.

---

## Quick Reference: Useful VS Code Shortcuts

| Action | Windows/Linux | Mac |
|--------|--------------|-----|
| Save file | `Ctrl+S` | `Cmd+S` |
| Open terminal | `Ctrl+\`` | `Ctrl+\`` |
| Command Palette | `Ctrl+Shift+P` | `Cmd+Shift+P` |
| Find in file | `Ctrl+F` | `Cmd+F` |
| Find across all files | `Ctrl+Shift+F` | `Cmd+Shift+F` |
| Toggle sidebar | `Ctrl+B` | `Cmd+B` |
| Format document | `Shift+Alt+F` | `Shift+Option+F` |

---

## Troubleshooting

**Browser shows a blank page or missing styles:**
- Make sure you opened the *folder* in VS Code, not just the HTML file
- Confirm the folder structure matches exactly: `css/styles.css` and `js/script.js`
- Check the browser console (`F12 → Console`) for any 404 errors on file paths

**"Go Live" button not visible:**
- Make sure the Live Server extension installed successfully
- Try reloading VS Code: `Ctrl+Shift+P` → `Developer: Reload Window`

**Port 5500 already in use:**
- Another Live Server instance may be running — stop it first
- Or change the port: VS Code Settings → search `liveServer.settings.port` → change to `5501`

**Changes not reflecting in browser:**
- Confirm the file was saved (`Ctrl+S`)
- Check that Live Server is still running (status bar shows the port number)
- Try a hard refresh in the browser: `Ctrl+Shift+R`
