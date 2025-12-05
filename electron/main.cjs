const { app, BrowserWindow, ipcMain, session, desktopCapturer } = require('electron');
const path = require('path');

// Handle creating/removing shortcuts on Windows when installing/uninstalling
try {
  if (require('electron-squirrel-startup')) {
    app.quit();
  }
} catch (e) {
  // electron-squirrel-startup not available in dev
}

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;
let detachableWindow;
let diffWindow;
let formsWindow;
let currentMeetingId = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hidden',
    frame: false,
    show: false,
    backgroundColor: '#F3F3F2',
  });

  // Set Content Security Policy header for all sessions
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; " +
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com; " +
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.tailwindcss.com https://cdnjs.cloudflare.com; " +
          "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com data:; " +
          "img-src 'self' data: blob:; " +
          "connect-src 'self' ws: wss: http://localhost:* https://localhost:*; " +
          "media-src 'self' blob:;"
        ]
      }
    });
  });

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Always start with login page (React version)
  if (isDev) {
    mainWindow.loadURL('http://localhost:3002/login.html');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/login.html'));
  }

  if (isDev) {
    // Open DevTools in development
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}

ipcMain.on('open-detachable-window', (event, meetingId) => {
  if (detachableWindow) {
    detachableWindow.focus();
    return;
  }

  // Store meeting ID for the detachable window
  if (meetingId) {
    currentMeetingId = meetingId;
  }

  detachableWindow = new BrowserWindow({
    width: 520,
    height: 67,
    frame: false,
    transparent: true,
    resizable: false,
    useContentSize: true,
    minWidth: 520,
    maxWidth: 520,
    minHeight: 67,
    maxHeight: 1200,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  // Load with meeting ID as query param if available
  const windowPath = path.join(__dirname, '../additional ui elements/detacheble-window.html');
  const windowUrl = currentMeetingId
    ? `file://${windowPath}?meetingId=${currentMeetingId}`
    : `file://${windowPath}`;
  detachableWindow.loadURL(windowUrl);
  detachableWindow.setOpacity(1.0);

  detachableWindow.on('closed', () => {
    detachableWindow = null;
  });
});

ipcMain.on('close-detachable-window', () => {
  if (detachableWindow) {
    detachableWindow.close();
  }
});

ipcMain.on('resize-detachable-window', (event, { width, height }) => {
  if (detachableWindow) {
    // Always use fixed width of 520 to prevent horizontal compression
    detachableWindow.setContentSize(520, height, true);
  }
});

// Open diff window from detachable window
ipcMain.on('open-diff-window', () => {
  if (diffWindow) {
    diffWindow.focus();
    return;
  }

  diffWindow = new BrowserWindow({
    width: 1050,
    height: 650,
    frame: false,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    transparent: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  diffWindow.loadFile(path.join(__dirname, '../additional ui elements/diff.html'));

  diffWindow.on('closed', () => {
    diffWindow = null;
  });
});

ipcMain.on('close-diff-window', () => {
  if (diffWindow) {
    diffWindow.close();
  }
});

ipcMain.on('minimize-diff-window', () => {
  if (diffWindow) {
    diffWindow.minimize();
  }
});

ipcMain.on('maximize-diff-window', () => {
  if (diffWindow) {
    if (diffWindow.isMaximized()) {
      diffWindow.unmaximize();
    } else {
      diffWindow.maximize();
    }
  }
});

ipcMain.on('diff-results', (event, results) => {
  // Handle the results from the diff window
  console.log('Diff results received:', results);
  // You can forward these results to the main window or process them here
});

// End session: close detachable window and open diff window
ipcMain.on('end-session-and-show-diff', () => {
  // Close detachable window
  if (detachableWindow) {
    detachableWindow.close();
    detachableWindow = null;
  }

  // Open diff window
  if (diffWindow) {
    diffWindow.focus();
    return;
  }

  diffWindow = new BrowserWindow({
    width: 1050,
    height: 650,
    frame: false,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    transparent: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  diffWindow.loadFile(path.join(__dirname, '../additional ui elements/diff.html'));

  diffWindow.on('closed', () => {
    diffWindow = null;
  });
});

// Show main window (called from diff window after accept/reject)
ipcMain.on('show-main-window', () => {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  }
});

// Open forms page in the main window
ipcMain.on('open-forms-page', () => {
  if (mainWindow) {
    mainWindow.loadFile(path.join(__dirname, '../additional ui elements/forms.html'));
  }
});

// Return to main dashboard from forms
ipcMain.on('return-to-dashboard', () => {
  if (mainWindow) {
    if (isDev) {
      mainWindow.loadURL('http://localhost:3002');
    } else {
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
  }
});

// Login successful - go to main dashboard
ipcMain.on('login-success', () => {
  if (mainWindow) {
    if (isDev) {
      mainWindow.loadURL('http://localhost:3002');
    } else {
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
  }
});

// Signup successful - go to preference page
ipcMain.on('signup-success', () => {
  if (mainWindow) {
    mainWindow.loadFile(path.join(__dirname, '../additional ui elements/prefrence.html'));
  }
});

// Preference completed - go to main dashboard
ipcMain.on('preference-complete', () => {
  if (mainWindow) {
    if (isDev) {
      mainWindow.loadURL('http://localhost:3002');
    } else {
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
  }
});

// Main window controls
ipcMain.on('minimize-main-window', () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

ipcMain.on('maximize-main-window', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('close-main-window', () => {
  if (mainWindow) {
    mainWindow.close();
  }
});

// Get desktop sources for system audio capture
ipcMain.handle('get-desktop-sources', async () => {
  try {
    const sources = await desktopCapturer.getSources({
      types: ['window', 'screen'],
      thumbnailSize: { width: 0, height: 0 }, // We don't need thumbnails
    });
    return sources.map(source => ({
      id: source.id,
      name: source.name,
      display_id: source.display_id,
    }));
  } catch (error) {
    console.error('Failed to get desktop sources:', error);
    return [];
  }
});

// Get API credentials for audio recording
ipcMain.handle('get-api-credentials', () => {
  return {
    apiKey: process.env.INTERNAL_API_KEY || '',
    jwtToken: process.env.JWT_TOKEN || '',
  };
});

// Get current meeting ID (for detachable window)
ipcMain.handle('get-current-meeting-id', () => {
  return currentMeetingId;
});

// Set current meeting ID (when recording starts from main window)
ipcMain.on('set-meeting-id', (event, meetingId) => {
  currentMeetingId = meetingId;
  console.log('Meeting ID set:', meetingId);
});

// Start recording - creates meeting and opens detachable window
ipcMain.handle('start-recording', async (event, vcId) => {
  try {
    // Create meeting via API
    const fetch = require('node-fetch');
    const response = await fetch('http://localhost:8000/api/meetings/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': process.env.INTERNAL_API_KEY || '',
        'Authorization': `Bearer ${process.env.JWT_TOKEN || ''}`,
      },
      body: JSON.stringify({ vc_id: vcId || 'default-vc' }),
    });

    if (response.ok) {
      const data = await response.json();
      currentMeetingId = data.meeting_id;
      console.log('Meeting created:', currentMeetingId);

      // Open detachable window with meeting ID
      if (!detachableWindow) {
        createDetachableWindow(currentMeetingId);
      }

      return { success: true, meetingId: currentMeetingId };
    } else {
      const errorText = await response.text();
      console.error('Failed to create meeting:', errorText);
      return { success: false, error: errorText };
    }
  } catch (error) {
    console.error('Failed to start recording:', error);
    return { success: false, error: error.message };
  }
});

// Create detachable window with meeting ID
function createDetachableWindow(meetingId) {
  detachableWindow = new BrowserWindow({
    width: 520,
    height: 67,
    frame: false,
    transparent: true,
    resizable: false,
    useContentSize: true,
    minWidth: 520,
    maxWidth: 520,
    minHeight: 67,
    maxHeight: 1200,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Load with meeting ID as query param
  const windowPath = path.join(__dirname, '../additional ui elements/detacheble-window.html');
  const windowUrl = meetingId
    ? `file://${windowPath}?meetingId=${meetingId}`
    : `file://${windowPath}`;
  detachableWindow.loadURL(windowUrl);
  detachableWindow.setOpacity(1.0);

  detachableWindow.on('closed', () => {
    detachableWindow = null;
  });

  return detachableWindow;
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // On macOS, re-create a window when dock icon is clicked and no windows open
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle graceful exit from terminal signals
process.on('SIGINT', () => {
  app.quit();
});

process.on('SIGTERM', () => {
  app.quit();
});
