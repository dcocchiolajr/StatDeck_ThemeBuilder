// ── ANIMATIONS MODULE v2 ──
const AnimationsModule = {
    id: 'animations',
    label: 'Animate',
    
    tapTypes:['flash','invert','pulse','shake','glow','smudge'],
    pageTypes:['fade','slide','flip','blur','contrast','zoom'],
    idleTypes:['none','float','breathe','shimmer','pulse-border'],
    
    render() {
        const S=ThemeBuilder.state;
        S.tileIdleAnim=S.tileIdleAnim||'none';
        
        const ch=(arr,active,fn)=>arr.map(t=>`<div class="chip ${active===t?'active':''}" onclick="${fn}('${t}',this)">${t.charAt(0).toUpperCase()+t.slice(1).replace('-',' ')}</div>`).join('');
        
        return `
            <div class="section"><div class="section-label">Tap Animation</div>
                <div class="chip-grid" id="tap-chips">${ch(this.tapTypes,S.tapAnim,'AnimationsModule.setTap')}</div>
                <div class="btn-row"><button class="btn" onclick="AnimationsModule.testTap()">Test Tap</button><button class="btn" onclick="AnimationsModule.testAllTaps()">Test All</button></div>
            </div>
            <div class="section"><div class="section-label">Page Transition</div>
                <div class="chip-grid" id="page-chips">${ch(this.pageTypes,S.pageAnim,'AnimationsModule.setPage')}</div>
                <div class="btn-row"><button class="btn" onclick="PreviewModule.testPageTransition()">Test Transition</button></div>
            </div>
            <div class="section"><div class="section-label">Idle Tile Animation</div>
                <div class="chip-grid" id="idle-chips">${ch(this.idleTypes,S.tileIdleAnim,'AnimationsModule.setIdle')}</div>
                <p style="font-size:9px;color:var(--b-dim);margin-top:6px">Subtle animation when tiles are at rest. Updates on next preview refresh.</p>
            </div>
            <div class="section"><div class="section-label">Long Press Glow</div>
                <div class="row"><label>Size</label><input type="range" id="lp-size" min="0" max="100" value="${S.lpSize}" oninput="AnimationsModule.sync()"><span class="val" id="v-lp-size">${S.lpSize}</span></div>
                <div class="row"><label>Opacity</label><input type="range" id="lp-op" min="0" max="100" value="${S.lpOp}" oninput="AnimationsModule.sync()"><span class="val" id="v-lp-op">${S.lpOp}%</span></div>
                <div class="btn-row"><button class="btn" onclick="PreviewModule.testLongPress()">Test Long Press</button></div>
            </div>`;
    },
    
    setTap(t,el){ThemeBuilder.state.tapAnim=t;document.getElementById('tap-chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');},
    setPage(t,el){ThemeBuilder.state.pageAnim=t;document.getElementById('page-chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');},
    setIdle(t,el){ThemeBuilder.state.tileIdleAnim=t;document.getElementById('idle-chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');ThemeBuilder.updatePreview();},
    
    sync(){
        const S=ThemeBuilder.state;
        S.lpSize=+document.getElementById('lp-size').value;
        S.lpOp=+document.getElementById('lp-op').value;
        document.getElementById('v-lp-size').textContent=S.lpSize;
        document.getElementById('v-lp-op').textContent=S.lpOp+'%';
    },
    
    testTap(){const t=document.querySelectorAll('.ptile');if(t.length>2)PreviewModule.tapTile(t[2]);},
    testAllTaps(){
        const tiles=document.querySelectorAll('.ptile'),orig=ThemeBuilder.state.tapAnim;
        this.tapTypes.forEach((t,i)=>{if(i>=tiles.length)return;setTimeout(()=>{ThemeBuilder.state.tapAnim=t;PreviewModule.tapTile(tiles[i]);if(i===this.tapTypes.length-1)setTimeout(()=>{ThemeBuilder.state.tapAnim=orig;},400);},i*300);});
    },
    
    // Build idle animation CSS for preview
    buildIdleCSS(c) {
        const S=ThemeBuilder.state;
        const h=ThemeBuilder.hexToRgba;
        if(S.tileIdleAnim==='none')return '';
        const anims={
            float:`@keyframes tb-idle-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}`,
            breathe:`@keyframes tb-idle-breathe{0%,100%{opacity:1}50%{opacity:0.85}}`,
            shimmer:`@keyframes tb-idle-shimmer{0%,100%{box-shadow:0 0 0 transparent}50%{box-shadow:0 0 8px ${h(c.primary,0.1)}}}`,
            'pulse-border':`@keyframes tb-idle-pborder{0%,100%{border-color:${h(c.border,0.1)}}50%{border-color:${h(c.border,0.3)}}}`
        };
        const styles={
            float:'animation:tb-idle-float 3s ease-in-out infinite',
            breathe:'animation:tb-idle-breathe 4s ease-in-out infinite',
            shimmer:'animation:tb-idle-shimmer 3s ease-in-out infinite',
            'pulse-border':'animation:tb-idle-pborder 2.5s ease-in-out infinite'
        };
        return `${anims[S.tileIdleAnim]||''}\n.ptile{${styles[S.tileIdleAnim]||''}}`;
    }
};
ThemeBuilder.registerModule(AnimationsModule);
