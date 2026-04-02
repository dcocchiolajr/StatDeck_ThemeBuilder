// ── GENERATOR MODULE ──
const GeneratorModule = {
    
    generate() {
        const S = ThemeBuilder.state;
        const c = ThemeBuilder.getColors();
        const h2r = ThemeBuilder.hexToRgba;
        const sel = `body[data-theme="${S.metaId}"]`;
        
        // ── META ──
        const meta = {
            id: S.metaId, name: S.metaName, shape: S.tileShape, bgStyle: 'solid',
            colors: { primary:c.primary, secondary:c.secondary, accent:c.accent, background:c.bg, surface:c.surface, text:c.text, textSecondary:c.text2, border:c.border, valueColor:c.value },
            fonts: { main: S.fontMain, mono: S.fontMono },
            effects: { glow:S.metaGlow, scanlines:S.metaScanlines, pixelated:S.metaPixelated, bevel:S.metaBevel }
        };
        
        let css = `/* META: ${JSON.stringify(meta)} */\n\n`;
        
        // ── VARIABLES ──
        css += `${sel} {\n`;
        css += `    --theme-background: ${c.bg};\n`;
        css += `    --theme-surface: ${h2r(c.surface, S.tileSurfaceOp/100)};\n`;
        css += `    --theme-primary: ${c.primary};\n`;
        css += `    --theme-secondary: ${c.secondary};\n`;
        css += `    --theme-text: ${c.text};\n`;
        css += `    --theme-text-secondary: ${c.text2};\n`;
        css += `}\n\n`;
        
        // ── BACKGROUND ──
        const bgLayers = BackgroundModule.buildLayers(c);
        const bgSizes = BackgroundModule.buildSizes(c);
        const animSpeed = S.bgSpeed > 0 ? (11 - S.bgSpeed) * 0.5 : 0;
        
        if (S.bgSpeed > 0) {
            css += `@keyframes ${S.metaId}-bg-anim {\n`;
            css += `    0% { background-position: 0 0; }\n`;
            css += `    100% { background-position: 50px 50px; }\n`;
            css += `}\n\n`;
        }
        
        css += `/* Background */\n`;
        css += `${sel},\n${sel} .grid-container {\n`;
        css += `    background-color: var(--theme-background) !important;\n`;
        if (bgLayers) {
            css += `    background-image: ${bgLayers} !important;\n`;
            if (bgSizes) css += `    background-size: ${bgSizes} !important;\n`;
        }
        if (S.bgSpeed > 0) css += `    animation: ${S.metaId}-bg-anim ${animSpeed}s linear infinite !important;\n`;
        css += `}\n\n`;
        
        // ── TILES ──
        const tileSelectors = ['.tile','.cpu-graph-tile','.gauge-tile','.text-display-tile','.button-tile','.network-graph-tile','.page-nav-tile'];
        
        let radius = '4px';
        if (S.tileShape === 'rounded') radius = '14px';
        if (S.tileShape === 'wonky') radius = '255px 15px 225px 15px / 15px 225px 15px 255px';
        
        const bop = S.tileBorderOp / 100;
        let border = `${S.tileBorderW}px solid ${h2r(c.border, bop)}`;
        if (S.tileBorders.includes('dashed')) border = `${S.tileBorderW}px dashed ${h2r(c.border, bop)}`;
        if (S.tileBorders.includes('double')) border = `${S.tileBorderW*2}px double ${h2r(c.border, bop)}`;
        if (S.tileBorders.includes('glow')) border = `1px solid ${h2r(c.primary, bop*0.5)}`;
        if (S.tileBorders.includes('none')) border = 'none';
        
        let shadows = [];
        if (S.shadowX || S.shadowY || S.shadowBlur) shadows.push(`${S.shadowX}px ${S.shadowY}px ${S.shadowBlur}px ${S.shadowColor}`);
        if (S.tileGlow > 0) shadows.push(`0 0 ${S.tileGlow}px ${h2r(c.primary, 0.3)}`);
        if (S.tileBorders.includes('glow')) shadows.push(`0 0 15px ${h2r(c.primary, 0.15)}`, `inset 0 0 10px ${h2r(c.primary, 0.05)}`);
        
        css += `/* Tiles */\n`;
        css += tileSelectors.map(s => `${sel} ${s}`).join(',\n') + ` {\n`;
        css += `    background-color: var(--theme-surface) !important;\n`;
        css += `    border: ${border} !important;\n`;
        css += `    border-radius: ${radius} !important;\n`;
        if (shadows.length) css += `    box-shadow: ${shadows.join(', ')} !important;\n`;
        if (S.tileBorders.includes('brackets')) {
            css += `    background-image: linear-gradient(to right, ${h2r(c.border,0.5)} 12px, transparent 12px), linear-gradient(to bottom, ${h2r(c.border,0.5)} 12px, transparent 12px), linear-gradient(to left, ${h2r(c.border,0.5)} 12px, transparent 12px), linear-gradient(to top, ${h2r(c.border,0.5)} 12px, transparent 12px) !important;\n`;
            css += `    background-position: 0 0, 0 0, 100% 100%, 100% 100% !important;\n`;
            css += `    background-size: 100% 2px, 2px 100%, 100% 2px, 2px 100% !important;\n`;
            css += `    background-repeat: no-repeat !important;\n`;
        }
        css += `}\n\n`;
        
        // ── TAP ANIMATION ──
        css += `/* Tap Animation */\n`;
        css += this._genTapCSS(sel, S.metaId, c) + '\n\n';
        
        // ── PAGE TRANSITIONS ──
        css += `/* Page Transitions */\n`;
        css += this._genPageCSS(sel, S.metaId) + '\n\n';
        
        // ── LONG PRESS ──
        css += `/* Long Press */\n`;
        css += `${sel} .tile.long-press-ready {\n`;
        css += `    box-shadow: 0 0 ${S.lpSize}px ${h2r(c.primary, S.lpOp/100)}, 0 0 ${S.lpSize*2}px ${h2r(c.primary, S.lpOp/200)} !important;\n`;
        css += `    filter: brightness(1.15);\n`;
        css += `}\n`;
        
        return css;
    },
    
    _genTapCSS(sel, id, c) {
        const S = ThemeBuilder.state;
        const h2r = ThemeBuilder.hexToRgba;
        const map = {
            flash: `@keyframes ${id}-tap {\n    0% { filter: brightness(2.5); transform: scale(0.94); }\n    100% { filter: brightness(1); transform: scale(1); }\n}\n${sel} .tile.tap-flash {\n    animation: ${id}-tap 0.2s ease-out !important;\n}`,
            invert: `@keyframes ${id}-tap {\n    0% { filter: invert(1) brightness(2); transform: scale(0.94); }\n    50% { filter: invert(0.5) brightness(1.5); }\n    100% { filter: invert(0) brightness(1); transform: scale(1); }\n}\n${sel} .tile.tap-flash {\n    animation: ${id}-tap 0.25s steps(3) !important;\n}`,
            pulse: `@keyframes ${id}-tap {\n    0% { box-shadow: 0 0 0 0 ${h2r(c.primary,0.7)}; transform: scale(0.95); }\n    50% { box-shadow: 0 0 30px 8px ${h2r(c.primary,0.25)}; }\n    100% { box-shadow: none; transform: scale(1); }\n}\n${sel} .tile.tap-flash {\n    animation: ${id}-tap 0.35s ease-out !important;\n}`,
            shake: `@keyframes ${id}-tap {\n    0% { transform: translateX(-4px) scale(0.96); }\n    20% { transform: translateX(4px); }\n    40% { transform: translateX(-3px); }\n    60% { transform: translateX(2px); }\n    80% { transform: translateX(-1px); }\n    100% { transform: translateX(0) scale(1); }\n}\n${sel} .tile.tap-flash {\n    animation: ${id}-tap 0.3s ease-out !important;\n}`,
            glow: `@keyframes ${id}-tap {\n    0% { box-shadow: inset 0 0 40px ${h2r(c.primary,0.6)}; transform: scale(0.95); }\n    100% { box-shadow: none; transform: scale(1); }\n}\n${sel} .tile.tap-flash {\n    animation: ${id}-tap 0.3s ease-out !important;\n}`,
            smudge: `@keyframes ${id}-tap {\n    0% { transform: scale(0.92) rotate(-2deg); filter: contrast(1.8) brightness(0.8); }\n    40% { transform: scale(1.03) rotate(1deg); }\n    70% { transform: scale(0.99) rotate(-0.3deg); }\n    100% { transform: scale(1) rotate(0deg); filter: contrast(1) brightness(1); }\n}\n${sel} .tile.tap-flash {\n    animation: ${id}-tap 0.3s cubic-bezier(0.2,0.8,0.2,1) !important;\n}`,
        };
        return map[S.tapAnim] || map.flash;
    },
    
    _genPageCSS(sel, id) {
        const S = ThemeBuilder.state;
        const map = {
            fade: `@keyframes ${id}-exit { to { opacity: 0; } }\n@keyframes ${id}-enter { from { opacity: 0; } to { opacity: 1; } }\n${sel} #tile-grid.page-exit-next,\n${sel} #tile-grid.page-exit-prev { animation: ${id}-exit 0.25s ease-in forwards; }\n${sel} #tile-grid.page-enter-next,\n${sel} #tile-grid.page-enter-prev { animation: ${id}-enter 0.25s ease-out forwards; }`,
            slide: `@keyframes ${id}-slide-out { to { opacity: 0; transform: translateX(-20px); } }\n@keyframes ${id}-slide-in { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }\n${sel} #tile-grid.page-exit-next { animation: ${id}-slide-out 0.25s ease-in forwards; }\n${sel} #tile-grid.page-enter-next { animation: ${id}-slide-in 0.25s ease-out forwards; }\n${sel} #tile-grid.page-exit-prev { animation: ${id}-slide-in 0.25s ease-in reverse forwards; }\n${sel} #tile-grid.page-enter-prev { animation: ${id}-slide-out 0.25s ease-out reverse forwards; }`,
            flip: `@keyframes ${id}-flip-out { to { opacity: 0; transform: perspective(800px) rotateY(-90deg) scale(0.8); } }\n@keyframes ${id}-flip-in { from { opacity: 0; transform: perspective(800px) rotateY(90deg) scale(0.8); } to { opacity: 1; transform: rotateY(0) scale(1); } }\n${sel} #tile-grid.page-exit-next { transform-origin: left center; animation: ${id}-flip-out 0.35s ease-in forwards; }\n${sel} #tile-grid.page-enter-next { transform-origin: right center; animation: ${id}-flip-in 0.4s ease-out forwards; }\n${sel} #tile-grid.page-exit-prev { transform-origin: right center; animation: ${id}-flip-out 0.35s ease-in forwards; }\n${sel} #tile-grid.page-enter-prev { transform-origin: left center; animation: ${id}-flip-in 0.4s ease-out forwards; }`,
            blur: `@keyframes ${id}-blur-out { to { opacity: 0; filter: blur(8px) brightness(0.4); transform: scale(0.95); } }\n@keyframes ${id}-blur-in { from { opacity: 0; filter: blur(8px) brightness(0.4); transform: scale(1.05); } to { opacity: 1; filter: blur(0) brightness(1); transform: scale(1); } }\n${sel} #tile-grid.page-exit-next,\n${sel} #tile-grid.page-exit-prev { animation: ${id}-blur-out 0.3s ease-in forwards; }\n${sel} #tile-grid.page-enter-next,\n${sel} #tile-grid.page-enter-prev { animation: ${id}-blur-in 0.3s ease-out forwards; }`,
            contrast: `@keyframes ${id}-ct-out { 0% { opacity: 1; } 30% { filter: contrast(4) brightness(2); } 100% { opacity: 0; } }\n@keyframes ${id}-ct-in { 0% { opacity: 0; } 30% { filter: contrast(4) brightness(2); } 100% { opacity: 1; filter: contrast(1) brightness(1); } }\n${sel} #tile-grid.page-exit-next,\n${sel} #tile-grid.page-exit-prev { animation: ${id}-ct-out 0.25s linear forwards; }\n${sel} #tile-grid.page-enter-next,\n${sel} #tile-grid.page-enter-prev { animation: ${id}-ct-in 0.25s linear forwards; }`,
            zoom: `@keyframes ${id}-zoom-out { to { opacity: 0; transform: scale(0.6); } }\n@keyframes ${id}-zoom-in { from { opacity: 0; transform: scale(1.4); } to { opacity: 1; transform: scale(1); } }\n${sel} #tile-grid.page-exit-next,\n${sel} #tile-grid.page-exit-prev { animation: ${id}-zoom-out 0.25s ease-in forwards; }\n${sel} #tile-grid.page-enter-next,\n${sel} #tile-grid.page-enter-prev { animation: ${id}-zoom-in 0.25s ease-out forwards; }`,
        };
        return map[S.pageAnim] || map.fade;
    }
};
