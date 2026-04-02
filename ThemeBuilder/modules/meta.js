// ── META MODULE ──
const MetaModule = {
    id: 'meta',
    label: 'Meta',
    
    render() {
        const S = ThemeBuilder.state;
        return `
            <div class="section">
                <div class="section-label">Theme Identity</div>
                <div class="row"><label>Name</label><input type="text" id="meta-name" value="${S.metaName}" oninput="MetaModule.onChange()"></div>
                <div class="row"><label>ID (filename)</label><input type="text" id="meta-id" value="${S.metaId}" oninput="MetaModule.onChange()"></div>
            </div>
            <div class="section">
                <div class="section-label">Effect Flags</div>
                <div class="row"><label>Glow</label><input type="checkbox" id="meta-glow" ${S.metaGlow?'checked':''} onchange="MetaModule.onChange()"></div>
                <div class="row"><label>Scanlines</label><input type="checkbox" id="meta-scanlines" ${S.metaScanlines?'checked':''} onchange="MetaModule.onChange()"></div>
                <div class="row"><label>Pixelated</label><input type="checkbox" id="meta-pixelated" ${S.metaPixelated?'checked':''} onchange="MetaModule.onChange()"></div>
                <div class="row"><label>Bevel</label><input type="checkbox" id="meta-bevel" ${S.metaBevel?'checked':''} onchange="MetaModule.onChange()"></div>
            </div>
            <div class="section">
                <div class="section-label">Actions</div>
                <div class="btn-row"><button class="btn btn-primary" onclick="ThemeBuilder.exportTheme()" style="flex:1">Export CSS File</button></div>
                <div class="btn-row"><button class="btn" onclick="ThemeBuilder.downloadCSS()" style="flex:1">Download .css</button></div>
                <div class="btn-row"><button class="btn" onclick="ThemeBuilder.copyCSS()" style="flex:1">Copy to Clipboard</button></div>
                <div class="btn-row"><button class="btn" onclick="ThemeBuilder.importTheme()" style="flex:1">Import Existing Theme</button></div>
                <div class="btn-row"><button class="btn" onclick="MetaModule.resetAll()" style="flex:1;color:#ff4444;">Reset All</button></div>
            </div>
        `;
    },
    
    onChange() {
        const S = ThemeBuilder.state;
        S.metaName = document.getElementById('meta-name').value;
        S.metaId = document.getElementById('meta-id').value;
        S.metaGlow = document.getElementById('meta-glow').checked;
        S.metaScanlines = document.getElementById('meta-scanlines').checked;
        S.metaPixelated = document.getElementById('meta-pixelated').checked;
        S.metaBevel = document.getElementById('meta-bevel').checked;
    },
    
    resetAll() {
        if (!confirm('Reset all settings to defaults?')) return;
        location.reload();
    }
};
ThemeBuilder.registerModule(MetaModule);
