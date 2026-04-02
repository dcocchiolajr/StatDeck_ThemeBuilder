class TrackpadTile extends BaseTile {
    constructor(config) {
        super(config);
        this.startX = 0;
        this.startY = 0;
        this.startTime = 0;
        this.isMouseDown = false;
        
        this.lastTapTime = 0;
        this.tapTimeout = null;

        // Tuning — threshold scales with tile size
        this.SWIPE_RATIO = 0.22;       // 22% of shorter tile dimension
        this.SWIPE_MIN = 35;            // Floor — never below 35px
        this.SWIPE_MAX = 100;           // Ceiling — never above 100px
        this.DOUBLE_TAP_DELAY = 300;
        this.swipeThreshold = 60;       // Recalculated on first touch
    }

    createElement() {
        super.createElement();
        this.element.classList.add('trackpad-tile');
        this.element.setAttribute('data-no-drag', 'true');

        const bgImage = this.config?.config?.backgroundImage || '';
        const hasImage = bgImage.length > 0;

        this.element.innerHTML = `
            <style>
                .trackpad-container {
                    width: 100%; height: 100%;
                    background: radial-gradient(circle at center, rgba(0, 255, 136, 0.05) 0%, #050505 100%);
                    border-radius: 12px; border: 1px dashed rgba(0, 255, 136, 0.2);
                    display: flex; align-items: center; justify-content: center;
                    overflow: hidden; position: relative;
                    background-size: cover;
                    background-position: center;
                    background-repeat: no-repeat;
                }
                .trackpad-container.has-bg {
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }
                .trackpad-container::after {
                    content: 'GESTURE\\A PAD'; white-space: pre;
                    text-align: center; color: rgba(0, 255, 136, 0.15);
                    font-family: monospace; font-size: 1.2em; font-weight: bold;
                    pointer-events: none;
                }
                .trackpad-container.has-bg::after {
                    content: none;
                }
                .swipe-flash {
                    position: absolute; inset: 0; background: rgba(255, 255, 255, 0.15);
                    opacity: 0; transition: opacity 0.3s ease-out; pointer-events: none;
                    border-radius: 12px; z-index: 2;
                }
                .trackpad-container.flashing .swipe-flash {
                    opacity: 1; transition: none;
                }
                .trackpad-tile * { pointer-events: auto !important; }
            </style>
            <div class="trackpad-container sub-interact ${hasImage ? 'has-bg' : ''}">
                <div class="swipe-flash"></div>
            </div>
        `;

        // Apply background image if set
        if (hasImage) {
            const container = this.element.querySelector('.trackpad-container');
            container.style.backgroundImage = `url(${bgImage})`;
            const opacity = this.config?.config?.backgroundOpacity || 100;
            if (opacity < 100) {
                const overlay = document.createElement('div');
                overlay.style.cssText = `position:absolute; inset:0; background:#000; opacity:${(100 - opacity) / 100}; pointer-events:none; border-radius:12px; z-index:1;`;
                container.insertBefore(overlay, container.firstChild);
            }
        }

        this.bindEvents();
    }

    /**
     * Calculate swipe threshold based on actual tile pixel size.
     * 22% of the shorter dimension, clamped between 35-100px.
     */
    _calculateThreshold() {
        const w = this.element.offsetWidth || 150;
        const h = this.element.offsetHeight || 150;
        const shorter = Math.min(w, h);
        this.swipeThreshold = Math.max(this.SWIPE_MIN, Math.min(this.SWIPE_MAX, Math.round(shorter * this.SWIPE_RATIO)));
    }

    bindEvents() {
        const container = this.element.querySelector('.trackpad-container');

        container.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            this.isMouseDown = true;
            this.startX = e.clientX;
            this.startY = e.clientY;
            this.startTime = Date.now();
            this._calculateThreshold();
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.isMouseDown) return;
            e.preventDefault();
        });

        window.addEventListener('mouseup', (e) => {
            if (!this.isMouseDown) return;
            this.isMouseDown = false;
            this.processGesture(this.startX, this.startY, e.clientX, e.clientY);
        });
    }

    processGesture(x1, y1, x2, y2) {
        const deltaX = x2 - x1;
        const deltaY = y2 - y1;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // 1. TAP — distance below scaled threshold
        if (distance < this.swipeThreshold) {
            const now = Date.now();
            if (now - this.lastTapTime < this.DOUBLE_TAP_DELAY) {
                clearTimeout(this.tapTimeout);
                this.triggerAction('double_tap');
                this.lastTapTime = 0;
            } else {
                this.lastTapTime = now;
                this.tapTimeout = setTimeout(() => {
                    this.triggerAction('tap');
                }, this.DOUBLE_TAP_DELAY);
            }
            return;
        }

        // 2. SWIPE — 8-way directional
        let angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
        if (angle < 0) angle += 360;

        let direction = '';
        if (angle >= 337.5 || angle < 22.5) direction = 'swipe_right';
        else if (angle >= 22.5 && angle < 67.5) direction = 'swipe_down_right';
        else if (angle >= 67.5 && angle < 112.5) direction = 'swipe_down';
        else if (angle >= 112.5 && angle < 157.5) direction = 'swipe_down_left';
        else if (angle >= 157.5 && angle < 202.5) direction = 'swipe_left';
        else if (angle >= 202.5 && angle < 247.5) direction = 'swipe_up_left';
        else if (angle >= 247.5 && angle < 292.5) direction = 'swipe_up';
        else if (angle >= 292.5 && angle < 337.5) direction = 'swipe_up_right';

        this.triggerAction(direction);
    }

    triggerAction(actionName) {
        console.log(`[GesturePad] Firing: ${actionName}`);
        
        const container = this.element.querySelector('.trackpad-container');
        container.classList.add('flashing');
        setTimeout(() => container.classList.remove('flashing'), 50);

        if (window.usbClient) {
            window.usbClient.sendAction(this.id, actionName);
        }
    }
}
