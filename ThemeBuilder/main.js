const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let win;

function createWindow() {
    win = new BrowserWindow({
        width: 1400,
        height: 850,
        minWidth: 1100,
        minHeight: 700,
        title: 'StatDeck Theme Builder',
        icon: path.join(__dirname, 'icon.ico'),
        backgroundColor: '#08080e',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    win.loadFile('index.html');
    win.setMenuBarVisibility(false);
}

// ── IPC: Pick image file ──
ipcMain.handle('pick-image', async () => {
    const result = await dialog.showOpenDialog(win, {
        title: 'Select Image',
        filters: [
            { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'] }
        ],
        properties: ['openFile']
    });

    if (result.canceled || !result.filePaths.length) return null;

    const filePath = result.filePaths[0];
    
    // Read file as base64 for preview
    const ext = path.extname(filePath).toLowerCase().replace('.', '');
    const mimeMap = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml' };
    const mime = mimeMap[ext] || 'image/png';
    const data = fs.readFileSync(filePath);
    const base64 = `data:${mime};base64,${data.toString('base64')}`;

    return {
        path: filePath,
        base64: base64,
        filename: path.basename(filePath),
        dir: path.dirname(filePath)
    };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
