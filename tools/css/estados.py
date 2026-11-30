# Estados de la app para comparar estilos: (nombre, viewport, móvil, js que deja la app en ese estado)
PC=({'width':1440,'height':900},False); MED=({'width':900,'height':800},False); TEL=({'width':390,'height':844},True); TEL2=({'width':470,'height':860},True)
L='window.__lienzo'
BASE=f"""(async()=>{{const L={L}; for(const k of ['berlin','grano','neon']){{L.demo(k); await new Promise(r=>setTimeout(r,700));}} }})()"""
def clk(sel): return f"(()=>{{const x=document.querySelector('{sel}'); if(x) x.click();}})()"
SELF=f"(()=>{{const L={L}; const i=window.__lienzo.cam? 0:0; L.sel(0);}})()"
ESTADOS=[
 ('pc_estudio',PC,[]),
 ('pc_figura',PC,[SELF]),
 ('pc_pasos',PC,[SELF, clk('#pas')]),
 ('pc_set',PC,[f"{L}.vista('set')"]),
 ('pc_cabina',PC,[f"{L}.vista('cabina')", f"{L}.cdj({{cargar:['b',1]}})"]),
 ('pc_cabina_vacio',PC,[f"{L}.vista('cabina')"]),
 ('pc_unido',PC,[f"{L}.vista('cabina')", f"{L}.cdj({{cargar:['b',1]}})", clk('#mz .mzun'), clk('#mz .mzp[data-p=b] .mzmin')]),
 ('pc_menu',PC,[clk('#menu')]),
 ('pc_ayuda',PC,[clk('#ayu')]),
 ('pc_suelo',PC,[clk('#sub')]),
 ('pc_tono',PC,[clk('#ton')]),
 ('pc_barp',PC,["(()=>{const L=window.__lienzo;})()", clk('#cancp [data-c=edi]')]),
 ('pc_rx',PC,[f"{L}.rx(true)"]),
 ('pc_avz',PC,[clk('#avzb'), clk('#mot')]),
 ('pc_nueva',PC,[clk('#set .scn')]),
 ('pc_novedades',PC,[clk('#novb')]),
 ('pc_mis',PC,[clk('#mis')]),
 ('med_crear',MED,[]),
 ('med_figura',MED,[SELF]),
 ('med_cabina',MED,[f"{L}.vista('cabina')", f"{L}.cdj({{cargar:['b',1]}})"]),
 ('med_sonidos',MED,[clk('#mas')]),
 ('tel_estudio',TEL,[]),
 ('tel_escenas',TEL,[clk('#ctab [data-c=esc]')]),
 ('tel_nueva',TEL,[clk('#set .cpn')]),
 ('tel_figura',TEL,[SELF]),
 ('tel_pasos',TEL,[SELF, clk('#pas')]),
 ('tel_sonidos',TEL,[clk('#ctab [data-c=son]')]),
 ('tel_menu',TEL,[clk('#menu')]),
 ('tel_barp',TEL,[clk('#set .cpm')]),
 ('tel2_estudio',TEL2,[]),
 ('tel2_figura',TEL2,[SELF]),
 ('pc_vj',PC,[clk('#avzb'), clk('#vjb')]),
 ('pc_vivo',PC,[clk('#avzb'), clk('#viv')]),
]
