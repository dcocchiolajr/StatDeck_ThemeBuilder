// ── TILES MODULE v5 ──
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
        
        return `
            <div class="section"><div class="section-label">Shape</div>
                <div class="preset-grid">
                    ${['square','rounded','wonky'].map(t=>`<button class="preset-btn ${S.tileShape===t?'active':''}" onclick="TilesModule.setShape('${t}',this)">${t.charAt(0).toUpperCase()+t.slice(1)}</button>`).join('')}
                </div></div>
            <div class="section"><div class="section-label">Border Style — combine freely</div>
                <div class="chip-grid" id="border-chips">
                    ${[['solid','Solid'],['brackets','Brackets'],['corners','L-Corners'],['dashed','Dashed'],['double','Double'],['glow','Glow'],['none','None']].map(([k,v])=>
                        `<div class="chip ${S.tileBorders.includes(k)?'active':''}" onclick="TilesModule.toggleBorder('${k}',this)">${v}</div>`).join('')}
                </div>
                <div class="row" style="margin-top:8px"><label>Border Gradient</label><input type="checkbox" id="t-bgrad" ${S.tileBorderGrad?'checked':''} onchange="TilesModule.sync()"></div>
                <div id="t-bgrad-opts" style="display:${S.tileBorderGrad?'block':'none'}">
                    <div class="row"><label>Color 2</label><input type="color" id="t-bc2" value="${S.tileBorderColor2}" oninput="TilesModule.sync()"></div>
                </div></div>
            <div class="section">
                ${r('t-bw','Border Width',0,5,S.tileBorderW,'',0.5)}
                ${r('t-bop','Border Opacity',0,100,S.tileBorderOp,'%')}
                ${r('t-blen','Bracket/Corner Len',4,40,S.tileBracketLen,'px')}
                ${r('t-sop','Surface Opacity',0,100,S.tileSurfaceOp,'%')}
            </div>
            <div class="section"><div class="section-label">Preview Layout</div>
                ${r('t-pad','Tile Padding',4,24,S.tilePadding,'px')}
                ${r('t-gap','Tile Gap',2,20,S.tileGap,'px')}
                <p style="font-size:8px;color:var(--b-dim);margin-top:2px">Preview only — dashboard layout controls these.</p>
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
            </div>`;
    },
    
    setShape(t,btn){ThemeBuilder.state.tileShape=t;btn.parentElement.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');ThemeBuilder.updatePreview();},
    toggleBorder(t,el){
        const S=ThemeBuilder.state;
        if(t==='none'){S.tileBorders=['none'];document.getElementById('border-chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');}
        else{
            S.tileBorders=S.tileBorders.filter(b=>b!=='none');
            const i=S.tileBorders.indexOf(t);if(i>=0){S.tileBorders.splice(i,1);el.classList.remove('active');}else{S.tileBorders.push(t);el.classList.add('active');}
            document.getElementById('border-chips').querySelector('[onclick*="none"]').classList.remove('active');
            if(!S.tileBorders.length)S.tileBorders=['solid'];
        }
        ThemeBuilder.updatePreview();
    },
    setTexture(t,el){ThemeBuilder.state.tileInnerTexture=t;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');ThemeBuilder.updatePreview();},
    setBgGrad(t,el){ThemeBuilder.state.tileBgGrad=t;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');ThemeBuilder.updatePreview();},
    setShadowPreset(t,el){
        ThemeBuilder.state.tileShadowPreset=t;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');
        const p={none:[0,0,0],soft:[2,4,12],hard:[3,3,0],inset:[0,0,0],emboss:[0,0,0],outset:[4,6,8]}[t]||[0,0,0];
        document.getElementById('t-sx').value=p[0];document.getElementById('t-sy').value=p[1];document.getElementById('t-sb').value=p[2];
        ThemeBuilder.state.shadowX=p[0];ThemeBuilder.state.shadowY=p[1];ThemeBuilder.state.shadowBlur=p[2];
        this.syncLabels();ThemeBuilder.updatePreview();
    },
    sync(){
        const S=ThemeBuilder.state,g=id=>{const e=document.getElementById(id);return e?+e.value:0;};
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
        const result=await window.electronAPI.pickImage();if(!result)return;
        const S=ThemeBuilder.state;
        S.tileImageData=result.base64;S.tileImagePath=result.path;S.tileImageFilename=result.filename;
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
        // Base types: solid, dashed, double — can stack freely
        // Single = native CSS border. Multiple = border + box-shadow ring layers.
        const baseStyles=['solid','dashed','double'].filter(b=>S.tileBorders.includes(b));
        const hasGlow=S.tileBorders.includes('glow');
        const isNone=S.tileBorders.includes('none');
        
        let border='none';
        let borderShadows=[]; // extra borders rendered via box-shadow
        
        if(!isNone){
            if(baseStyles.length===0){
                // No base style but maybe glow
                if(hasGlow) border=`1px solid ${h(c.primary,bop*0.5)}`;
                else border=`${S.tileBorderW}px solid ${h(c.border,bop)}`; // fallback
            } else if(baseStyles.length===1){
                // Single — native CSS
                const style=baseStyles[0];
                const w=style==='double'?Math.max(3,S.tileBorderW*2):S.tileBorderW;
                border=`${w}px ${style} ${h(c.border,bop)}`;
            } else {
                // Multiple base styles — first on border, rest via box-shadow rings
                const primary=baseStyles[0];
                const w1=primary==='double'?Math.max(3,S.tileBorderW*2):S.tileBorderW;
                border=`${w1}px ${primary} ${h(c.border,bop)}`;
                
                // Additional borders as inset/outset box-shadow rings
                for(let i=1;i<baseStyles.length;i++){
                    const offset=(i)*4+S.tileBorderW;
                    const op=bop*(1-i*0.15);
                    // box-shadow can't do dashed, but we can show distinct ring colors
                    const ringColor=i===1?h(c.border,op*0.6):h(c.border,op*0.4);
                    borderShadows.push(`0 0 0 ${offset}px ${ringColor}`);
                }
            }
        }
        
        // Border gradient
        let borderImg='';
        if(S.tileBorderGrad&&!isNone){
            borderImg=`border-image:linear-gradient(135deg,${h(c.border,bop)},${h(S.tileBorderColor2,bop)}) 1;`;
        }
        
        // Background images: brackets, corners, texture, gradient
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
        
        // Shadows — combine border shadows + preset + custom + glow
        let shadows=[...borderShadows];
        if(S.tileShadowPreset==='inset')shadows.push('inset 2px 2px 6px rgba(0,0,0,0.4)','inset -1px -1px 3px rgba(255,255,255,0.05)');
        else if(S.tileShadowPreset==='emboss')shadows.push('1px 1px 0 rgba(255,255,255,0.08)','-1px -1px 0 rgba(0,0,0,0.3)','inset 0 1px 0 rgba(255,255,255,0.06)');
        else{if(S.shadowX||S.shadowY||S.shadowBlur)shadows.push(`${S.shadowX}px ${S.shadowY}px ${S.shadowBlur}px ${S.shadowColor}`);}
        if(S.tileGlow>0)shadows.push(`0 0 ${S.tileGlow}px ${h(c.primary,0.3)}`);
        if(S.tileInnerGlow>0)shadows.push(`inset 0 0 ${S.tileInnerGlow}px ${h(c.primary,0.15)}`);
        if(hasGlow)shadows.push(`0 0 15px ${h(c.primary,0.15)}`,`inset 0 0 10px ${h(c.primary,0.05)}`);
        
        return `background-color:${h(c.surface,S.tileSurfaceOp/100)};border:${border};${borderImg}border-radius:${radius};padding:${S.tilePadding}px;display:flex;flex-direction:column;justify-content:center;align-items:center;${bgImgCSS}${shadows.length?'box-shadow:'+shadows.join(',')+';':''}`;
    },
    
    getGap(){return ThemeBuilder.state.tileGap||8;}
};
ThemeBuilder.registerModule(TilesModule);
