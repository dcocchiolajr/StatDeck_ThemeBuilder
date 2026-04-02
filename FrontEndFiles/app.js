/**
 * Main Application Controller - StatDeck Display
 * VERSION: v5.2 — Gradient Async Fix + Folder Pop-ups
 * * PAGES ARCHITECTURE:
 * Layout format: { pages: [{ id, name, grid, tiles }, ...], theme, themeData }
 * Page nav tiles handled LOCALLY — no USB round-trip
 *
 * THEME ARCHITECTURE:
 * Themes are now fully decoupled. The app reads the theme ID and 
 * dynamically loads the specific stylesheet from the /themes/ folder.
 */

class StatDeckApp {
    constructor() {
        this.config = null;
        this.usbClient = new USBClient();
        this.tileManager = null;
        this.layoutEngine = null;
        this.touchHandler = new TouchHandler();

        // === PAGES STATE ===
        this.pages = [];
        this.currentPageIndex = 0;
        this.returnPageIndex = null; // Breadcrumb for folders
        this.themeData = null;
        this.themeId = null;

        this.init();
    }

    init() {
        console.log('StatDeck initializing...');
        this.watchdogTimer = null;
        this.injectFolderCSS(); // Load pop-up animations

        this.usbClient.on('connected', () => {
            console.log('Connected to local USB gadget proxy');
        });

        this.usbClient.on('disconnected', () => {
            console.log('Disconnected from local proxy');
            this.showDisconnectedOverlay();
            clearTimeout(this.watchdogTimer);
        });

        this.usbClient.on('config', (layout) => {
            console.log('Received configuration');
            this.loadConfig(layout);
        });

        this.usbClient.on('stats', (data) => {
            // 1. Ignore empty garbage data
            if (!data || Object.keys(data).length === 0) return;

            // 2. Real data arrived! Drop the screen and update tiles
            this.hideDisconnectedOverlay();
            this.updateStats(data);

            // 3. The Watchdog: Reset the 3-second timer every time a packet hits
            clearTimeout(this.watchdogTimer);
            this.watchdogTimer = setTimeout(() => {
                console.log('Watchdog triggered: No stats received for 3 seconds.');
                this.showDisconnectedOverlay();
            }, 3000);
        });

        this.touchHandler.on('tap', (tileId) => {
            this.handleTileAction(tileId, 'tap');
        });

        this.touchHandler.on('long_press', (tileId) => {
            this.handleTileAction(tileId, 'long_press');
        });

        // VoCore direct-drive: touch events arrive via WebSocket instead of DOM
        this.usbClient.on('touch', (tileId, actionType) => {
            console.log(`VoCore touch: ${tileId}.${actionType}`);
            if (actionType === 'tap') {
                this.triggerTapAnimation(tileId);
            } else if (actionType === 'long_press') {
                this.triggerLongPressAnimation(tileId);
            }
            this.handleTileAction(tileId, actionType);
        });

        this.usbClient.connect();

        // Edge swipe page navigation (from edge-swipe-nav.js)
        document.addEventListener('edge-swipe-navigate', (e) => {
            if (e.detail.direction === 'next') this.nextPage();
            else if (e.detail.direction === 'prev') this.prevPage();
        });
    }

    // =========================================================================
    // CSS ANIMATION INJECTION
    // =========================================================================
    injectFolderCSS() {
        if (document.getElementById('folder-animations')) return;
        const style = document.createElement('style');
        style.id = 'folder-animations';
        style.innerHTML = `
            @keyframes folder-out-main { 0% { opacity: 1; transform: scale(1); filter: blur(0px); } 100% { opacity: 0; transform: scale(0.92); filter: blur(4px); } }
            @keyframes folder-in-overlay { 0% { opacity: 0; transform: scale(1.1); } 100% { opacity: 1; transform: scale(1); } }
            @keyframes folder-out-overlay { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.1); } }
            @keyframes folder-in-main { 0% { opacity: 0; transform: scale(0.92); filter: blur(4px); } 100% { opacity: 1; transform: scale(1); filter: blur(0px); } }

            .folder-exit-main { animation: folder-out-main 0.25s forwards cubic-bezier(0.4, 0, 0.2, 1); }
            .folder-enter-overlay { animation: folder-in-overlay 0.35s forwards cubic-bezier(0.175, 0.885, 0.32, 1.275); }
            .folder-exit-overlay { animation: folder-out-overlay 0.2s forwards cubic-bezier(0.4, 0, 0.2, 1); }
            .folder-enter-main { animation: folder-in-main 0.35s forwards cubic-bezier(0.4, 0, 0.2, 1); }
        `;
        document.head.appendChild(style);
    }

