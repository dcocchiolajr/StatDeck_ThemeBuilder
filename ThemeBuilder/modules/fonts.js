// ── FONTS MODULE ──
const FontsModule = {
    id: 'fonts',
    label: 'Fonts',
    
    mainFonts: [
        { label: 'Segoe UI', value: "'Segoe UI', system-ui, sans-serif" },
        { label: 'Courier New', value: "'Courier New', monospace" },
        { label: 'Consolas', value: "'Consolas', monospace" },
        { label: 'Impact', value: "'Impact', 'Arial Black', sans-serif" },
        { label: 'Arial', value: "'Arial', sans-serif" },
        { label: 'Arial Narrow', value: "'Arial Narrow', sans-serif" },
        { label: 'Tahoma', value: "'Tahoma', sans-serif" },
        { label: 'Verdana', value: "'Verdana', sans-serif" },
        { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
        { label: 'Georgia', value: "'Georgia', serif" },
        { label: 'Times New Roman', value: "'Times New Roman', serif" },
        { label: 'Lucida Console', value: "'Lucida Console', monospace" },
        { label: 'Century Gothic', value: "'Century Gothic', sans-serif" },
        { label: 'Calibri', value: "'Calibri', sans-serif" },
        { label: 'Cambria', value: "'Cambria', serif" },
        { label: 'Franklin Gothic', value: "'Franklin Gothic Medium', sans-serif" },
        { label: 'Monospace (Generic)', value: "monospace" },
        { label: 'Sans-serif (Generic)', value: "sans-serif" },
        { label: 'Serif (Generic)', value: "serif" },
    ],
    
    monoFonts: [
        { label: 'Courier New', value: "'Courier New', monospace" },
        { label: 'Consolas', value: "'Consolas', monospace" },
        { label: 'Lucida Console', value: "'Lucida Console', monospace" },
        { label: 'Cascadia Mono', value: "'Cascadia Mono', monospace" },
        { label: 'Monospace (Generic)', value: "monospace" },
    ],
    
    render() {
        const S = ThemeBuilder.state;
        
        let mainOpts = this.mainFonts.map(f =>
            `<option value="${f.value}" ${S.fontMain===f.value?'selected':''}>${f.label}</option>`
        ).join('');
        
        let monoOpts = this.monoFonts.map(f =>
            `<option value="${f.value}" ${S.fontMono===f.value?'selected':''}>${f.label}</option>`
        ).join('');
        
        return `
            <div class="section">
                <div class="section-label">Label Font</div>
                <div class="row"><label>Family</label><select id="font-main" onchange="FontsModule.onChange()">${mainOpts}</select></div>
                <div id="font-main-preview" style="margin-top:8px;padding:8px 10px;background:var(--b-s2);border:1px solid var(--b-border);border-radius:6px;font-size:13px;color:var(--b-text);font-family:${S.fontMain}">CPU USAGE — 24.3%</div>
            </div>
            <div class="section">
                <div class="section-label">Value Font</div>
                <div class="row"><label>Family</label><select id="font-mono" onchange="FontsModule.onChange()">${monoOpts}</select></div>
                <div id="font-mono-preview" style="margin-top:8px;padding:8px 10px;background:var(--b-s2);border:1px solid var(--b-border);border-radius:6px;font-size:20px;font-weight:700;color:var(--b-text);font-family:${S.fontMono}">67.2%</div>
            </div>
            <div class="section">
                <div class="section-label">Custom Font (paste CSS @import)</div>
                <div class="row"><input type="text" id="font-custom" placeholder="@import url('https://...')" style="width:100%" oninput="FontsModule.onCustom()"></div>
            </div>
        `;
    },
    
    onChange() {
        const S = ThemeBuilder.state;
        S.fontMain = document.getElementById('font-main').value;
        S.fontMono = document.getElementById('font-mono').value;
        
        const mainPrev = document.getElementById('font-main-preview');
        const monoPrev = document.getElementById('font-mono-preview');
        if (mainPrev) mainPrev.style.fontFamily = S.fontMain;
        if (monoPrev) monoPrev.style.fontFamily = S.fontMono;
        
        ThemeBuilder.updatePreview();
    },
    
    onCustom() {
        const val = document.getElementById('font-custom').value.trim();
        if (val.startsWith('@import')) {
            // Inject into head
            let existing = document.getElementById('custom-font-import');
            if (!existing) {
                existing = document.createElement('style');
                existing.id = 'custom-font-import';
                document.head.appendChild(existing);
            }
            existing.textContent = val;
        }
    }
};
ThemeBuilder.registerModule(FontsModule);
