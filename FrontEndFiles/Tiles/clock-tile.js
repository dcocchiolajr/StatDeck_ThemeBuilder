/**
 * Clock Tile - StatDeck
 * Real-time digital clock and date display
 */
class ClockTile extends BaseTile {
    createElement() {
        super.createElement();
        this.element.classList.add('clock-tile');

        this.container = document.createElement('div');
        this.container.style.cssText = 'display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;';

        this.timeElement = document.createElement('div');
        this.timeElement.className = 'tile-value';
        this.dateElement = document.createElement('div');
        this.dateElement.className = 'tile-label';

        const lc = this.style.labelColor || 'var(--theme-text-secondary)';
        const vc = this.getValueColor() || 'var(--theme-secondary)';

        this.timeElement.style.setProperty('color', vc, 'important');
        this.timeElement.style.setProperty('text-shadow', `0 0 10px ${vc}`, 'important');
        this.dateElement.style.setProperty('color', lc, 'important');
        this.dateElement.style.setProperty('text-shadow', `0 0 8px ${lc}`, 'important');

        // Apply Styles
        const clockStyle = this.style.clockStyle || 'standard';
        if (clockStyle === 'minimal') {
            this.timeElement.style.cssText = 'font-size: 2.8em; font-weight: 800; line-height: 1;';
            this.dateElement.style.display = 'none';
        } else if (clockStyle === 'inline') {
            this.container.style.flexDirection = 'row';
            this.container.style.gap = '10px';
            this.timeElement.style.cssText = 'font-size: 1.8em; font-weight: 800; line-height: 1;';
            this.dateElement.style.cssText = 'font-size: 1em; text-transform: uppercase; letter-spacing: 1px; margin-top: 0;';
        } else {
            this.timeElement.style.cssText = 'font-size: 2.2em; font-weight: 800; line-height: 1.1;';
            this.dateElement.style.cssText = 'font-size: 0.9em; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px;';
        }

        this.container.appendChild(this.timeElement);
        this.container.appendChild(this.dateElement);
        this.element.appendChild(this.container);

        this.updateTime();
        this.clockInterval = setInterval(() => this.updateTime(), 1000);
    }

    updateTime() {
        const now = new Date();
        const timeFormat = (this.tileConfig.config && this.tileConfig.config.timeFormat) || '12h';
        
        if (timeFormat === '24h') {
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            this.timeElement.textContent = `${hours}:${minutes}`;
        } else {
            let hours = now.getHours();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12; 
            const minutes = now.getMinutes().toString().padStart(2, '0');
            this.timeElement.textContent = `${hours}:${minutes} ${ampm}`;
        }
        this.dateElement.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    }

    destroy() {
        if (this.clockInterval) clearInterval(this.clockInterval);
        super.destroy();
    }
}