    // =========================================================================
    // CONFIGURATION LOADING
    // =========================================================================

    async loadConfig(layout) {
        if (!this.config) {
            await this.executeConfigSwap(layout);
            return;
        }

        if (layout.themeData && layout.themeData.colors) {
            const transRule = `background ${this.TRANSITION_EXIT_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`;
            document.body.style.transition = transRule;

            const appDiv = document.getElementById('app');
            if (appDiv) appDiv.style.transition = transRule;

            void document.body.offsetHeight;

            document.body.style.setProperty('background', layout.themeData.colors.background, 'important');
            if (appDiv) appDiv.style.setProperty('background', layout.themeData.colors.background, 'important');
        }

        let grid = document.getElementById('tile-grid');
        const exitClass = 'page-exit-next';
        if (grid) grid.classList.add(exitClass);

        await new Promise(resolve => setTimeout(resolve, this.TRANSITION_EXIT_MS));

        if (grid) grid.classList.remove(exitClass);

        // Clear inline properties so modular CSS gradient wins
        document.body.style.removeProperty('background');
        document.body.style.transition = '';
        const appDiv = document.getElementById('app');
        if (appDiv) {
            appDiv.style.removeProperty('background');
            appDiv.style.transition = '';
        }

        await this.executeConfigSwap(layout);

        grid = document.getElementById('tile-grid');
        if (grid) {
            void grid.offsetHeight;
            const enterClass = 'page-enter-next';
            requestAnimationFrame(() => {
                grid.classList.add(enterClass);
                setTimeout(() => {
                    grid.classList.remove(enterClass);
                }, this.TRANSITION_ENTER_MS);
            });
        }
    }

    async executeConfigSwap(layout) {
        this.config = layout;
        this.pages = this.parsePagesFromLayout(layout);
        this.currentPageIndex = 0;
        this.returnPageIndex = null; // Clear breadcrumb on swap

        this.themeData = layout.themeData || null;
        this.themeId = layout.theme || (this.themeData && this.themeData.id) || 'dark';

        document.body.setAttribute('data-theme', this.themeId);

        if (this.themeData && this.themeData.colors) {
            this.applyThemeData(this.themeData);
        }

        await this.loadModularThemeCSS(this.themeId, layout.themeCSS);

        this.renderCurrentPage();
        
        // Load bottom stats tray config
        if (window.bottomTray && layout.trays && layout.trays.bottom) {
            window.bottomTray.loadConfig(layout.trays.bottom);
            if (this.themeData) window.bottomTray.applyTheme(this.themeData);
        }

        // Load top command tray config
        if (window.topTray && layout.trays && layout.trays.top) {
            window.topTray.loadConfig(layout.trays.top);
        }

        console.log(`Profile Switched: ${this.themeId}`);
    }

    parsePagesFromLayout(layout) {
        if (layout.pages && Array.isArray(layout.pages) && layout.pages.length > 0) {
            return layout.pages.map((page, i) => ({
                id: page.id || `page_${i + 1}`,
                name: page.name || `Page ${i + 1}`,
                isFolder: !!page.isFolder, // Tag folders
                grid: page.grid || layout.grid || { cols: 4, rows: 3, gap: 10 },
                tiles: page.tiles || []
            }));
        }
        return [{
            id: 'page_1',
            name: 'Page 1',
            isFolder: false,
            grid: layout.grid || { cols: 4, rows: 3, gap: 10 },
            tiles: layout.tiles || []
        }];
    }

    // =========================================================================
    // PAGE RENDERING & NAVIGATION
    // =========================================================================

