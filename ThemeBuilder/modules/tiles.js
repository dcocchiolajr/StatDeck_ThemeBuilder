// ── TILES MODULE v4 ──
const TilesModule = {
    id: 'tiles',
    label: 'Tiles',
    
    render() {
        const S=ThemeBuilder.state;
        S.tileBracketLen=S.tileBracketLen||12;S.tileInnerTexture=S.tileInnerTexture||'none';
        S.tileInnerGlow=S.tileInnerGlow||0;S.tilePadding=S.tilePadding||12;S.tileGap=S.tileGap||8;
        S.tileBgGrad=S.tileBgGrad||'none';S.tileShadowPreset=S.tileShadowPreset||'none';
        S.tileBorderGrad=S.tileBorderGrad||false;S.tileBorderColor2=S.tileBorderColor2||'#0088ff';
        
        const r=(id,label,min,max,val,unit,step)=>`<div class="row"><label>${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" ${step?'step="'+step+'"':''} oninput="TilesModule.sync()"><span class="val" id="v-${id}">${val}${unit||''}</span></div>`;
        const ch=(items,active)=>items.map(([k,v])=>`<div class="chip ${active.includes?active.includes(k)?'active':'':active===k?'active':''}" onclick="TilesModule.toggleBorder('${k}',this)">${v}</div>`).join('');
        
        return `
            <div class="section"><div class="section-label">Shape</div>
                <div class="preset-grid">
                    ${['square','rounded','wonky'].map(t=>`<button class="preset-btn ${S.tileShape===t?'active':''}" onclick="TilesModule.setShape('${t}',this)">${t.charAt(0).toUpperCase()+t.slice(1)}</button>`).join('')}
                </div></div>
            <div class="section"><div class="section-label">Border Style — combine</div>
                <div class="chip-grid" id="border-chips">
                    ${ch([['solid','Solid'],['brackets','Brackets'],['corners','L-Corners'],['dashed','Dashed'],['double','Double'],['glow','Glow'],['none','None']],S.tileBorders)}
                </div>
                <div class="row" style="margin-top:8px"><label>Border Gradient</label><input type="checkbox" id="t-bgrad" ${S.tileBorderGrad?'checked':''} onchange="TilesModule.sync()"></div>
                <div id="t-bgrad-opts" style="display:${S.tileBorderGrad?'block':'none'}">
                    <div class="row"><label>Color 2</label><input type="color" id="t-bc2" value="${S.tileBorderColor2}" oninput="TilesModule.sync()"></div>
                </div></div>
            <div class="section">
                ${r('t-bw','Border Width',0,5,S.tileBorderW,'',0.5)}
                ${r('t-bop','Border Opacity',0,100,S.tileBorderOp,'%')}
                ${r('t-blen','Bracket/Corner Length',4,40,S.tileBracketLen,'px')}
                ${r('t-sop','Surface Opacity',0,100,S.tileSurfaceOp,'%')}
            </div>
            <div class="section"><div class="section-label">Preview Layout (preview only)</div>
                ${r('t-pad','Tile Padding',4,24,S.tilePadding,'px')}
                ${r('t-gap','Tile Gap',2,20,S.tileGap,'px')}
                <p style="font-size:8px;color:var(--b-dim);margin-top:2px">Padding/gap are preview-only — dashboard layout controls these.</p>
            </div>
            <div class="section"><div class="section-label">Glow</div>
                ${r('t-glow','Outer Glow',0,40,S.tileGlow,'')}
                ${r('t-iglow','Inner Glow',0,30,S.tileInnerGlow,'')}</div>
            <div class="section"><div class="section-label">Shadow Presets</div>
                <div class="chip-grid">
                    ${[['none','None'],['soft','Soft Drop'],['hard','Hard Drop'],['inset','Inset'],['emboss','Emboss'],['outset','Outset']].map(([k,v])=>`<div class="chip ${S.tileShadowPreset===k?'active':''}" onclick="TilesModule.setShadowPreset('${k}',this)">${v}</div>`).join('')}
                </div>
                ${r('t-sx','Custom X',-10,10,S.shadowX,'')}
                ${r('t-sy','Custom Y',-10,10,S.shadowY,'')}
                ${r('t-sb','Custom Blur',0,30,S.shadowBlur,'')}
                <div class="row"><label>Shadow Color</label><input type="color" id="t-sc" value="${S.shadowColor}" oninput="TilesModule.sync()"></div></div>
            <div class="section"><div class="section-label">Tile Background Gradient</div>
                <div class="chip-grid">
                    ${[['none','None'],['top-dark','Top Dark'],['bottom-dark','Bottom Dark'],['center-glow','Center Glow'],['diagonal','Diagonal'],['glass','Glass']].map(([k,v])=>`<div class="chip ${S.tileBgGrad===k?'active':''}" onclick="TilesModule.setBgGrad('${k}',this)">${v}</div>`).join('')}
                </div></div>
            <div class="section"><div class="section-label">Inner Texture</div>
                <div class="chip-grid">
                    ${[['none','None'],['hatching','Hatching'],['grain','Grain'],['horizontal','H-Lines'],['vertical','V-Lines']].map(([k,v])=>`<div class="chip ${S.tileInnerTexture===k?'active':''}" onclick="TilesModule.setTexture('${k}',this)">${v}</div>`).join('')}
                </div></div>
            <div class="section"><div class="section-label">Tile Image</div>
                <div class="btn-row">
                    <button class="btn" onclick="TilesModule.pickImg()">Browse...</button>
                    <button class="btn" onclick="TilesModule.clearImg()">Clear</button></div>
                <div id="tile-img-prev" style="margin-top:8px;height:32px;border-radius:4px;border:1px solid var(--b-border);overflow:hidden;display:${S.tileImageData?'block':'none'}"><img id="tile-img-t" style="width:100%;height:100%;object-fit:cover" ${S.tileImageData?'src="'+S.tileImageData+'"':''}></div>
                <div id="tile-img-path" style="font-size:8px;color:var(--b-dim);margin-top:4px;word-break:break-all">${S.tileImagePath||''}</div>
                ${r('t-iop','Image Opacity',0,100,S.tileImageOpacity,'%')}
                <p style="font-size:8px;color:var(--b-dim);margin-top:2px">Export uses a file path — place image in themes folder.</p>
            </div>`;
    },
    
    setShape(t,btn){ThemeBuilder.state.tileShape=t;btn.parentElement.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');ThemeBuilder.updatePreview();},
    
    toggleBorder(t,el){
        const S=ThemeBuilder.state;
        if(t==='none'){S.tileBorders=['none'];document.getElementById('border-chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');}
        else{
            S.tileBorders=S.tileBorders.filter(b=>b!=='none');
            const i=S.tileBorders.indexOf(t);
            if(i>=0){S.tileBorders.splice(i,1);el.classList.remove('active');}
            else{S.tileBorders.push(t);el.classList.add('active');}
            document.getElementById('border-chips').querySelector('[onclick*="none"]').classList.remove('active');
            if(!S.tileBorders.length)S.tileBorders=['solid'];
        }
        ThemeBuilder.updatePreview();
    },
    
    setTexture(t,el){ThemeBuilder.state.tileInnerTexture=t;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');ThemeBuilder.updatePreview();},
    setBgGrad(t,el){ThemeBuilder.state.tileBgGrad=t;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');ThemeBuilder.updatePreview();},
    setShadowPreset(t,el){
        ThemeBuilder.state.tileShadowPreset=t;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');
        const presets={none:[0,0,0],soft:[2,4,12],hard:[3,3,0],inset:[0,0,0],emboss:[0,0,0],outset:[4,6,8]};
        const p=presets[t]||[0,0,0];
        document.getElementById('t-sx').value=p[0];document.getElementById('t-sy').value=p[1];document.getElementById('t-sb').value=p[2];
        ThemeBuilder.state.shadowX=p[0];ThemeBuilder.state.shadowY=p[1];ThemeBuilder.state.shadowBlur=p[2];
        this.syncLabels();ThemeBuilder.updatePreview();
    },
    
    sync(){
        const S=ThemeBuilder.state;
        const g=id=>{const e=document.getElementById(id);return e?+e.value:0;};
        S.tileBorderW=g('t-bw');S.tileBorderOp=g('t-bop');S.tileBracketLen=g('t-blen');
        S.tileSurfaceOp=g('t-sop');S.tileGlow=g('t-glow');S.tileInnerGlow=g('t-iglow');
        S.shadowX=g('t-sx');S.shadowY=g('t-sy');S.shadowBlur=g('t-sb');
        S.shadowColor=document.getElementById('t-sc')?.value||'#000000';
        S.tileImageOpacity=g('t-iop');S.tilePadding=g('t-pad');S.tileGap=g('t-gap');
        S.tileBorderGrad=document.getElementById('t-bgrad')?.checked||false;
        S.tileBorderColor2=document.getElementById('t-bc2')?.value||'#0088ff';
        const bg=document.getElementById('t-bgrad-opts');if(bg)bg.style.display=S.tileBorderGrad?'block':'none';
        this.syncLabels();ThemeBuilder.updatePreview();
    },
    syncLabels(){
        const S=ThemeBuilder.state;
        const u={'t-bw':S.tileBorderW,'t-bop':S.tileBorderOp+'%','t-blen':S.tileBracketLen+'px','t-sop':S.tileSurfaceOp+'%','t-glow':S.tileGlow,'t-iglow':S.tileInnerGlow,'t-sx':S.shadowX,'t-sy':S.shadowY,'t-sb':S.shadowBlur,'t-iop':S.tileImageOpacity+'%','t-pad':S.tilePadding+'px','t-gap':S.tileGap+'px'};
        Object.entries(u).forEach(([k,v])=>{const e=document.getElementById('v-'+k);if(e)e.textContent=v;});
    },
    async pickImg(){
        if(!window.electronAPI){alert('Native file picker requires Electron');return;}
        const result=await window.electronAPI.pickImage();
        if(!result)return;
        const S=ThemeBuilder.state;
        S.tileImageData=result.base64;
        S.tileImagePath=result.path;
        S.tileImageFilename=result.filename;
        document.getElementById('tile-img-prev').style.display='block';
        document.getElementById('tile-img-t').src=result.base64;
        document.getElementById('tile-img-path').textContent=result.path;
        ThemeBuilder.updatePreview();
    },
    clearImg(){ThemeBuilder.state.tileImageData=null;ThemeBuilder.state.tileImagePath=null;document.getElementById('tile-img-prev').style.display='none';document.getElementById('tile-img-path').textContent='';ThemeBuilder.updatePreview();},
    
    buildPreviewStyle(c){
        const S=ThemeBuilder.state,h=ThemeBuilder.hexToRgba,bop=S.tileBorderOp/100;
        let radius='4px';
        if(S.tileShape==='rounded')radius='14px';
        if(S.tileShape==='wonky')radius='255px 15px 225px 15px / 15px 225px 15px 255px';
        
        // ── BORDER SYSTEM ──
        // Collect which base styles are active (solid, dashed, double)
        const baseStyles=['solid','dashed','double'].filter(b=>S.tileBorders.includes(b));
        const hasGlow=S.tileBorders.includes('glow');
        const isNone=S.tileBorders.includes('none');
        
        let border='none', outline='', extraShadows=[];
        
        if(isNone){
            border='none';
        } else if(baseStyles.length<=1){
            // Single base style — use native CSS border
            const style=baseStyles[0]||'solid';
            const w=style==='double'?Math.max(3,S.tileBorderW*2):S.tileBorderW;
            border=`${w}px ${style} ${h(c.border,bop)}`;
        } else {
            // Multiple base styles — primary on border, secondary on outline, third via box-shadow
            const primary=baseStyles[0];
            const secondary=baseStyles[1];
            const tertiary=baseStyles[2];
            
            const w1=primary==='double'?Math.max(3,S.tileBorderW*2):S.tileBorderW;
            border=`${w1}px ${primary} ${h(c.border,bop)}`;
            
            const w2=secondary==='double'?Math.max(3,S.tileBorderW*2):S.tileBorderW;
            outline=`outline:${w2}px ${secondary} ${h(c.border,bop*0.7)};outline-offset:${Math.max(2,S.tileBorderW+1)}px;`;
            
            if(tertiary){
                // Third border via inset box-shadow
                const w3=tertiary==='double'?3:S.tileBorderW;
                // Simulate border style with box-shadow
                extraShadows.push(`inset 0 0 0 ${w3+3}px ${h(c.border,bop*0.4)}`);
            }
        }
        
        // Glow border — if glow is the only style, use it as border. Otherwise add as shadow.
        if(hasGlow&&baseStyles.length===0&&!isNone){
            border=`1px solid ${h(c.primary,bop*0.5)}`;
        }
        
        // Border gradient
        let borderImg='';
        if(S.tileBorderGrad&&!isNone){
            borderImg=`border-image:linear-gradient(135deg,${h(c.border,bop)},${h(S.tileBorderColor2,bop)}) 1;`;
        }
        
        // Background images
        let bgImages=[],bgPositions=[],bgSizes=[],bgRepeats=[];
        const bl=S.tileBracketLen;
        
        if(S.tileBorders.includes('brackets')){
            bgImages.push(`linear-gradient(to right,${h(c.border,0.5)} ${bl}px,transparent ${bl}px)`,`linear-gradient(to bottom,${h(c.border,0.5)} ${bl}px,transparent ${bl}px)`,`linear-gradient(to left,${h(c.border,0.5)} ${bl}px,transparent ${bl}px)`,`linear-gradient(to top,${h(c.border,0.5)} ${bl}px,transparent ${bl}px)`);
            bgPositions.push('0 0','0 0','100% 100%','100% 100%');
            bgSizes.push('100% 2px','2px 100%','100% 2px','2px 100%');
            bgRepeats.push('no-repeat','no-repeat','no-repeat','no-repeat');
        }
        if(S.tileBorders.includes('corners')){
            const cl=bl,cw=Math.max(2,S.tileBorderW);
            [['0 0','0 0'],['100% 0','100% 0'],['0 100%','0 100%'],['100% 100%','100% 100%']].forEach(([p1,p2])=>{
                bgImages.push(`linear-gradient(${h(c.border,0.6)},${h(c.border,0.6)})`,`linear-gradient(${h(c.border,0.6)},${h(c.border,0.6)})`);
                bgPositions.push(p1,p2);bgSizes.push(`${cl}px ${cw}px`,`${cw}px ${cl}px`);bgRepeats.push('no-repeat','no-repeat');
            });
        }
        if(S.tileInnerTexture!=='none'){
            const ta=0.04;
            const tex={hatching:`repeating-linear-gradient(65deg,${h(c.primary,ta)} 0px,transparent 1px,transparent 6px)`,grain:`repeating-radial-gradient(circle,${h(c.primary,ta*0.8)},transparent 1px)`,horizontal:`repeating-linear-gradient(0deg,transparent 0px,transparent 4px,${h(c.primary,ta)} 4px,${h(c.primary,ta)} 5px)`,vertical:`repeating-linear-gradient(90deg,transparent 0px,transparent 4px,${h(c.primary,ta)} 4px,${h(c.primary,ta)} 5px)`};
            if(tex[S.tileInnerTexture]){bgImages.push(tex[S.tileInnerTexture]);bgPositions.push('0 0');bgSizes.push(S.tileInnerTexture==='grain'?'4px 4px':'100% 100%');bgRepeats.push('repeat');}
        }
        if(S.tileBgGrad!=='none'){
            const gd={'top-dark':`linear-gradient(180deg,rgba(0,0,0,0.15),transparent 50%)`,'bottom-dark':`linear-gradient(0deg,rgba(0,0,0,0.15),transparent 50%)`,'center-glow':`radial-gradient(ellipse at 50% 50%,${h(c.primary,0.04)},transparent 70%)`,'diagonal':`linear-gradient(135deg,${h(c.primary,0.03)},transparent 50%,${h(c.secondary,0.03)})`,'glass':`linear-gradient(180deg,rgba(255,255,255,0.05) 0%,transparent 40%,rgba(0,0,0,0.05) 100%)`};
            if(gd[S.tileBgGrad]){bgImages.push(gd[S.tileBgGrad]);bgPositions.push('0 0');bgSizes.push('100% 100%');bgRepeats.push('no-repeat');}
        }
        
        let bgImgCSS='';
        if(bgImages.length)bgImgCSS=`background-image:${bgImages.join(',')};background-position:${bgPositions.join(',')};background-size:${bgSizes.join(',')};background-repeat:${bgRepeats.join(',')};`;
        
        let shadows=[...extraShadows];
        if(S.tileShadowPreset==='inset')shadows.push('inset 2px 2px 6px rgba(0,0,0,0.4)','inset -1px -1px 3px rgba(255,255,255,0.05)');
        else if(S.tileShadowPreset==='emboss')shadows.push('1px 1px 0 rgba(255,255,255,0.08)','-1px -1px 0 rgba(0,0,0,0.3)','inset 0 1px 0 rgba(255,255,255,0.06)');
        else{if(S.shadowX||S.shadowY||S.shadowBlur)shadows.push(`${S.shadowX}px ${S.shadowY}px ${S.shadowBlur}px ${S.shadowColor}`);}
        if(S.tileGlow>0)shadows.push(`0 0 ${S.tileGlow}px ${h(c.primary,0.3)}`);
        if(S.tileInnerGlow>0)shadows.push(`inset 0 0 ${S.tileInnerGlow}px ${h(c.primary,0.15)}`);
        if(S.tileBorders.includes('glow'))shadows.push(`0 0 15px ${h(c.primary,0.15)}`,`inset 0 0 10px ${h(c.primary,0.05)}`);
        
        return `background-color:${h(c.surface,S.tileSurfaceOp/100)};border:${border};${borderImg}${outline}border-radius:${radius};padding:${S.tilePadding}px;display:flex;flex-direction:column;justify-content:center;align-items:center;${bgImgCSS}${shadows.length?'box-shadow:'+shadows.join(',')+';':''}`;
    },
    
    getGap(){return ThemeBuilder.state.tileGap||8;}
};
ThemeBuilder.registerModule(TilesModule);