class CameraPadTile extends BaseTile {
    constructor(config) {
        super(config);
    }

    createElement() {
        super.createElement();
        this.element.classList.add('camera-pad-tile');
        this.element.setAttribute('data-no-drag', 'true');

        // Read directly from the properties panel config!
        // Fallback to empty buttons if the user hasn't configured it yet.
        const btns = this.tileConfig.buttons || Array.from({length: 9}, () => ({ label: '-', hotkey: '' }));

        let html = `
            <style>
                .cam-tile-container {
                    width: 100%; height: 100%; background: #111; border-radius: 12px;
                    padding: 10px; box-sizing: border-box; pointer-events: auto;
                }
                .cam-grid {
                    display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr);
                    gap: 6px; height: 100%; width: 100%;
                }
                .cam-btn {
                    background: #2a2a2a; color: #ccc; border: 1px solid #333; border-radius: 8px;
                    font-family: sans-serif; font-weight: 800; font-size: 16px; letter-spacing: 1px;
                    cursor: pointer; display: flex; justify-content: center; align-items: center;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.5); user-select: none;
                }
                .cam-btn:nth-child(5) {
                    background: #3a3a3a; color: #fff; border: 1px solid #555;
                }
                .cam-btn.sub-interact {
                    transition: transform 0.05s ease, background 0.05s ease, color 0.05s ease !important;
                    pointer-events: auto !important;
                }
                .cam-btn.sub-interact:active {
                    transform: scale(0.90) !important;
                    background: #1DB954 !important; 
                    color: #000 !important;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.8);
                }
            </style>
            
            <div class="cam-tile-container">
                <div class="cam-grid">
        `;

        // Generate the 9 buttons dynamically based on the properties panel
        btns.forEach((b) => {
            html += `<div class="cam-btn sub-interact" data-hotkey="${b.hotkey}">${b.label}</div>`;
        });

        html += `
                </div>
            </div>
        `;

        this.element.innerHTML = html;
        this.bindEvents();
    }

    bindEvents() {
        const buttons = this.element.querySelectorAll('.cam-btn');
        buttons.forEach(btn => {
            btn.addEventListener('mousedown', (e) => {
                e.stopPropagation(); // Traffic Cop: Stop the global tile tap!
                const hotkey = btn.getAttribute('data-hotkey');
                
                // Only fire if the user actually assigned a hotkey in the properties panel
                if (hotkey) {
                    console.log(`[CAMERA PAD] Firing hotkey: ${hotkey}`);
                    if (window.usbClient) {
                        window.usbClient.sendAction(this.id, 'camera_view', hotkey);
                    }
                }
            });
        });
    }
}