    renderCurrentPage() {
        const page = this.pages[this.currentPageIndex];
        if (!page) return;

        if (this.themeData && this.themeData.colors) {
            this.injectThemeColorsIntoTiles(page.tiles, this.themeData);
        }

        this.layoutEngine = new LayoutEngine(page.grid);
        this.layoutEngine.apply();

        this.tileManager = new TileManager(page.tiles);
        this.tileManager.createTiles();

        this.touchHandler.registerTiles(this.tileManager.tiles);

        document.dispatchEvent(new CustomEvent('pageChanged', {
            detail: {
                pageIndex: this.currentPageIndex,
                pageCount: this.pages.length,
                pageName: page.name
            }
        }));

        // Notify the VoCore pump which page we're on (for touch hit-testing)
        if (this.usbClient && this.usbClient.ws && this.usbClient.ws.readyState === WebSocket.OPEN) {
            this.usbClient.ws.send(JSON.stringify({
                type: 'page_change',
                pageIndex: this.currentPageIndex
            }));
        }

        this.updatePageIndicator();
    }

    get TRANSITION_EXIT_MS() { return 400; }
    get TRANSITION_ENTER_MS() { return 650; }

    // Swipes strictly ignore folders
    nextPage() {
        if (this.pages.length <= 1 || this._transitioning) return;
        let newIndex = this.currentPageIndex;
        let attempts = 0;
        do {
            newIndex = (newIndex + 1) % this.pages.length;
            attempts++;
        } while (this.pages[newIndex].isFolder && attempts < this.pages.length);

        if (attempts < this.pages.length) this.transitionToPage(newIndex, 'next');
    }

    prevPage() {
        if (this.pages.length <= 1 || this._transitioning) return;
        let newIndex = this.currentPageIndex;
        let attempts = 0;
        do {
            newIndex = (newIndex - 1 + this.pages.length) % this.pages.length;
            attempts++;
        } while (this.pages[newIndex].isFolder && attempts < this.pages.length);

        if (attempts < this.pages.length) this.transitionToPage(newIndex, 'prev');
    }

    transitionToPage(newIndex, direction) {
        this._transitioning = true;
        const grid = document.getElementById('tile-grid');
        if (!grid) { this._transitioning = false; return; }

        const exitClass = 'page-exit-' + direction;
        grid.classList.add(exitClass);

        setTimeout(() => {
            grid.classList.remove(exitClass);
            this.currentPageIndex = newIndex;
            this.renderCurrentPage();

            void grid.offsetHeight;

            const enterClass = 'page-enter-' + direction;
            requestAnimationFrame(() => {
                grid.classList.add(enterClass);
                setTimeout(() => {
                    grid.classList.remove(enterClass);
                    this._transitioning = false;
                }, this.TRANSITION_ENTER_MS);
            });
        }, this.TRANSITION_EXIT_MS);
    }

    // =========================================================================
    // FOLDER POP-UP LOGIC
    // =========================================================================
    openFolder(targetPageId) {
        if (this._transitioning) return;
        const targetIndex = this.pages.findIndex(p => p.id === targetPageId);
        if (targetIndex === -1) return;

        this._transitioning = true;
        this.returnPageIndex = this.currentPageIndex; // Save breadcrumb

        const grid = document.getElementById('tile-grid');
        if (grid) grid.classList.add('folder-exit-main');

        setTimeout(() => {
            if (grid) grid.classList.remove('folder-exit-main');
            this.currentPageIndex = targetIndex;
            this.renderCurrentPage();

            const newGrid = document.getElementById('tile-grid');
            if (newGrid) {
                void newGrid.offsetHeight;
                newGrid.classList.add('folder-enter-overlay');
                setTimeout(() => {
                    newGrid.classList.remove('folder-enter-overlay');
                    this._transitioning = false;
                }, 350);
            } else { this._transitioning = false; }
        }, 250);
    }

