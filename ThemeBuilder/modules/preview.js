// ── PREVIEW MODULE v4 ──
// Layer order (bottom to top):
//   0: bg color fill
//   1: gradient overlay (animated)  
//   2: pattern overlay (transparent bg, just the lines/dots)
//   3: custom bg image
//   4: particles
//   5: pulse overlay
//   6: tiles
//   7-17: effects overlays (scanlines, grain, aberration, etc)
const PreviewModule = {
    
    scale() {
        const vp=document.getElementById('preview-viewport'),fr=document.getElementById('preview-frame');
        if(!vp||!fr)return;
        const s=Math.min((vp.clientWidth-40)/800,(vp.clientHeight-40)/480,1);
        fr.style.transform=`scale(${s})`;fr.style.transformOrigin='center center';
        document.getElementById('preview-scale').textContent=Math.round(s*100)+'%';
    },
    
    render() {
        const fr=document.getElementById('preview-frame');if(!fr)return;
        const S=ThemeBuilder.state,c=ThemeBuilder.getColors(),h=ThemeBuilder.hexToRgba;
        
        // Build all layers
        const bgLayers=BackgroundModule.buildLayers(c);
        const bgSizes=BackgroundModule.buildSizes(c);
        const animEnd=BackgroundModule.buildAnimEndpoint();
        const bgAnim=S.bgSpeed>0?`animation:tb-bg-drift ${(11-S.bgSpeed)*0.5}s linear infinite;`:'';
        const grad=BackgroundModule.buildGradientCSS(c,false);
        const pulse=BackgroundModule.buildPulseCSS(c);
        const part=BackgroundModule.buildParticleHTML(c);
        
        let bgImgHtml='';
        if(S.bgImageData)bgImgHtml=`<div style="position:absolute;top:0;left:0;width:100%;height:100%;background-image:url(${S.bgImageData});background-size:cover;background-position:center;opacity:${S.bgImageOpacity/100};mix-blend-mode:${S.bgImageBlend};pointer-events:none;z-index:3"></div>`;
        
        const fxStyles=EffectsModule.buildPreviewStyles();
        const fxOverlays=EffectsModule.buildOverlayHTML(c);
        const tileCSS=TilesModule.buildPreviewStyle(c);
        const tileGap=TilesModule.getGap();
        const labelStyle=TypographyModule.getLabelStyle(c);
        const valueStyle=TypographyModule.getValueStyle(c);
        const idleCSS=AnimationsModule.buildIdleCSS(c);
        const tileImg=S.tileImageData?`background-image:url(${S.tileImageData});background-size:cover;background-position:center;background-blend-mode:overlay;`:'';
        
        const labels=['CPU USAGE','RAM','GPU TEMP','DISK I/O','NET UP','NET DOWN','CLOCK','UPTIME'];
        const values=['24.3%','67%','52°C','38 MB/s','1.2 KB/s','4.8 MB/s','4.2 GHz','3d 14h'];
        
        let tilesHtml='';
        for(let i=0;i<8;i++){
            tilesHtml+=`<div class="ptile" style="${tileCSS};${tileImg}" onclick="PreviewModule.tapTile(this)">
                <div style="${labelStyle}">${labels[i]}</div>
                <div style="${valueStyle}">${values[i]}</div>
            </div>`;
        }
        
        let frameStyle='width:800px;height:480px;overflow:hidden;position:relative;box-shadow:0 0 60px rgba(0,0,0,0.6);border:1px solid rgba(255,255,255,0.05);';
        if(fxStyles.filter)frameStyle+=`filter:${fxStyles.filter};`;
        if(fxStyles.borderRadius)frameStyle+=`border-radius:${fxStyles.borderRadius};`;
        if(fxStyles.imageRendering)frameStyle+=`image-rendering:${fxStyles.imageRendering};`;
        fr.style.cssText=frameStyle;
        
        fr.innerHTML=`
            <style>
                @keyframes tb-bg-drift{0%{background-position:0 0}100%{background-position:${animEnd}}}
                @keyframes tb-grain{0%{background-position:0 0}25%{background-position:2px 1px}50%{background-position:1px 3px}75%{background-position:3px 0}100%{background-position:0 2px}}
                @keyframes tb-flicker{0%{opacity:1}50%{opacity:0.92}51%{opacity:1}80%{opacity:0.97}81%{opacity:1}}
                ${grad.kf} ${part.kf} ${pulse.kf}
                @keyframes tb-tap-flash{0%{filter:brightness(2.5);transform:scale(0.94)}100%{filter:brightness(1);transform:scale(1)}}
                @keyframes tb-tap-invert{0%{filter:invert(1) brightness(2);transform:scale(0.94)}50%{filter:invert(0.5) brightness(1.5)}100%{filter:invert(0) brightness(1);transform:scale(1)}}
                @keyframes tb-tap-pulse{0%{box-shadow:0 0 0 0 ${h(c.primary,0.7)};transform:scale(0.95)}50%{box-shadow:0 0 30px 8px ${h(c.primary,0.25)}}100%{box-shadow:none;transform:scale(1)}}
                @keyframes tb-tap-shake{0%{transform:translateX(-4px) scale(0.96)}20%{transform:translateX(4px)}40%{transform:translateX(-3px)}60%{transform:translateX(2px)}80%{transform:translateX(-1px)}100%{transform:translateX(0) scale(1)}}
                @keyframes tb-tap-glow{0%{box-shadow:inset 0 0 40px ${h(c.primary,0.6)};transform:scale(0.95)}100%{box-shadow:none;transform:scale(1)}}
                @keyframes tb-tap-smudge{0%{transform:scale(0.92) rotate(-2deg);filter:contrast(1.8) brightness(0.8)}40%{transform:scale(1.03) rotate(1deg)}70%{transform:scale(0.99) rotate(-0.3deg)}100%{transform:scale(1) rotate(0);filter:contrast(1) brightness(1)}}
                .ptile{transition:all 0.15s;cursor:pointer}
                .ptile:nth-child(odd){${S.tileShape==='wonky'?'border-radius:15px 255px 15px 225px / 225px 15px 255px 15px !important;':''}}
                ${idleCSS}
            </style>
            <div id="tb-inner" style="width:100%;height:100%;position:relative;overflow:hidden;">
                <!-- Layer 0: solid bg color -->
                <div style="position:absolute;top:0;left:0;width:100%;height:100%;background-color:${c.bg};z-index:0"></div>
                <!-- Layer 1: gradient overlay -->
                ${grad.rule?`<div style="position:absolute;top:0;left:0;width:100%;height:100%;${grad.rule}pointer-events:none;z-index:1"></div>`:''}
                <!-- Layer 2: pattern (NO bg-color, transparent so gradient shows through) -->
                ${bgLayers?`<div style="position:absolute;top:0;left:0;width:100%;height:100%;${bgLayers?'background-image:'+bgLayers+';':''}${bgSizes?'background-size:'+bgSizes+';':''}${bgAnim}pointer-events:none;z-index:2"></div>`:''}
                <!-- Layer 3: custom bg image -->
                ${bgImgHtml}
                <!-- Layer 4: particles -->
                ${part.html}
                <!-- Layer 5: pulse -->
                ${pulse.style?`<div style="position:absolute;top:0;left:0;width:100%;height:100%;${pulse.style}pointer-events:none;z-index:5"></div>`:''}
                <!-- Layer 6: tiles -->
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:${tileGap}px;padding:16px;position:relative;z-index:6;height:100%;align-content:center;">
                    ${tilesHtml}
                </div>
                <!-- Layer 7+: effects overlays -->
                ${fxOverlays}
            </div>`;
        this.scale();
    },
    
    tapTile(el) {
        const S=ThemeBuilder.state;
        const map={flash:'tb-tap-flash 0.2s ease-out',invert:'tb-tap-invert 0.25s steps(3)',pulse:'tb-tap-pulse 0.35s ease-out',shake:'tb-tap-shake 0.3s ease-out',glow:'tb-tap-glow 0.3s ease-out',smudge:'tb-tap-smudge 0.3s cubic-bezier(0.2,0.8,0.2,1)'};
        el.style.animation='none';el.offsetHeight;
        el.style.animation=map[S.tapAnim]||map.flash;
        el.addEventListener('animationend',()=>{el.style.animation='';},{once:true});
    },
    
    testLongPress() {
        const tiles=document.querySelectorAll('.ptile');if(tiles.length<5)return;
        const el=tiles[4],c=ThemeBuilder.getColors(),S=ThemeBuilder.state,h=ThemeBuilder.hexToRgba;
        el.style.boxShadow=`0 0 ${S.lpSize}px ${h(c.primary,S.lpOp/100)},0 0 ${S.lpSize*2}px ${h(c.primary,S.lpOp/200)}`;
        el.style.filter='brightness(1.2)';
        setTimeout(()=>{el.style.boxShadow='';el.style.filter='';},1500);
    },
    
    _transitioning:false,
    testPageTransition() {
        if(this._transitioning)return;this._transitioning=true;
        const inner=document.getElementById('tb-inner');
        if(!inner){this._transitioning=false;return;}
        
        inner.style.transition='none';inner.style.opacity='1';inner.style.transform='none';
        inner.style.filter='none';inner.style.transformOrigin='center center';inner.offsetHeight;
        inner.style.transition='all 0.3s ease-in';
        const S=ThemeBuilder.state;
        switch(S.pageAnim){
            case 'fade':inner.style.opacity='0';break;
            case 'slide':inner.style.opacity='0';inner.style.transform='translateX(-30px)';break;
            case 'flip':inner.style.transformOrigin='left center';inner.style.transform='perspective(800px) rotateY(-90deg) scale(0.8)';inner.style.opacity='0';break;
            case 'blur':inner.style.filter='blur(8px) brightness(0.4)';inner.style.opacity='0';inner.style.transform='scale(0.95)';break;
            case 'contrast':inner.style.filter='contrast(4) brightness(2)';inner.style.opacity='0';break;
            case 'zoom':inner.style.transform='scale(0.6)';inner.style.opacity='0';break;
        }
        setTimeout(()=>{
            inner.style.transition='none';
            switch(S.pageAnim){
                case 'fade':inner.style.opacity='0';break;
                case 'slide':inner.style.opacity='0';inner.style.transform='translateX(30px)';break;
                case 'flip':inner.style.transformOrigin='right center';inner.style.transform='perspective(800px) rotateY(90deg) scale(0.8)';inner.style.opacity='0';break;
                case 'blur':inner.style.filter='blur(8px) brightness(0.4)';inner.style.opacity='0';inner.style.transform='scale(1.05)';break;
                case 'contrast':inner.style.filter='contrast(4) brightness(2)';inner.style.opacity='0';break;
                case 'zoom':inner.style.transform='scale(1.4)';inner.style.opacity='0';break;
            }
            inner.offsetHeight;
            inner.style.transition='all 0.35s ease-out';
            inner.style.opacity='1';inner.style.transform='none';inner.style.filter='none';inner.style.transformOrigin='center center';
            setTimeout(()=>{this._transitioning=false;},400);
        },350);
    }
};
