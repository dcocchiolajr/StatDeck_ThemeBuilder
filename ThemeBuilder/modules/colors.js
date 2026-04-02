// ── COLORS MODULE v2 ──
const ColorsModule = {
    id: 'colors',
    label: 'Colors',
    
    palettes: {
        flir:    { bg:'#050505', surface:'#111111', primary:'#ffffff', secondary:'#cccccc', accent:'#ff0000', text:'#ffffff', text2:'#888888', border:'#ffffff', value:'#ffffff' },
        sonar:   { bg:'#020a0d', surface:'#0a1a1f', primary:'#00ffaa', secondary:'#008866', accent:'#00ffdd', text:'#00ffaa', text2:'#006655', border:'#00ffaa', value:'#00ffcc' },
        redline: { bg:'#080404', surface:'#1a0c0c', primary:'#ff2200', secondary:'#cc4400', accent:'#ff6600', text:'#ff4422', text2:'#883322', border:'#ff2200', value:'#ff6644' },
        frost:   { bg:'#040810', surface:'#0c1520', primary:'#88ccff', secondary:'#4488bb', accent:'#aaddff', text:'#88ccff', text2:'#445566', border:'#88ccff', value:'#aaddff' },
        amber:   { bg:'#080600', surface:'#1a1408', primary:'#ffaa00', secondary:'#cc8800', accent:'#ffcc44', text:'#ffaa00', text2:'#886600', border:'#ffaa00', value:'#ffcc44' },
        neon:    { bg:'#0a0014', surface:'#150028', primary:'#cc44ff', secondary:'#8800cc', accent:'#ff44ff', text:'#cc44ff', text2:'#663388', border:'#cc44ff', value:'#dd88ff' },
        matrix:  { bg:'#000a00', surface:'#001a00', primary:'#00ff00', secondary:'#008800', accent:'#44ff44', text:'#00ff00', text2:'#006600', border:'#00ff00', value:'#44ff44' },
        sunset:  { bg:'#0a0408', surface:'#1a0a12', primary:'#ff6644', secondary:'#cc3366', accent:'#ffaa44', text:'#ff8866', text2:'#994455', border:'#ff6644', value:'#ffaa66' },
        sketch:  { bg:'#f0ede4', surface:'#f8f5ee', primary:'#000000', secondary:'#444444', accent:'#888888', text:'#1a1a1a', text2:'#555555', border:'#000000', value:'#111111' },
        ocean:   { bg:'#020812', surface:'#081828', primary:'#0088ff', secondary:'#004488', accent:'#44aaff', text:'#0099ff', text2:'#336688', border:'#0088ff', value:'#44bbff' },
        plasma:  { bg:'#0c0408', surface:'#1a0818', primary:'#ff0088', secondary:'#cc0066', accent:'#ff44aa', text:'#ff2299', text2:'#882255', border:'#ff0088', value:'#ff66bb' },
        gold:    { bg:'#0a0804', surface:'#1a1408', primary:'#ffd700', secondary:'#b8960f', accent:'#ffe44d', text:'#ffd700', text2:'#8a7a1a', border:'#ffd700', value:'#ffe44d' },
    },
    
    fields: [
        { id:'c-bg', label:'Background', key:'bg', hint:'Dashboard background' },
        { id:'c-surface', label:'Tile Fill', key:'surface', hint:'Tile background color' },
        { id:'c-primary', label:'Primary / Glow', key:'primary', hint:'Effects, glows, patterns' },
        { id:'c-secondary', label:'Secondary', key:'secondary', hint:'Gradient accents' },
        { id:'c-accent', label:'Accent', key:'accent', hint:'Highlight color' },
        { id:'c-text', label:'Label Text', key:'text', hint:'Tile label color' },
        { id:'c-text2', label:'Label Dim', key:'text2', hint:'Secondary label color' },
        { id:'c-border', label:'Tile Border', key:'border', hint:'Border & bracket color' },
        { id:'c-value', label:'Value Number', key:'value', hint:'The big stat number' },
    ],
    
    render() {
        let rows = this.fields.map(f => 
            `<div class="row"><label title="${f.hint}">${f.label}</label><input type="color" id="${f.id}" value="${this.palettes.flir[f.key]}" oninput="ThemeBuilder.updatePreview()"></div>`
        ).join('');
        
        let presets = Object.keys(this.palettes).map(k =>
            `<button class="preset-btn" onclick="ColorsModule.loadPalette('${k}')">${k.charAt(0).toUpperCase()+k.slice(1)}</button>`
        ).join('');
        
        return `
            <div class="section"><div class="section-label">Theme Colors</div>${rows}</div>
            <div class="section"><div class="section-label">Quick Palettes</div><div class="preset-grid">${presets}</div></div>
        `;
    },
    
    getColors() {
        const c = {};
        this.fields.forEach(f => { c[f.key] = document.getElementById(f.id)?.value || '#ffffff'; });
        return c;
    },
    
    loadPalette(name) {
        const p = this.palettes[name]; if (!p) return;
        this.fields.forEach(f => { const el = document.getElementById(f.id); if (el && p[f.key]) el.value = p[f.key]; });
        ThemeBuilder.updatePreview();
    },
    
    loadFromMeta(meta) {
        if (!meta.colors) return;
        const map = { background:'bg', surface:'surface', primary:'primary', secondary:'secondary', accent:'accent', text:'text', textSecondary:'text2', border:'border', valueColor:'value' };
        Object.entries(map).forEach(([mk, fk]) => { const el = document.getElementById('c-' + fk); if (el && meta.colors[mk]) el.value = meta.colors[mk]; });
    }
};
ThemeBuilder.registerModule(ColorsModule);