    closeFolder() {
        if (this._transitioning || this.returnPageIndex === null) return;

        this._transitioning = true;
        const grid = document.getElementById('tile-grid');
        if (grid) grid.classList.add('folder-exit-overlay');

        setTimeout(() => {
            if (grid) grid.classList.remove('folder-exit-overlay');
            this.currentPageIndex = this.returnPageIndex;
            this.returnPageIndex = null; // Clear breadcrumb
            this.renderCurrentPage();

            const newGrid = document.getElementById('tile-grid');
            if (newGrid) {
                void newGrid.offsetHeight;
                newGrid.classList.add('folder-enter-main');
                setTimeout(() => {
                    newGrid.classList.remove('folder-enter-main');
                    this._transitioning = false;
                }, 350);
            } else { this._transitioning = false; }
        }, 200);
    }

    // =========================================================================
    // MODULAR THEME SYSTEM (v5.1 — Async CSS Loading)
    // =========================================================================

    loadModularThemeCSS(themeId, themeCSS) {
        // Remove any previous dynamic theme style
        const oldStyleTag = document.getElementById('dynamic-theme-style');
        if (oldStyleTag) oldStyleTag.remove();

        // PRIMARY: If theme CSS string was provided by the bridge, inject directly
        if (themeCSS) {
            const styleTag = document.createElement('style');
            styleTag.id = 'dynamic-theme-style';
            styleTag.textContent = themeCSS;
            document.head.appendChild(styleTag);
            return Promise.resolve(); // Instant — no file load needed
        }

        // FALLBACK: Load from file (for Pi/standalone use)
        let linkTag = document.getElementById('modular-theme-css');
        const isNewTag = !linkTag;
        if (isNewTag) {
            linkTag = document.createElement('link');
            linkTag.id = 'modular-theme-css';
            linkTag.rel = 'stylesheet';
        }

        const newHref = `themes/${themeId}.css`;

        if (linkTag.getAttribute('href') === newHref && !isNewTag) {
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            linkTag.onload = () => resolve();
            linkTag.onerror = () => {
                console.error(`Failed to load theme CSS: ${newHref}`);
                resolve();
            };
            // Safety timeout — file:// onerror doesn't fire in Electron
            setTimeout(() => resolve(), 500);
            linkTag.href = newHref;
            if (isNewTag) {
                document.head.appendChild(linkTag);
            }
        });
    }

    applyThemeData(themeData) {
        const root = document.documentElement;
        const c = themeData.colors;

        root.style.setProperty('--theme-primary', c.primary);
        root.style.setProperty('--theme-secondary', c.secondary);
        root.style.setProperty('--theme-accent', c.accent);
        root.style.setProperty('--theme-background', c.background);
        root.style.setProperty('--theme-surface', c.surface);
        root.style.setProperty('--theme-text', c.text);
        root.style.setProperty('--theme-text-secondary', c.textSecondary);
        root.style.setProperty('--theme-border', c.border);

        if (themeData.fonts) {
            root.style.setProperty('--theme-font-main', themeData.fonts.main);
            root.style.setProperty('--font-main', themeData.fonts.main);
            root.style.setProperty('--font-mono', themeData.fonts.mono);
            document.body.style.fontFamily = themeData.fonts.main;
        }
    }

    injectThemeColorsIntoTiles(tiles, themeData) {
        const c = themeData.colors;
        const valueColor = c.valueColor || c.primary;

        tiles.forEach(tile => {
            if (!tile.style) tile.style = {};
            
            if (!tile.style.color || tile.style.color === '') {
                tile.style.color = valueColor;
            }
            if (!tile.style.background || tile.style.background === '') {
                tile.style.background = c.surface;
            }
            
            // THE FIX: We intentionally REMOVED the code that forcefully injected
            // c.textSecondary into the labelColor here. 
            // By leaving it blank, we allow the individual tile JS files to 
            // intelligently switch to the bright Cyan color for custom labels!
        });
    }

    updatePageIndicator() {
        let indicator = document.getElementById('page-indicator');
        if (this.pages.length <= 1) {
            if (indicator) indicator.remove();
            return;
        }
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'page-indicator';
            indicator.className = 'page-indicator';
            document.getElementById('app').appendChild(indicator);
        }
        indicator.innerHTML = '';

        // Hide indicator dots for folder pages
        for (let i = 0; i < this.pages.length; i++) {
            if (this.pages[i].isFolder) continue;
            const dot = document.createElement('div');
            dot.className = 'page-dot' + (i === this.currentPageIndex ? ' active' : '');
            indicator.appendChild(dot);
        }
    }

    // =========================================================================
    // I/O & HELPERS
    // =========================================================================

    handleTileAction(tileId, actionType) {
        const tile = this.tileManager ? this.tileManager.getTile(tileId) : null;

        // BULLETPROOFING: Look up the raw JSON data directly from memory 
        // to bypass the rendering engine burying the actions object!
        let rawTile = null;
        for (const page of this.pages) {
            rawTile = page.tiles.find(t => t.id === tileId);
            if (rawTile) break;
        }

        if (actionType === 'tap') {
            // Standard Page Navigation
            if (tile && tile.type === 'page_prev') { this.prevPage(); return; }
            if (tile && tile.type === 'page_next') { this.nextPage(); return; }

            // THE NEW TRAP: Check the raw JSON for our UI triggers
            if (rawTile && rawTile.actions && rawTile.actions.tap) {
                if (rawTile.actions.tap.type === 'ui_folder_open') {
                    this.openFolder(rawTile.actions.tap.target);
                    return; // Trapped! The PC will never know you tapped it.
                }
                if (rawTile.actions.tap.type === 'ui_folder_close') {
                    this.closeFolder();
                    return; // Trapped!
                }
            }
        }

        // If it wasn't a UI pop-up, send the tap over USB to Windows
        this.usbClient.sendAction(tileId, actionType);
    }

    /**
     * Trigger tap animation programmatically on a tile element.
     * In VoCore mode, there are no real DOM touch events — the touch comes
     * from USB. This method fires the same CSS class-toggling that the
     * Pi's touch-handler.js uses, so all theme-specific @keyframes
     * animations in touch-animations.css work correctly.
     * 
     * Classes used (must match touch-animations.css):
     *   tap-flash   — triggers the theme-specific @keyframes animation
     *   tap-active  — z-index boost so glow isn't clipped by adjacent tiles
     *   glow-theme  — enables glow effect for themes that support it
     */
    triggerTapAnimation(tileId) {
        const tileObj = this.tileManager ? this.tileManager.getTile(tileId) : null;
        if (!tileObj || !tileObj.element) return;

        const el = tileObj.element;

        // Check if current theme has glow enabled
        const hasGlow = this.themeData && this.themeData.effects && this.themeData.effects.glow;

        // Add animation classes (same as touch-handler.js v20)
        el.classList.add('tap-flash', 'tap-active');
        if (hasGlow) {
            el.classList.add('glow-theme');
        }

        // Remove after animation completes (300ms matches touch-animations.css)
        setTimeout(() => {
            el.classList.remove('tap-flash', 'tap-active', 'glow-theme');
        }, 300);
    }

    /**
     * Trigger long-press animation on a tile element.
     * Uses the long-pressing and long-press-ready CSS classes from
     * touch-animations.css for theme-specific long press effects
     * (pulse, glitch, flicker, etc.)
     */
    triggerLongPressAnimation(tileId) {
        const tileObj = this.tileManager ? this.tileManager.getTile(tileId) : null;
        if (!tileObj || !tileObj.element) return;

        const el = tileObj.element;

        el.classList.add('long-press-ready', 'tap-active');

        setTimeout(() => {
            el.classList.remove('long-press-ready', 'tap-active');
        }, 500);
    }

    updateStats(data) {
        if (this.tileManager) this.tileManager.updateAllTiles(data);
        if (window.bottomTray) window.bottomTray.updateStats(data);
        if (window.notificationSystem) window.notificationSystem.updateFromStats(data.notifications);
        if (window.smartClipboard) window.smartClipboard.updateFromStats(data.clipboard);
        if (window.outlookOverlay) window.outlookOverlay.updateFromStats(data.outlook);
    }

    showDisconnectedOverlay() { document.getElementById('disconnected-overlay').classList.remove('hidden'); }
    hideDisconnectedOverlay() { document.getElementById('disconnected-overlay').classList.add('hidden'); }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { window.app = new StatDeckApp(); });
} else {
    window.app = new StatDeckApp();
}