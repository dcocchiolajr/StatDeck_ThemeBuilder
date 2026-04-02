// ── BACKGROUND MODULE v4 ──
const BackgroundModule = {
    id: 'background',
    label: 'Background',
    
    effects:{noise:'Noise',grid:'Grid',scanlines:'Scanlines',hatching:'Hatching',rings:'Rings',dots:'Dot Matrix',diagonal:'Diagonal',hexgrid:'Hex Grid',vignette:'Vignette',crosshair:'Crosshair'},
    gradients:{none:'None',aurora:'Aurora',lava:'Lava',ocean:'Ocean Depth',plasma:'Plasma',sunset:'Sunset',frost:'Frost Mist',custom:'Custom'},
    particles:{none:'None',snow:'Snow',rain:'Rain',fireflies:'Fireflies',dust:'Dust',sparks:'Sparks'},
    
    render() {
        const S=ThemeBuilder.state;
        S.bgGradient=S.bgGradient||'none';S.bgParticles=S.bgParticles||'none';
        S.bgGradientSpeed=S.bgGradientSpeed||5;S.bgPatternScale=S.bgPatternScale||10;
        S.bgGridThickness=S.bgGridThickness||1;S.bgPulse=S.bgPulse||0;
        S.bgGradDir=S.bgGradDir||'-45deg';S.bgAnimDir=S.bgAnimDir||'diagonal';
        S.bgGradColor1=S.bgGradColor1||'#ff0000';S.bgGradColor2=S.bgGradColor2||'#0000ff';
        S.bgGradColor3=S.bgGradColor3||'#00ff00';S.bgGradStops=S.bgGradStops||3;
        S.bgGradOpacity=S.bgGradOpacity||30;
        
        const chips=(obj,active,fn)=>Object.entries(obj).map(([k,v])=>`<div class="chip ${typeof active==='object'?active.includes(k)?'active':'':active===k?'active':''}" onclick="${fn}('${k}',this)">${v}</div>`).join('');
        const r=(id,label,min,max,val,unit,step)=>`<div class="row"><label>${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" ${step?'step="'+step+'"':''} oninput="BackgroundModule.sync()"><span class="val" id="v-${id}">${val}${unit||''}</span></div>`;
        
        return `
            <div class="section"><div class="section-label">Pattern Effects — stack multiple</div>
                <div class="chip-grid">${chips(this.effects,S.bgEffects,'BackgroundModule.toggleEffect')}</div></div>
            <div class="section">
                ${r('bg-int','Intensity',1,30,S.bgIntensity,'')}
                ${r('bg-sc','Scale',3,60,S.bgPatternScale,'px')}
                ${r('bg-gt','Line Thickness',1,5,S.bgGridThickness,'px')}
                ${r('bg-sp','Anim Speed',0,10,S.bgSpeed,'')}
                <div class="row"><label>Anim Direction</label><select id="bg-adir" onchange="BackgroundModule.sync()">
                    ${['diagonal','horizontal','vertical','reverse-diagonal'].map(d=>`<option value="${d}" ${S.bgAnimDir===d?'selected':''}>${d.charAt(0).toUpperCase()+d.slice(1).replace('-',' ')}</option>`).join('')}
                </select></div>
            </div>
            <div class="section"><div class="section-label">Color Pulse / Breathe</div>
                ${r('bg-pulse','Pulse Intensity',0,20,S.bgPulse,'%')}</div>
            <div class="section"><div class="section-label">Gradient Overlay</div>
                <div class="chip-grid">${chips(this.gradients,S.bgGradient,'BackgroundModule.setGrad')}</div>
                ${r('bg-gsp','Gradient Speed',1,10,S.bgGradientSpeed,'')}
                ${r('bg-gop','Gradient Opacity',5,80,S.bgGradOpacity,'%')}
                <div class="row"><label>Direction</label><select id="bg-gdir" onchange="BackgroundModule.sync()">
                    ${['-45deg','0deg','45deg','90deg','135deg','180deg','radial'].map(d=>`<option value="${d}" ${S.bgGradDir===d?'selected':''}>${d==='radial'?'Radial':d}</option>`).join('')}
                </select></div>
                <div id="bg-custom-grad" style="display:${S.bgGradient==='custom'?'block':'none'}">
                    <div class="row"><label>Color 1</label><input type="color" id="bg-gc1" value="${S.bgGradColor1}" oninput="BackgroundModule.sync()"></div>
                    <div class="row"><label>Color 2</label><input type="color" id="bg-gc2" value="${S.bgGradColor2}" oninput="BackgroundModule.sync()"></div>
                    <div class="row"><label>Color 3</label><input type="color" id="bg-gc3" value="${S.bgGradColor3}" oninput="BackgroundModule.sync()"></div>
                    ${r('bg-gstops','Stops (2-3)',2,3,S.bgGradStops,'',1)}
                </div></div>
            <div class="section"><div class="section-label">Particles</div>
                <div class="chip-grid">${chips(this.particles,S.bgParticles,'BackgroundModule.setPart')}</div></div>
            <div class="section"><div class="section-label">Custom Image</div>
                <div class="btn-row">
                    <button class="btn" onclick="BackgroundModule.pickImg()">Browse...</button>
                    <button class="btn" onclick="BackgroundModule.clearImg()">Clear</button></div>
                <div id="bg-img-prev" style="margin-top:8px;height:36px;border-radius:4px;border:1px solid var(--b-border);overflow:hidden;display:${S.bgImageData?'block':'none'}"><img id="bg-img-t" style="width:100%;height:100%;object-fit:cover" ${S.bgImageData?'src="'+S.bgImageData+'"':''}></div>
                <div id="bg-img-path" style="font-size:8px;color:var(--b-dim);margin-top:4px;word-break:break-all">${S.bgImagePath||''}</div>
                ${r('bg-iop','Opacity',0,100,S.bgImageOpacity,'%')}
                <div class="row"><label>Blend</label><select id="bg-ibl" onchange="BackgroundModule.sync()">${['normal','overlay','multiply','screen','soft-light','hard-light','luminosity','color-dodge'].map(m=>`<option value="${m}" ${S.bgImageBlend===m?'selected':''}>${m}</option>`).join('')}</select></div>
            </div>`;
    },
    
    toggleEffect(k,el){const S=ThemeBuilder.state;const i=S.bgEffects.indexOf(k);if(i>=0){S.bgEffects.splice(i,1);el.classList.remove('active')}else{S.bgEffects.push(k);el.classList.add('active')}ThemeBuilder.updatePreview();},
    setGrad(k,el){ThemeBuilder.state.bgGradient=k;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');const cg=document.getElementById('bg-custom-grad');if(cg)cg.style.display=k==='custom'?'block':'none';ThemeBuilder.updatePreview();},
    setPart(k,el){ThemeBuilder.state.bgParticles=k;el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');ThemeBuilder.updatePreview();},
    
    sync() {
        const S=ThemeBuilder.state;
        const g=id=>{const e=document.getElementById(id);return e?+e.value:0;};
        const gs=id=>{const e=document.getElementById(id);return e?e.value:'';};
        S.bgIntensity=g('bg-int');S.bgSpeed=g('bg-sp');S.bgPatternScale=g('bg-sc');
        S.bgGridThickness=g('bg-gt');S.bgPulse=g('bg-pulse');S.bgAnimDir=gs('bg-adir')||'diagonal';
        S.bgGradientSpeed=g('bg-gsp');S.bgGradDir=gs('bg-gdir');S.bgGradOpacity=g('bg-gop');
        S.bgGradColor1=gs('bg-gc1')||S.bgGradColor1;S.bgGradColor2=gs('bg-gc2')||S.bgGradColor2;
        S.bgGradColor3=gs('bg-gc3')||S.bgGradColor3;S.bgGradStops=g('bg-gstops')||3;
        S.bgImageOpacity=g('bg-iop');S.bgImageBlend=gs('bg-ibl')||'overlay';
        const u={'bg-int':S.bgIntensity,'bg-sp':S.bgSpeed,'bg-sc':S.bgPatternScale+'px','bg-gt':S.bgGridThickness+'px','bg-pulse':S.bgPulse+'%','bg-gsp':S.bgGradientSpeed,'bg-gop':S.bgGradOpacity+'%','bg-gstops':S.bgGradStops,'bg-iop':S.bgImageOpacity+'%'};
        Object.entries(u).forEach(([k,v])=>{const e=document.getElementById('v-'+k);if(e)e.textContent=v;});
        ThemeBuilder.updatePreview();
    },
    
    async pickImg(){
        if(!window.electronAPI){alert('Native file picker requires Electron');return;}
        const result=await window.electronAPI.pickImage();
        if(!result)return;
        const S=ThemeBuilder.state;
        S.bgImageData=result.base64;
        S.bgImagePath=result.path;
        S.bgImageFilename=result.filename;
        document.getElementById('bg-img-prev').style.display='block';
        document.getElementById('bg-img-t').src=result.base64;
        document.getElementById('bg-img-path').textContent=result.path;
        ThemeBuilder.updatePreview();
    },
    clearImg(){ThemeBuilder.state.bgImageData=null;ThemeBuilder.state.bgImagePath=null;document.getElementById('bg-img-prev').style.display='none';document.getElementById('bg-img-path').textContent='';ThemeBuilder.updatePreview();},
    
    buildLayers(c) {
        const S=ThemeBuilder.state,a=Math.min(0.4,S.bgIntensity/50),sc=S.bgPatternScale,gt=S.bgGridThickness,h=ThemeBuilder.hexToRgba,L=[];
        S.bgEffects.forEach(e=>{
            switch(e){
                case 'noise':L.push(`repeating-radial-gradient(circle at 17% 32%,${h(c.primary,a*0.5)},transparent 1px)`,`repeating-radial-gradient(circle at 83% 68%,${h(c.primary,a*0.4)},transparent 1px)`);break;
                case 'grid':L.push(`repeating-linear-gradient(0deg,${h(c.primary,a*0.6)} 0px,transparent ${gt}px,transparent ${sc}px)`,`repeating-linear-gradient(90deg,${h(c.primary,a*0.6)} 0px,transparent ${gt}px,transparent ${sc}px)`);break;
                case 'scanlines':L.push(`repeating-linear-gradient(0deg,transparent 0px,transparent 2px,${h(c.primary,a*0.7)} 2px,${h(c.primary,a*0.7)} ${2+gt}px,transparent ${2+gt}px,transparent 6px)`);break;
                case 'hatching':L.push(`repeating-linear-gradient(78deg,${h(c.primary,a*0.5)} 0px,transparent ${gt}px,transparent ${Math.round(sc*0.6)}px)`,`repeating-linear-gradient(-72deg,${h(c.primary,a*0.4)} 0px,transparent ${gt}px,transparent ${Math.round(sc*0.7)}px)`);break;
                case 'rings':for(let r=60;r<=240;r+=60)L.push(`radial-gradient(circle at 50% 50%,transparent ${r-gt}px,${h(c.primary,a*(1-r/300))} ${r}px,transparent ${r+gt}px)`);break;
                case 'dots':L.push(`radial-gradient(circle,${h(c.primary,a*0.8)} ${Math.max(1,gt)}px,transparent ${Math.max(1,gt)}px)`);break;
                case 'diagonal':L.push(`repeating-linear-gradient(45deg,transparent 0px,transparent ${sc-3}px,${h(c.primary,a*0.6)} ${sc-3}px,${h(c.primary,a*0.6)} ${sc-3+gt}px,transparent ${sc-3+gt}px,transparent ${sc*2}px)`);break;
                case 'hexgrid':L.push(`radial-gradient(circle,${h(c.primary,a*0.7)} ${Math.max(1,gt)}px,transparent ${Math.max(1,gt)}px)`,`radial-gradient(circle,${h(c.primary,a*0.5)} ${Math.max(1,gt*0.7)}px,transparent ${Math.max(1,gt*0.7)}px)`);break;
                case 'vignette':L.push(`radial-gradient(ellipse at 50% 50%,transparent 40%,${h(c.primary,a*0.3)} 100%)`);break;
                case 'crosshair':L.push(`linear-gradient(0deg,transparent 48%,${h(c.primary,a*0.5)} 49.5%,${h(c.primary,a*0.5)} 50.5%,transparent 52%)`,`linear-gradient(90deg,transparent 48%,${h(c.primary,a*0.5)} 49.5%,${h(c.primary,a*0.5)} 50.5%,transparent 52%)`);break;
            }
        });
        return L.length?L.join(','):'';
    },
    
    buildSizes(c) {
        const S=ThemeBuilder.state,sc=S.bgPatternScale,sz=[];
        S.bgEffects.forEach(e=>{
            switch(e){
                case 'noise':sz.push(`${sc}px ${sc}px`,`${sc}px ${sc}px`);break;
                case 'grid':sz.push(`${sc}px ${sc}px`,`${sc}px ${sc}px`);break;
                case 'scanlines':sz.push('100% 6px');break;
                case 'hatching':sz.push(`${Math.round(sc*0.8)}px ${Math.round(sc*0.8)}px`,`${Math.round(sc*0.9)}px ${Math.round(sc*0.9)}px`);break;
                case 'rings':for(let r=60;r<=240;r+=60)sz.push('100% 100%');break;
                case 'dots':sz.push(`${sc}px ${sc}px`);break;
                case 'diagonal':sz.push(`${sc*2}px ${sc*2}px`);break;
                case 'hexgrid':sz.push(`${sc}px ${sc}px`,`${sc}px ${sc}px`);break;
                case 'vignette':sz.push('100% 100%');break;
                case 'crosshair':sz.push('100% 100%','100% 100%');break;
            }
        });
        return sz.join(',');
    },
    
    buildAnimEndpoint() {
        const S=ThemeBuilder.state;
        switch(S.bgAnimDir) {
            case 'horizontal': return '50px 0';
            case 'vertical': return '0 50px';
            case 'reverse-diagonal': return '-50px 50px';
            default: return '50px 50px'; // diagonal
        }
    },
    
    buildGradientCSS(c,forExport) {
        const S=ThemeBuilder.state;if(S.bgGradient==='none')return{kf:'',rule:''};
        const h=ThemeBuilder.hexToRgba,dur=(11-S.bgGradientSpeed)*2,pre=forExport?S.metaId+'-':'tb-';
        const op=S.bgGradOpacity/100; // User-controlled opacity
        
        let colors,size;
        if(S.bgGradient==='custom'){
            const c1=h(S.bgGradColor1,op),c2=h(S.bgGradColor2,op),c3=h(S.bgGradColor3,op);
            colors=S.bgGradStops>=3?`${c1},${c2},${c3},${c1}`:`${c1},${c2},${c1}`;
            size='400% 400%';
        } else {
            // Preset gradients use full RGB colors at user-controlled opacity
            const defs={
                aurora:{c:`${h(c.primary,op)},${h(c.accent||c.primary,op*0.7)},${h(c.secondary,op*0.8)},${h(c.primary,op)}`,s:'400% 400%'},
                lava:{c:`${h('#ff2200',op)},${h('#ff6600',op*0.7)},${h('#cc0000',op*0.9)},${h('#ff4400',op)}`,s:'300% 300%'},
                ocean:{c:`${h('#0044aa',op)},${h('#003366',op*0.8)},${h('#006699',op*0.9)},${h('#0044aa',op)}`,s:'400% 400%'},
                plasma:{c:`${h('#ff00ff',op*0.8)},${h('#8800ff',op)},${h('#ff0088',op*0.8)},${h('#cc00ff',op*0.9)}`,s:'300% 300%'},
                sunset:{c:`${h('#ff4400',op)},${h('#ff0066',op*0.8)},${h('#ffaa00',op*0.9)},${h('#ff2200',op)}`,s:'400% 400%'},
                frost:{c:`${h('#88ccff',op*0.8)},${h('#aaddff',op*0.6)},${h('#4488bb',op*0.7)},${h('#88ccff',op*0.8)}`,s:'400% 400%'},
            };
            const g=defs[S.bgGradient];if(!g)return{kf:'',rule:''};
            colors=g.c;size=g.s;
        }
        
        const gradFunc=S.bgGradDir==='radial'?`radial-gradient(circle,${colors})`:`linear-gradient(${S.bgGradDir},${colors})`;
        return{
            kf:`@keyframes ${pre}grad{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}`,
            rule:`background:${gradFunc};background-size:${size};animation:${pre}grad ${dur}s ease infinite;`
        };
    },
    
    buildPulseCSS(c){
        const S=ThemeBuilder.state;if(!S.bgPulse)return{kf:'',style:''};
        const h=ThemeBuilder.hexToRgba,op=S.bgPulse/100;
        return{
            kf:`@keyframes tb-pulse{0%,100%{box-shadow:inset 0 0 60px ${h(c.primary,op*0.3)}}50%{box-shadow:inset 0 0 120px ${h(c.primary,op*0.6)}}}`,
            style:`animation:tb-pulse 4s ease-in-out infinite;`
        };
    },
    
    buildParticleHTML(c){
        const S=ThemeBuilder.state;if(S.bgParticles==='none')return{kf:'',html:''};
        const h=ThemeBuilder.hexToRgba;
        const defs={
            snow:{bg:`radial-gradient(2px 2px,${h('#fff',0.6)} 50%,transparent 50%),radial-gradient(1.5px 1.5px,${h('#fff',0.3)} 50%,transparent 50%)`,sz:'80px 120px,50px 80px',dur:'4s',kf:'@keyframes tb-part{0%{background-position:0 -10px,20px -20px}100%{background-position:30px 120px,50px 140px}}'},
            rain:{bg:`repeating-linear-gradient(100deg,transparent 0px,transparent 4px,${h(c.primary,0.15)} 4px,${h(c.primary,0.15)} 5px)`,sz:'10px 30px',dur:'0.3s',kf:'@keyframes tb-part{0%{background-position:0 -30px}100%{background-position:10px 30px}}'},
            fireflies:{bg:`radial-gradient(2px 2px,${h(c.primary,0.8)} 50%,transparent 50%),radial-gradient(1.5px 1.5px,${h(c.accent||c.primary,0.6)} 50%,transparent 50%)`,sz:'120px 90px,90px 70px',dur:'6s',kf:`@keyframes tb-part{0%{background-position:0 0,60px 30px;opacity:0.3}50%{opacity:0.9}100%{background-position:40px 20px,100px 50px;opacity:0.3}}`},
            dust:{bg:`radial-gradient(1px 1px,${h('#fff',0.2)} 50%,transparent 50%)`,sz:'50px 50px',dur:'8s',kf:'@keyframes tb-part{0%{background-position:0 0}100%{background-position:50px 25px}}'},
            sparks:{bg:`radial-gradient(1.5px 1.5px,${h(c.accent||'#ffaa00',0.7)} 50%,transparent 50%)`,sz:'70px 100px',dur:'2s',kf:`@keyframes tb-part{0%{background-position:0 100px;opacity:0.6}50%{opacity:1}100%{background-position:30px -10px;opacity:0}}`},
        };
        const p=defs[S.bgParticles];if(!p)return{kf:'',html:''};
        return{kf:p.kf,html:`<div style="position:absolute;top:0;left:0;width:100%;height:100%;background-image:${p.bg};background-size:${p.sz};animation:tb-part ${p.dur} linear infinite;pointer-events:none;z-index:1"></div>`};
    }
};
ThemeBuilder.registerModule(BackgroundModule);
