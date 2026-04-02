/**
 * Button Tile
 * Interactive button with icon and label
 */

class ButtonTile extends BaseTile {
    constructor(config) {
        super(config);
    }

    createElement() {
        super.createElement();
        this.element.classList.add('button-tile');

        const innerConfig = this.tileConfig.config || {};
        const base64Str = this.tileConfig.iconBase64 || innerConfig.iconBase64;
        const fallbackIcon = this.tileConfig.icon || innerConfig.icon;

        const glowColor = this.getValueColor() || 'var(--theme-secondary)';

        // 1. Icon rendering
        if (base64Str && base64Str.trim() !== "") {
            const img = document.createElement('img');
            img.src = base64Str;
            img.style.width = '60%';
            img.style.height = '60%';
            img.style.objectFit = 'contain';
            img.style.display = 'block';
            img.style.margin = 'auto';
            img.style.pointerEvents = 'none'; 
            img.style.filter = `drop-shadow(0 0 8px ${glowColor})`; 

            this.element.appendChild(img);
        } else if (fallbackIcon) {
            const icon = document.createElement('div');
            icon.className = 'button-icon';
            icon.textContent = this.getIconChar(fallbackIcon);
            this.element.appendChild(icon);
        }

        // 2. Add Label
        const labelText = this.tileConfig.label || innerConfig.label;
        if (this.tileConfig.show_label !== false && labelText) {
            const label = document.createElement('div');
            label.className = 'button-label tile-label'; 
            label.textContent = labelText;
            label.style.pointerEvents = 'none'; 
            
            // THE FIX: We stop forcing Cyan here! Read strictly from the property panel.
            // If blank, it will naturally fall back to your CSS Magenta!
            const lc = this.config.style && this.config.style.labelColor ? this.config.style.labelColor : null;
            
            if (lc) {
                label.style.setProperty('color', lc, 'important');
                label.style.setProperty('text-shadow', `0 0 8px ${lc}, 0 0 16px ${lc}`, 'important');
            }
            
            this.element.appendChild(label);
        }
    }

    getIconChar(iconName) {
        const icons = {
            'settings': '⚙️', 'app': '📱', 'folder': '📁', 'browser': '🌐',
            'terminal': '💻', 'play': '▶️', 'stop': '⏹️', 'refresh': '🔄'
        };
        return icons[iconName] || '📌';
    }

    updateData(statsData) {}
}