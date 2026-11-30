import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
R("    minimal: { n: 'MINIMAL', bpm: 124, prog: [0, 0, 0, 0, 0, 0, 0, 0], sw: 0, pump: 1, ord: {} },",
  "    minimal: { n: 'MINIMAL', bpm: 124, prog: [0, 0, 0, 0, 0, 0, 0, 0], sw: 0, pump: 1, ord: {} },\n    groove: { n: 'MINIMAL GROOVE', bpm: 124, prog: [0, 0, 0, 0, 0, 0, -1, 0], sw: .2, pump: 1.05, ord: {} }, // minimal con swing: las semicorcheas pares llegan tarde, eso es el groove")
R("const ASUELOS = ['minimal', 'tech',","const ASUELOS = ['minimal', 'groove', 'tech',")
R("if (s === 'minimal') { g2.globalAlpha","if (s === 'minimal' || s === 'groove') { g2.globalAlpha")
NEW=r"""    grano: { n: 'GRANO', g: 'MINIMAL', su: 'groove', key: 0, maj: false, f: {
      k: ['kminimal', 0, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['sh101', 0, 5, 0, .55, -.3, .72, '2 5 8 11 14|2 5 8 10 14', 2],
      tk: ['hat', 6, 5, 0, .4, .62, .05, '0 2 3 5 6 8 10 11 13 14|0 2 3 5 6 8 10 11 13 14 15', 2],
      oh: ['hat', 9, 5, 0, .45, .45, -.2, '2 6 10 14'],
      rm: ['perc', 4, 5, 0, .42, -.55, -.1, '3 7 10 15|3 6 10 13 15|3 7 10 15|3 7 9 13 15', 4],
      cv: ['claves', 5, 1, 0, .32, -.6, .3, '0 3 5'],
      gt: ['bleep', 4, 2, 0, .3, .3, -.45, '0 4 7'],
      cg: ['conga', 5, 5, 0, .36, .65, .32, '6 9 14|4 6 12 14', 2],
      vz: ['voz', 15, 5, 0, .3, .45, -.7, '7||14|7 11', 4, 'eco'],
      st: ['stab', 6, 5, 0, .34, -.3, -.55, '3 11|3|3 11|3 14', 4, 'eco'],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      dr: ['drone', 1, 5, 0, .22, .05, .85] },
      esc: ['k tk rm cv', 'k bs tk oh rm cv sh', 'k bs tk rm cv gt cg sh', 'k bs tk oh rm cv gt cg st sh', 'k bs tk oh rm cv gt cg st vz sh', 'gt st vz dr cv', 'k bs tk oh rm cv gt cg st vz sh dr', 'k tk oh rm cv'] },
    madera: { n: 'MADERA', g: 'MINIMAL', su: 'groove', key: -5, maj: false, f: {
      k: ['kminimal', 16, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['dx7', 12, 5, 0, .52, -.3, .74, '0 3 6 10 13|0 3 7 10 14', 2],
      hh: ['hat', 1, 5, 0, .38, .62, .05, '1 2 5 6 9 10 13 14|1 2 5 6 9 10 13 14 15', 2],
      oh: ['hat', 9, 5, 0, .45, .45, -.25, '2 6 10 14'],
      bl: ['perc', 6, 3, 0, .38, -.55, -.1, '0 3 6 9|0 3 5 9', 2],
      bl2: ['perc', 7, 4, 0, .3, -.6, .3, '0 4 7 11'],
      cl: ['palmada', 5, 5, 0, .45, .05, .2, '4 12|4 12|4 12|4 11 12', 4],
      sh: ['shaker', 5, 5, 0, .42, .75, -.15, '0 2 3 4 6 7 8 10 11 12 14 15'],
      ac: ['acorde', 4, 5, 0, .34, -.3, -.55, '3 10|3|3 10|6 14', 4, 'eco'],
      bp: ['bleep', 9, 1, 0, .3, .35, -.6, '0 2 5'],
      vz: ['voz', 16, 5, 0, .28, .55, -.72, '11|||3 11', 4, 'eco'],
      to: ['tom', 10, 5, 0, .3, .62, .35, '7 15|5 7 13 15', 2] },
      esc: ['k hh bl bl2', 'k bs hh oh bl bl2 sh', 'k bs hh bl bl2 sh ac', 'k bs hh oh bl bl2 cl sh ac bp', 'k bs hh oh bl bl2 cl sh ac bp vz to', 'ac bp vz bl2 sh', 'k bs hh oh bl bl2 cl sh ac bp vz to', 'k hh oh bl bl2'] },
    lupa: { n: 'LUPA', g: 'MINIMAL', su: 'groove', key: 2, maj: false, f: {
      k: ['kminimal', 2, 5, 0, .95, 0, .55, '0 4 8 12'],
      sb: ['sub', 4, 5, 0, .46, -.3, .74, '3 7 11 14|3 6 11 14', 2],
      tk: ['hat', 7, 5, 0, .36, .62, .05, '0 1 3 4 6 8 9 11 12 14|0 1 3 4 6 8 9 11 12 14 15', 2],
      oh: ['hat', 9, 5, 0, .45, .45, -.22, '2 6 10 14'],
      rm: ['rimshot', 9, 5, 0, .38, -.55, -.1, '3 10 13|3 6 10 13|3 10 13|3 10 12 15', 4],
      gl: ['perc', 15, 4, 0, .3, -.62, .3, '0 3 7 10 12'],
      gt: ['perc', 16, 2, 0, .3, .3, -.45, '0 5 7'],
      cb: ['cencerro', 10, 5, 0, .26, .66, .3, '7 15|3 7 15', 2],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      ac: ['acido', 18, 5, 0, .45, .1, -.4, undefined, 1, 'pasaaltos'],
      st: ['stab', 4, 5, 0, .32, -.3, -.55, '6 14|6|6 14|3 6', 4, 'eco'],
      vz: ['voz', 17, 5, 0, .28, .5, -.72, '7|||7 15', 4, 'eco'] },
      esc: ['k tk rm gl', 'k sb tk oh rm gl sh', 'k sb tk rm gl gt sh st', 'k sb tk oh rm gl gt cb sh ac', 'k sb tk oh rm gl gt cb sh ac st vz', 'gt st vz gl sh', 'k sb tk oh rm gl gt cb sh ac st vz', 'k tk oh rm gl'] },
    hilo: { n: 'HILO', g: 'MINIMAL', su: 'groove', key: -3, maj: false, f: {
      k: ['kminimal', 12, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['sh101', 12, 5, 0, .5, -.3, .74, '2 3 7 10 11 14|2 3 7 10 14 15', 2],
      hh: ['hat', 0, 5, 0, .38, .62, .05, '0 2 4 5 6 8 10 12 13 14|0 2 4 6 7 8 10 12 14 15', 2],
      oh: ['hat', 9, 5, 0, .45, .45, -.22, '2 6 10 14'],
      cg: ['conga', 10, 5, 0, .36, -.55, -.12, '3 6 10 13|2 6 9 13 15', 2],
      bg: ['bongo', 5, 3, 0, .3, -.62, .3, '1 4 7 10'],
      cv: ['claves', 10, 1, 0, .28, .3, .38, '0 2 5'],
      cl: ['palmada', 6, 5, 0, .44, .05, .2, '4 12'],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      ky: ['clavinet', 3, 5, 0, .3, -.3, -.55, '3 6 11|3 11|3 6 11|3 8 11 14', 4],
      bp: ['bleep', 11, 2, 0, .28, .35, -.62, '0 3 7'],
      vz: ['voz', 15, 5, 0, .26, .55, -.75, '14||7 14|', 4, 'eco'] },
      esc: ['k hh cg cv', 'k bs hh oh cg cv sh', 'k bs hh cg bg cv sh ky', 'k bs hh oh cg bg cv cl sh ky', 'k bs hh oh cg bg cv cl sh ky bp vz', 'ky bp vz cv sh', 'k bs hh oh cg bg cv cl sh ky bp vz', 'k hh oh cg cv'] },
    pulso: { n: 'PULSO', g: 'MINIMAL', su: 'groove', key: 4, maj: false, f: {
      k: ['kminimal', 3, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['moog', 4, 5, 0, .5, -.3, .74, '0 3 6 9 12 14|0 3 6 10 12 15', 2],
      tk: ['hat', 6, 5, 0, .36, .62, .05, '1 3 5 7 9 11 13 15|1 3 5 6 7 9 11 13 15', 2],
      oh: ['hat', 10, 5, 0, .42, .45, -.22, '2 10|2 6 10 14', 2],
      rm: ['perc', 5, 5, 0, .4, -.55, -.1, '3 7 10 13|3 7 10 14|3 7 10 13|2 7 10 13 15', 4],
      gl: ['perc', 19, 4, 0, .28, -.62, .32, '0 2 6 9 13'],
      mb: ['marimba', 9, 3, 0, .3, .3, -.45, '0 3 5 8 10'],
      cl: ['chasquido', 10, 5, 0, .34, .05, .2, '4 12|4 12 15', 2],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      pd: ['pad', 2, 5, 0, .26, -.3, -.6, '0'],
      vz: ['voz', 16, 5, 0, .26, .55, -.72, '7|||', 4, 'eco'],
      to: ['tom', 5, 5, 0, .28, .62, .35, '11 14|6 11 14', 2] },
      esc: ['k tk rm gl', 'k bs tk oh rm gl sh', 'k bs tk rm gl mb sh pd', 'k bs tk oh rm gl mb cl sh vz', 'k bs tk oh rm gl mb cl sh vz to pd', 'mb pd vz gl sh', 'k bs tk oh rm gl mb cl sh vz to', 'k tk oh rm gl'] },
"""
R("  };\n  const demoEd = ", NEW+"  };\n  const demoEd = ")
P.write_text(s); print('ok')
