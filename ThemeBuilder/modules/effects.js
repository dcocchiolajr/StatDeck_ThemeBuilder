// ── EFFECTS MODULE v3 ──
const EffectsModule = {
    id: 'effects',
    label: 'Effects',
    
    render() {
        const S = ThemeBuilder.state;
        S.fxCRT = S.fxCRT || 0;
        S.fxGrain = S.fxGrain || 0;
        S.fxAberration = S.fxAberration || 0;
        S.fxScanlineOp = S.fxScanlineOp || 0;
        S.fxScanlineGap = S.fxScanlineGap || 4;
        S.fxHueRotate = S.fxHueRotate || 0;
        S.fxSaturate = S.fxSaturate || 100;
        S.fxContrast = S.fxContrast || 100;
        S.fxBrightness = S.fxBrightness || 100;
        S.fxSepia = S.fxSepia || 0;
        S.fxInvert = S.fxInvert || 0;
        S.fxBloom = S.fxBloom || 0;
        S.fxPixelate = S.fxPixelate || 0;
        S.fxFlicker = S.fxFlicker || 0;
        S.fxVignette = S.fxVignette || 0;
        S.fxBarrel = S.fxBarrel || 0;
        
        const r = (id,label,min,max,val,unit,step) => `<div class="row"><label>${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" ${step?'step="'+step+'"':''} oninput="EffectsModule.sync()"><span class="val" id="v-${id}">${val}${unit||''}</span></div>`;
        
        return `
            <div class="section"><div class="section-label">CRT / Retro</div>
                ${r('fx-barrel','Barrel Distort',0,30,S.fxBarrel,'%')}
                ${r('fx-crt','CRT Vignette',0,30,S.fxCRT,'')}
                ${r('fx-slop','Scanline Overlay',0,40,S.fxScanlineOp,'%')}
                ${r('fx-slgap','Scanline Gap',2,10,S.fxScanlineGap,'px')}
                ${r('fx-pixel','Pixelation',0,10,S.fxPixelate,'px')}
                ${r('fx-flicker','Screen Flicker',0,10,S.fxFlicker,'')}
            </div>
            <div class="section"><div class="section-label">Post-Processing</div>
                ${r('fx-grain','Film Grain',0,30,S.fxGrain,'%')}
                ${r('fx-aber','RGB Shift',0,8,S.fxAberration,'px')}
                ${r('fx-bloom','Bloom/Glow',0,20,S.fxBloom,'')}
                ${r('fx-vig','Vignette Dark',0,30,S.fxVignette,'%')}
            </div>
            <div class="section"><div class="section-label">Color Filters</div>
                ${r('fx-hue','Hue Rotate',0,360,S.fxHueRotate,'°')}
                ${r('fx-sat','Saturate',0,300,S.fxSaturate,'%')}
                ${r('fx-con','Contrast',50,200,S.fxContrast,'%')}
                ${r('fx-bri','Brightness',50,200,S.fxBrightness,'%')}
                ${r('fx-sep','Sepia',0,100,S.fxSepia,'%')}
                ${r('fx-inv','Invert',0,100,S.fxInvert,'%')}
            </div>
            <div class="btn-row"><button class="btn" onclick="EffectsModule.resetAll()">Reset All</button></div>
        `;
    },
    
    sync() {
        const S = ThemeBuilder.state;
        const g = id => { const e=document.getElementById(id); return e ? +e.value : 0; };
        S.fxBarrel=g('fx-barrel'); S.fxCRT=g('fx-crt'); S.fxScanlineOp=g('fx-slop');
        S.fxScanlineGap=g('fx-slgap'); S.fxPixelate=g('fx-pixel'); S.fxFlicker=g('fx-flicker');
        S.fxGrain=g('fx-grain'); S.fxAberration=g('fx-aber'); S.fxBloom=g('fx-bloom');
        S.fxVignette=g('fx-vig'); S.fxHueRotate=g('fx-hue'); S.fxSaturate=g('fx-sat');
        S.fxContrast=g('fx-con'); S.fxBrightness=g('fx-bri'); S.fxSepia=g('fx-sep'); S.fxInvert=g('fx-inv');
        
        const u = {
            'fx-barrel':S.fxBarrel+'%','fx-crt':S.fxCRT,'fx-slop':S.fxScanlineOp+'%',
            'fx-slgap':S.fxScanlineGap+'px','fx-pixel':S.fxPixelate+'px','fx-flicker':S.fxFlicker,
            'fx-grain':S.fxGrain+'%','fx-aber':S.fxAberration+'px','fx-bloom':S.fxBloom,
            'fx-vig':S.fxVignette+'%','fx-hue':S.fxHueRotate+'°','fx-sat':S.fxSaturate+'%',
            'fx-con':S.fxContrast+'%','fx-bri':S.fxBrightness+'%','fx-sep':S.fxSepia+'%','fx-inv':S.fxInvert+'%'
        };
        Object.entries(u).forEach(([k,v])=>{const e=document.getElementById('v-'+k);if(e)e.textContent=v;});
        ThemeBuilder.updatePreview();
    },
    
    resetAll() {
        const defs={'fx-barrel':0,'fx-crt':0,'fx-slop':0,'fx-slgap':4,'fx-pixel':0,'fx-flicker':0,
            'fx-grain':0,'fx-aber':0,'fx-bloom':0,'fx-vig':0,'fx-hue':0,'fx-sat':100,'fx-con':100,'fx-bri':100,'fx-sep':0,'fx-inv':0};
        Object.entries(defs).forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v;});
        this.sync();
    },
    
    buildPreviewStyles() {
        const S = ThemeBuilder.state;
        let styles = {};
        
        const filters = [];
        if (S.fxHueRotate) filters.push(`hue-rotate(${S.fxHueRotate}deg)`);
        if (S.fxSaturate !== 100) filters.push(`saturate(${S.fxSaturate}%)`);
        if (S.fxContrast !== 100) filters.push(`contrast(${S.fxContrast}%)`);
        if (S.fxBrightness !== 100) filters.push(`brightness(${S.fxBrightness}%)`);
        if (S.fxSepia) filters.push(`sepia(${S.fxSepia}%)`);
        if (S.fxInvert) filters.push(`invert(${S.fxInvert}%)`);
        if (S.fxBloom > 0) filters.push(`brightness(${100 + S.fxBloom * 3}%)`);
        if (filters.length) styles.filter = filters.join(' ');
        
        // Barrel distortion + CRT via border-radius on the preview frame
        if (S.fxBarrel > 0) {
            const r = S.fxBarrel * 2;
            styles.borderRadius = `${r}px / ${Math.round(r * 0.7)}px`;
        }
        
        // Pixelation via CSS image-rendering
        if (S.fxPixelate > 0) {
            styles.imageRendering = 'pixelated';
        }
        
        return styles;
    },
    
    buildOverlayHTML(c) {
        const S = ThemeBuilder.state;
        const h = ThemeBuilder.hexToRgba;
        let html = '';
        
        // Scanlines
        if (S.fxScanlineOp > 0) {
            const gap = S.fxScanlineGap;
            const op = S.fxScanlineOp / 100;
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;background-image:repeating-linear-gradient(0deg,transparent 0px,transparent ${gap-1}px,rgba(0,0,0,${op}) ${gap-1}px,rgba(0,0,0,${op}) ${gap}px);pointer-events:none;z-index:10"></div>`;
        }
        
        // Film grain
        if (S.fxGrain > 0) {
            const gop = Math.min(0.4, S.fxGrain / 50);
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;background-image:repeating-radial-gradient(circle,rgba(255,255,255,${gop}) 0px,transparent 1px),repeating-radial-gradient(circle at 60% 40%,rgba(255,255,255,${gop*0.7}) 0px,transparent 1px);background-size:4px 4px,3px 3px;animation:tb-grain 0.15s steps(8) infinite;pointer-events:none;z-index:11;mix-blend-mode:overlay"></div>`;
        }
        
        // RGB aberration — visible colored edge offsets
        if (S.fxAberration > 0) {
            const px = S.fxAberration;
            const op = 0.06 + px * 0.02; // scales from 0.08 to 0.22
            html += `<div style="position:absolute;top:0;left:${px}px;width:100%;height:100%;box-shadow:inset ${px*2}px 0 ${px*4}px rgba(255,0,0,${op}),inset -${px}px 0 ${px*2}px rgba(0,0,255,${op});pointer-events:none;z-index:12;mix-blend-mode:screen"></div>`;
        }
        
        // CRT vignette — dark edges, bright center
        if (S.fxCRT > 0) {
            const op = S.fxCRT / 30;
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,transparent 50%,rgba(0,0,0,${op*0.3}) 75%,rgba(0,0,0,${op*0.8}) 100%);pointer-events:none;z-index:13"></div>`;
            // Subtle screen reflection highlight
            html += `<div style="position:absolute;top:5%;left:10%;width:30%;height:20%;background:radial-gradient(ellipse,rgba(255,255,255,${op*0.04}),transparent 70%);pointer-events:none;z-index:13"></div>`;
        }
        
        // Bloom — soft glow overlay
        if (S.fxBloom > 0) {
            const op = S.fxBloom / 100;
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;box-shadow:inset 0 0 ${S.fxBloom*8}px ${h(c.primary,op*0.3)};pointer-events:none;z-index:14;mix-blend-mode:screen"></div>`;
        }
        
        // Vignette darkening
        if (S.fxVignette > 0) {
            const op = S.fxVignette / 100;
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,transparent 30%,rgba(0,0,0,${op*0.5}) 70%,rgba(0,0,0,${op}) 100%);pointer-events:none;z-index:15"></div>`;
        }
        
        // Screen flicker
        if (S.fxFlicker > 0) {
            const speed = 0.05 + (10 - S.fxFlicker) * 0.02;
            const op = 0.02 + S.fxFlicker * 0.008;
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;animation:tb-flicker ${speed}s steps(2) infinite;pointer-events:none;z-index:16;background:rgba(255,255,255,${op})"></div>`;
        }
        
        // Barrel distortion simulation — curved edge shadows
        if (S.fxBarrel > 0) {
            const str = S.fxBarrel;
            html += `<div style="position:absolute;top:0;left:0;width:100%;height:100%;box-shadow:inset 0 0 ${str*3}px ${str}px rgba(0,0,0,${str*0.015});pointer-events:none;z-index:17"></div>`;
        }
        
        return html;
    },
    
    buildExportCSS(sel, id) {
        const S = ThemeBuilder.state;
        let css = '';
        
        const filters = [];
        if (S.fxHueRotate) filters.push(`hue-rotate(${S.fxHueRotate}deg)`);
        if (S.fxSaturate !== 100) filters.push(`saturate(${S.fxSaturate}%)`);
        if (S.fxContrast !== 100) filters.push(`contrast(${S.fxContrast}%)`);
        if (S.fxBrightness !== 100) filters.push(`brightness(${S.fxBrightness}%)`);
        if (S.fxSepia) filters.push(`sepia(${S.fxSepia}%)`);
        if (S.fxInvert) filters.push(`invert(${S.fxInvert}%)`);
        if (S.fxBloom > 0) filters.push(`brightness(${100 + S.fxBloom * 3}%)`);
        
        if (filters.length) {
            css += `/* Global Filters */\n${sel} .grid-container {\n    filter: ${filters.join(' ')} !important;\n}\n\n`;
        }
        if (S.fxPixelate > 0) {
            css += `/* Pixelation */\n${sel} .grid-container {\n    image-rendering: pixelated !important;\n}\n\n`;
        }
        
        return css;
    }
};
ThemeBuilder.registerModule(EffectsModule);
