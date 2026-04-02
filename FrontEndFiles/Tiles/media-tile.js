class MediaTile extends BaseTile {
    constructor(config) {
        super(config);
        this.lastArt = null;
    }

    createElement() {
        super.createElement();
        this.element.classList.add('media-tile');

        this.element.innerHTML = `
            <style>
                .sub-interact {
                    transition: transform 0.05s ease-in-out, filter 0.05s ease-in-out !important;
                }
                .sub-interact:active {
                    transform: scale(0.90) !important;
                    filter: brightness(0.7) drop-shadow(0 0 0 #000) !important;
                }
            </style>

            <div class="media-tile-container" style="display: flex; flex-direction: column; height: 100%; width: 100%; color: white; background: #111; border-radius: 12px; overflow: hidden; position: relative; font-family: sans-serif;">
                
                <img class="media-bg" style="position: absolute; top: -2%; left: -2%; width: 104%; height: 104%; object-fit: cover; object-position: center; transition: opacity 0.5s ease; opacity: 0; z-index: 1; pointer-events: none;" />
                
                <div style="position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 40%, rgba(0,0,0,0.9) 100%); z-index: 2; pointer-events: none;"></div>
                
                <div style="position: relative; z-index: 10; display: flex; flex-direction: column; height: 100%; padding: 15px; box-sizing: border-box; justify-content: space-between; pointer-events: none;">
                    
                    <div style="text-align: left; width: 100%; padding-top: 5px;">
                        <div class="media-track" style="font-weight: 800; font-size: 20px; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; color: #fff; text-shadow: 0 2px 8px #000;">No Media Playing</div>
                        <div class="media-artist" style="font-size: 15px; color: #ccc; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; text-shadow: 0 2px 8px #000; margin-top: 2px;"> - </div>
                    </div>
                    
                    <div style="width: 100%; display: flex; flex-direction: column; gap: 15px; align-items: center; padding-bottom: 5px; pointer-events: auto;">
                        
                        <div style="display: flex; justify-content: center; align-items: center; gap: 30px; width: 100%;">
                            
                            <button class="sub-interact" data-cmd="prev" style="pointer-events: auto !important; background: none; border: none; padding: 0; cursor: pointer; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 2px 6px #000);">
                                <div style="width: 0; height: 0; border-top: 12px solid transparent; border-bottom: 12px solid transparent; border-right: 20px solid white; pointer-events: none;"></div>
                            </button>

                            <button class="sub-interact" data-cmd="play_pause" style="pointer-events: auto !important; background: #fff; border: none; width: 70px; height: 70px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.8);">
                                <div class="play-icon" style="width: 0; height: 0; border-top: 15px solid transparent; border-bottom: 15px solid transparent; border-left: 24px solid black; margin-left: 8px; pointer-events: none;"></div>
                                <div class="pause-icon" style="display: none; width: 22px; height: 28px; gap: 6px; pointer-events: none;">
                                    <div style="width: 8px; height: 100%; background: black;"></div>
                                    <div style="width: 8px; height: 100%; background: black;"></div>
                                </div>
                            </button>

                            <button class="sub-interact" data-cmd="next" style="pointer-events: auto !important; background: none; border: none; padding: 0; cursor: pointer; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 2px 6px #000);">
                                <div style="width: 0; height: 0; border-top: 12px solid transparent; border-bottom: 12px solid transparent; border-left: 20px solid white; pointer-events: none;"></div>
                            </button>
                        </div>
                        
                        <div style="display: flex; align-items: center; width: 100%; padding: 0 10px;">
                            <input type="range" class="media-vol sub-interact" min="0" max="100" value="50" style="pointer-events: auto !important; flex-grow: 1; height: 20px; cursor: pointer; accent-color: #1DB954;">
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        const sendCommand = (cmd, val = null) => {
            console.log(`[MEDIA TILE] Firing command: ${cmd}`, val !== null ? `| Value: ${val}` : '');
            
            // Send the command directly across the USB/WebSocket pipeline!
            if (window.usbClient) {
                window.usbClient.sendAction(this.id, cmd, val);
            } else {
                console.error("[MEDIA TILE] usbClient bridge not found!");
            }
        };

        const controls = this.element.querySelectorAll('.sub-interact[data-cmd]');
        controls.forEach(btn => {
            btn.addEventListener('mousedown', () => sendCommand(btn.getAttribute('data-cmd')));
        });

        const volSlider = this.element.querySelector('.media-vol');
        volSlider.addEventListener('input', (e) => sendCommand('volume', e.target.value));
    }

    updateData(statsData) {
        if (!statsData || !statsData.media) return;
        const media = statsData.media;

        const trackEl = this.element.querySelector('.media-track');
        const artistEl = this.element.querySelector('.media-artist');
        if (trackEl && trackEl.innerText !== media.track) trackEl.innerText = media.track || 'No Media Playing';
        if (artistEl && artistEl.innerText !== media.artist) artistEl.innerText = media.artist || ' - ';

        const playIcon = this.element.querySelector('.play-icon');
        const pauseIcon = this.element.querySelector('.pause-icon');
        if (media.is_playing) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'flex';
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
        }

        const volSlider = this.element.querySelector('.media-vol');
        if (volSlider && document.activeElement !== volSlider) {
            volSlider.value = media.volume || 0;
        }

        if (media.album_art && media.album_art !== this.lastArt) {
            this.lastArt = media.album_art;
            const bgImg = this.element.querySelector('.media-bg');
            if (bgImg) {
                bgImg.src = `data:image/jpeg;base64,${media.album_art}`;
                bgImg.style.opacity = "1";
            }
        } else if (!media.album_art) {
            this.lastArt = null;
            const bgImg = this.element.querySelector('.media-bg');
            if (bgImg) bgImg.style.opacity = "0";
        }
    }
}