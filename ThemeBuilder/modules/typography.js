// ── TYPOGRAPHY MODULE ──
const TypographyModule = {
    id: 'typography',
    label: 'Type',
    
    render() {
        const S = ThemeBuilder.state;
        S.tyLabelSize = S.tyLabelSize || 9;
        S.tyValueSize = S.tyValueSize || 24;
        S.tyLabelSpacing = S.tyLabelSpacing || 1.2;
        S.tyValueSpacing = S.tyValueSpacing || 0;
        S.tyLabelTransform = S.tyLabelTransform || 'uppercase';
        S.tyValueWeight = S.tyValueWeight || 700;
        S.tyTextShadow = S.tyTextShadow || 0;
        S.tyTextGlow = S.tyTextGlow || 0;
        
        return `
            <div class="section"><div class="section-label">Label Text</div>
                <div class="row"><label>Size</label><input type="range" id="ty-ls" min="6" max="14" value="${S.tyLabelSize}" oninput="TypographyModule.sync()"><span class="val" id="v-ty-ls">${S.tyLabelSize}px</span></div>
                <div class="row"><label>Letter Spacing</label><input type="range" id="ty-lsp" min="0" max="4" step="0.2" value="${S.tyLabelSpacing}" oninput="TypographyModule.sync()"><span class="val" id="v-ty-lsp">${S.tyLabelSpacing}px</span></div>
                <div class="row"><label>Transform</label>
                    <select id="ty-lt" onchange="TypographyModule.sync()">
                        <option value="uppercase" ${S.tyLabelTransform==='uppercase'?'selected':''}>UPPERCASE</option>
                        <option value="capitalize" ${S.tyLabelTransform==='capitalize'?'selected':''}>Capitalize</option>
                        <option value="lowercase" ${S.tyLabelTransform==='lowercase'?'selected':''}>lowercase</option>
                        <option value="none" ${S.tyLabelTransform==='none'?'selected':''}>Normal</option>
                    </select>
                </div>
            </div>
            <div class="section"><div class="section-label">Value Text</div>
                <div class="row"><label>Size</label><input type="range" id="ty-vs" min="14" max="40" value="${S.tyValueSize}" oninput="TypographyModule.sync()"><span class="val" id="v-ty-vs">${S.tyValueSize}px</span></div>
                <div class="row"><label>Letter Spacing</label><input type="range" id="ty-vsp" min="-2" max="4" step="0.5" value="${S.tyValueSpacing}" oninput="TypographyModule.sync()"><span class="val" id="v-ty-vsp">${S.tyValueSpacing}px</span></div>
                <div class="row"><label>Weight</label>
                    <select id="ty-vw" onchange="TypographyModule.sync()">
                        <option value="300" ${S.tyValueWeight==300?'selected':''}>Light</option>
                        <option value="400" ${S.tyValueWeight==400?'selected':''}>Regular</option>
                        <option value="500" ${S.tyValueWeight==500?'selected':''}>Medium</option>
                        <option value="600" ${S.tyValueWeight==600?'selected':''}>Semi-Bold</option>
                        <option value="700" ${S.tyValueWeight==700?'selected':''}>Bold</option>
                        <option value="900" ${S.tyValueWeight==900?'selected':''}>Black</option>
                    </select>
                </div>
            </div>
            <div class="section"><div class="section-label">Text Effects</div>
                <div class="row"><label>Text Shadow</label><input type="range" id="ty-tsh" min="0" max="10" value="${S.tyTextShadow}" oninput="TypographyModule.sync()"><span class="val" id="v-ty-tsh">${S.tyTextShadow}</span></div>
                <div class="row"><label>Text Glow</label><input type="range" id="ty-tgl" min="0" max="20" value="${S.tyTextGlow}" oninput="TypographyModule.sync()"><span class="val" id="v-ty-tgl">${S.tyTextGlow}</span></div>
            </div>
            <div class="section" style="margin-top:12px;">
                <div class="section-label">Preview</div>
                <div id="ty-preview" style="background:var(--b-s2);border:1px solid var(--b-border);border-radius:8px;padding:14px;text-align:center;"></div>
            </div>
        `;
    },
    
    init() {
        this.renderPreview();
    },
    
    sync() {
        const S = ThemeBuilder.state;
        S.tyLabelSize = +document.getElementById('ty-ls').value;
        S.tyValueSize = +document.getElementById('ty-vs').value;
        S.tyLabelSpacing = +document.getElementById('ty-lsp').value;
        S.tyValueSpacing = +document.getElementById('ty-vsp').value;
        S.tyLabelTransform = document.getElementById('ty-lt').value;
        S.tyValueWeight = +document.getElementById('ty-vw').value;
        S.tyTextShadow = +document.getElementById('ty-tsh').value;
        S.tyTextGlow = +document.getElementById('ty-tgl').value;
        
        document.getElementById('v-ty-ls').textContent = S.tyLabelSize + 'px';
        document.getElementById('v-ty-vs').textContent = S.tyValueSize + 'px';
        document.getElementById('v-ty-lsp').textContent = S.tyLabelSpacing + 'px';
        document.getElementById('v-ty-vsp').textContent = S.tyValueSpacing + 'px';
        document.getElementById('v-ty-tsh').textContent = S.tyTextShadow;
        document.getElementById('v-ty-tgl').textContent = S.tyTextGlow;
        
        this.renderPreview();
        ThemeBuilder.updatePreview();
    },
    
    renderPreview() {
        const S = ThemeBuilder.state;
        const c = ThemeBuilder.getColors();
        const h = ThemeBuilder.hexToRgba;
        const el = document.getElementById('ty-preview');
        if (!el) return;
        
        let valueShadow = '';
        if (S.tyTextShadow > 0) valueShadow += `${S.tyTextShadow*0.5}px ${S.tyTextShadow*0.5}px ${S.tyTextShadow}px rgba(0,0,0,0.5)`;
        if (S.tyTextGlow > 0) valueShadow += `${valueShadow?',':''}0 0 ${S.tyTextGlow}px ${h(c.primary, 0.6)}`;
        
        el.innerHTML = `
            <div style="font-family:${S.fontMain};font-size:${S.tyLabelSize}px;letter-spacing:${S.tyLabelSpacing}px;text-transform:${S.tyLabelTransform};color:${c.text2};margin-bottom:6px;">CPU USAGE</div>
            <div style="font-family:${S.fontMono};font-size:${S.tyValueSize}px;font-weight:${S.tyValueWeight};letter-spacing:${S.tyValueSpacing}px;color:${c.value};line-height:1;${valueShadow?'text-shadow:'+valueShadow:''}">24.3%</div>
        `;
    },
    
    // Build inline styles for preview tiles
    getLabelStyle(c) {
        const S = ThemeBuilder.state;
        return `font-size:${S.tyLabelSize}px;color:${c.text2};text-transform:${S.tyLabelTransform};letter-spacing:${S.tyLabelSpacing}px;margin-bottom:${Math.max(2, S.tyValueSize > 28 ? 6 : 4)}px;font-family:${S.fontMain}`;
    },
    
    getValueStyle(c) {
        const S = ThemeBuilder.state;
        const h = ThemeBuilder.hexToRgba;
        let shadow = '';
        if (S.tyTextShadow > 0) shadow += `${S.tyTextShadow*0.5}px ${S.tyTextShadow*0.5}px ${S.tyTextShadow}px rgba(0,0,0,0.5)`;
        if (S.tyTextGlow > 0) shadow += `${shadow?',':''}0 0 ${S.tyTextGlow}px ${h(c.primary, 0.6)}`;
        return `font-size:${S.tyValueSize}px;font-weight:${S.tyValueWeight};color:${c.value};font-family:${S.fontMono};line-height:1;letter-spacing:${S.tyValueSpacing}px;${shadow?'text-shadow:'+shadow:''}`;
    }
};
ThemeBuilder.registerModule(TypographyModule);
