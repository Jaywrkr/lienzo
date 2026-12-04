(() => {
  const $ = (id) => document.getElementById(id);
  /* ---------- colores: cada color es un efecto sobre la figura ---------- */
  const COLS = { rojo: '#ff5a46', azul: '#4a8dff', verde: '#3ddc84', blanco: '#ffffff', morado: '#b07bff', amarillo: '#ffd23d', naranja: '#ff9a2e', celeste: '#6fe3ff', rosa: '#ff6fc8', gris: '#9a9a92', lima: '#c6ff3d', cafe: '#c08a5a' }, COLK = Object.keys(COLS);
  const colOk = (c) => (c && COLS[c.c] ? { c: c.c, a: Math.max(.05, Math.min(1, +c.a || .6)) } : null);
  const KICKS = new Set(['kick', 'ktechno', 'krumble', 'khouse', 'kminimal', 'kclasico', 'kduro']), kty = (ty) => (KICKS.has(ty) ? 'kick' : ty);
  const TY = ['kick', 'bajo', 'hat', 'perc', 'acorde', 'acido', 'stab', 'drone', 'bleep', 'voz', 'zap', 'organo', 'reese', 'wobble', 'super', 'tr808', 'sirena', 'hoover', 'palmada', 'rimshot', 'cencerro', 'shaker', 'pandereta', 'conga', 'bongo', 'tom', 'crash', 'ride', 'snarebreak', 'chasquido', 'piano', 'pad', 'tr909', 'dx7', 'moog', 'sh101', 'prophet', 'hammond', 'clavinet', 'vocoder', 'speak', 'arpegiador', 'logdrum', 'guira', 'dembow', 'guaracha', 'cuerdas', 'rave', 'garage', 'psy', 'synthwave', 'flauta', 'footwork', 'jungle', 'baile', 'hardstyle', 'campana', 'rondador', 'quena', 'bombo', 'marimbae', 'cununo', 'guasa', 'bocina', 'sanjuanito', 'bomba', 'marimba', 'kalimba', 'handpan', 'steel', 'tabla', 'gong', 'campanas', 'maracas', 'cajon', 'djembe', 'charango', 'zampona', 'gaita', 'sitar', 'koto', 'berimbau', 'shepard', 'risset', 'fibonacci', 'primos', 'pi', 'fractal', 'riser', 'bajada', 'impacto', 'tapestop', 'rewind', 'laser', 'sub', 'scratch', 'airhorn', 'grito', 'ecomc', 'vidrio', 'madera', 'metal', 'goma', 'piedra', 'agua', 'papel', 'bambu', 'gota', 'lluvia', 'viento', 'trueno', 'fuego', 'hielo', 'ola', 'pulsar', 'sputnik', 'gravitacional', 'jupiter', 'geiger', 'sonar', 'morse', 'latido', 'respiracion', 'pisada', 'silbido', 'beatbox', 'aplauso', 'grillo', 'rana', 'ballena', 'pajaro', 'abeja', 'metro', 'semaforo', 'alarma', 'ascensor', 'lavadora', 'teclado', 'reloj', 'braam', 'theremin', 'timbal', 'gramofono', 'cajamusica', 'radio40', 'cinta60', 'disco70', 'gated80', 'modem90', 'campanagigante', 'coro', 'cuerdainf', 'alreves', 'tamborgigante', 'ktechno', 'krumble', 'khouse', 'kminimal', 'kclasico', 'kduro', 'mandolina', 'fisarmonica', 'tamburello', 'zampogna', 'taiko', 'shakuhachi', 'cuica', 'pingullo', 'churo', 'launeddas', 'tanpura', 'bansuri', 'dhol', 'shamisen', 'surdo', 'agogo', 'guacharaca', 'claves', 'timbales', 'kora', 'talkingdrum', 'erhu', 'guzheng', 'gamelan', 'bandoneon', 'castanuelas', 'flamenca', 'oud', 'darbuka', 'ney', 'didgeridoo', 'tinwhistle', 'bodhran', 'tuvoz', 'glitch', 'resorte', 'motosierra', 'alien', 'monstruo', 'burbuja', 'risa', 'telefono', 'ovni', 'pelota', 'pato', 'cremallera', 'latigo', 'cohete', 'tobogan', 'achis', 'lobo', 'gato', 'perro', 'vaca', 'gallo', 'buho', 'delfin', 'mosquito', 'cigarra', 'elefante', 'mono', 'cuervo', 'murcielago', 'volcan', 'terremoto', 'granizo', 'cascada', 'hojas', 'cueva', 'geiser', 'claxon', 'tren', 'obra', 'puerta', 'skate', 'monedas', 'spray', 'plastico', 'globo', 'tenedor', 'regla', 'liga', 'copa', 'botella', 'corcho', 'llorona', 'surf', 'powerchord', 'palmmute', 'funkgtr', 'skank', 'slap', 'bajo80', 'fretless', 'dub', 'honky', 'rhodes', 'saxo', 'trompeta', 'metales', 'armonica', 'talkbox', 'gfunk', 'vozji', 'vozgrito', 'vozopera', 'vozulula', 'vozlamento', 'vozscat', 'vozcoro', 'vozyeah', 'clap808', 'clapgrande', 'palmas', 'clapgate', 'clapseco', 'palmasflam', 'claptrap', 'clapsnare'];
  const LBL = { kick: 'KICK', bajo: 'BAJO', hat: 'HAT', perc: 'PERC', acorde: 'ACORDE', acido: 'ÁCIDO', stab: 'STAB', drone: 'DRONE', bleep: 'BLEEP', ruido: 'RUIDO', voz: 'VOZ', zap: 'ZAP', organo: 'ÓRGANO', reese: 'REESE', wobble: 'WOBBLE', super: 'SUPERSIERRA', tr808: '808', sirena: 'SIRENA', hoover: 'HOOVER', palmada: 'PALMADA', rimshot: 'RIMSHOT', cencerro: 'CENCERRO', shaker: 'SHAKER', pandereta: 'PANDERETA', conga: 'CONGA', bongo: 'BONGÓ', tom: 'TOM', crash: 'CRASH', ride: 'RIDE', snarebreak: 'SNARE BREAK', chasquido: 'CHASQUIDO', piano: 'PIANO M1', pad: 'PAD JUNO', tr909: '909', dx7: 'DX7', moog: 'MOOG', sh101: 'SH-101', prophet: 'PROPHET', hammond: 'HAMMOND', clavinet: 'CLAVINET', vocoder: 'VOCODER', speak: 'VOZ ROBOT', arpegiador: 'ARPEGIADOR', logdrum: 'LOG DRUM', guira: 'GÜIRA', dembow: 'DEMBOW', guaracha: 'GUARACHA', cuerdas: 'CUERDAS', rave: 'RAVE', garage: 'GARAGE', psy: 'PSYTRANCE', synthwave: 'SYNTHWAVE', flauta: 'FLAUTA', footwork: 'FOOTWORK', jungle: 'JUNGLE', baile: 'BAILE FUNK', hardstyle: 'HARDSTYLE', campana: 'CAMPANA', rondador: 'RONDADOR', quena: 'QUENA', bombo: 'LEGÜERO', marimbae: 'MARIMBA EC', cununo: 'CUNUNO', guasa: 'GUASÁ', bocina: 'BOCINA', sanjuanito: 'SANJUANITO', bomba: 'BOMBA CHOTA', marimba: 'MARIMBA', kalimba: 'KALIMBA', handpan: 'HANDPAN', steel: 'STEEL DRUM', tabla: 'TABLA', gong: 'GONG', campanas: 'CAMPANAS', maracas: 'MARACAS', cajon: 'CAJÓN', djembe: 'DJEMBE', charango: 'CHARANGO', zampona: 'ZAMPOÑA', gaita: 'GAITA', sitar: 'SITAR', koto: 'KOTO', berimbau: 'BERIMBAU', shepard: 'SHEPARD', risset: 'RISSET', fibonacci: 'FIBONACCI', primos: 'PRIMOS', pi: 'PI', fractal: 'FRACTAL', riser: 'RISER', bajada: 'BAJADA', impacto: 'IMPACTO', tapestop: 'TAPE STOP', rewind: 'REWIND', laser: 'LÁSER', sub: 'SUB', scratch: 'SCRATCH', airhorn: 'BOCINA AIRE', grito: 'GRITO', ecomc: 'ECO DE MC', vidrio: 'VIDRIO', madera: 'MADERA', metal: 'METAL', goma: 'GOMA', piedra: 'PIEDRA', agua: 'AGUA', papel: 'PAPEL', bambu: 'BAMBÚ', gota: 'GOTA', lluvia: 'LLUVIA', viento: 'VIENTO', trueno: 'TRUENO', fuego: 'FUEGO', hielo: 'HIELO', ola: 'OLA', pulsar: 'PÚLSAR', sputnik: 'SPUTNIK', gravitacional: 'ONDAS GRAV.', jupiter: 'JÚPITER', geiger: 'GEIGER', sonar: 'SONAR', morse: 'MORSE', latido: 'LATIDO', respiracion: 'RESPIRACIÓN', pisada: 'PISADA', silbido: 'SILBIDO', beatbox: 'BEATBOX', aplauso: 'APLAUSO', grillo: 'GRILLO', rana: 'RANA', ballena: 'BALLENA', pajaro: 'PÁJARO', abeja: 'ABEJA', metro: 'METRO', semaforo: 'SEMÁFORO', alarma: 'ALARMA', ascensor: 'ASCENSOR', lavadora: 'LAVADORA', teclado: 'TECLADO', reloj: 'RELOJ', braam: 'BRAAM', theremin: 'THEREMIN', timbal: 'TIMBAL', gramofono: 'GRAMÓFONO', cajamusica: 'CAJA MÚSICA', radio40: 'RADIO 40S', cinta60: 'CINTA 60S', disco70: 'DISCO 70S', gated80: 'CAJA 80S', modem90: 'MÓDEM 90S', campanagigante: 'CAMPANA XXL', coro: 'CORO DE MIL', cuerdainf: 'CUERDA ∞', alreves: 'AL REVÉS', tamborgigante: 'TAMBOR XXL', ktechno: 'K TECHNO', krumble: 'K RUMBLE', khouse: 'K HOUSE', kminimal: 'K MINIMAL', kclasico: 'K 909/808', kduro: 'K DURO', mandolina: 'MANDOLINA', fisarmonica: 'ACORDEÓN', tamburello: 'TAMBURELLO', zampogna: 'ZAMPOGNA', taiko: 'TAIKO', shakuhachi: 'SHAKUHACHI', cuica: 'CUÍCA', pingullo: 'PINGULLO', churo: 'CHURO', launeddas: 'LAUNEDDAS', tanpura: 'TANPURA', bansuri: 'BANSURI', dhol: 'DHOL', shamisen: 'SHAMISEN', surdo: 'SURDO', agogo: 'AGOGÓ', guacharaca: 'GUACHARACA', claves: 'CLAVES', timbales: 'TIMBALES', kora: 'KORA', talkingdrum: 'TAMBOR HABLA', erhu: 'ERHU', guzheng: 'GUZHENG', gamelan: 'GAMELÁN', bandoneon: 'BANDONEÓN', castanuelas: 'CASTAÑUELAS', flamenca: 'FLAMENCA', oud: 'OUD', darbuka: 'DARBUKA', ney: 'NEY', didgeridoo: 'DIDGERIDOO', tinwhistle: 'TIN WHISTLE', bodhran: 'BODHRÁN', tuvoz: 'TU VOZ', glitch: 'GLITCH', resorte: 'RESORTE', motosierra: 'MOTOSIERRA', alien: 'ALIEN', monstruo: 'MONSTRUO', burbuja: 'BURBUJAS', risa: 'RISA', telefono: 'TELÉFONO', ovni: 'OVNI', pelota: 'PELOTA', pato: 'PATO', cremallera: 'CIERRE', latigo: 'LÁTIGO', cohete: 'COHETE', tobogan: 'TOBOGÁN', achis: 'ACHÍS', lobo: 'LOBO', gato: 'GATO', perro: 'PERRO', vaca: 'VACA', gallo: 'GALLO', buho: 'BÚHO', delfin: 'DELFÍN', mosquito: 'MOSQUITO', cigarra: 'CIGARRA', elefante: 'ELEFANTE', mono: 'MONO', cuervo: 'CUERVO', murcielago: 'MURCIÉLAGO', volcan: 'VOLCÁN', terremoto: 'TERREMOTO', granizo: 'GRANIZO', cascada: 'CASCADA', hojas: 'HOJAS', cueva: 'CUEVA', geiser: 'GÉISER', claxon: 'CLAXON', tren: 'TREN', obra: 'OBRA', puerta: 'PUERTA', skate: 'SKATE', monedas: 'MONEDAS', spray: 'SPRAY', plastico: 'PLÁSTICO', globo: 'GLOBO', tenedor: 'DIAPASÓN', regla: 'REGLA', liga: 'LIGA', copa: 'COPA', botella: 'BOTELLA', corcho: 'CORCHO' , llorona: 'GUITARRA LLORA', surf: 'GUITARRA SURF', powerchord: 'POWER CHORD', palmmute: 'PALM MUTE', funkgtr: 'GUITARRA FUNK', skank: 'SKANK', slap: 'BAJO SLAP', bajo80: 'BAJO 80S', fretless: 'FRETLESS', dub: 'BAJO DUB', honky: 'PIANO CANTINA', rhodes: 'RHODES', saxo: 'SAXO', trompeta: 'TROMPETA', metales: 'METALES', armonica: 'ARMÓNICA', talkbox: 'TALKBOX', gfunk: 'LEAD G-FUNK', vozji: '¡JI!', vozgrito: 'GRITO ROCK', vozopera: 'ÓPERA', vozulula: 'AY AY AY', vozlamento: 'LAMENTO', vozscat: 'SCAT', vozcoro: 'CORO', vozyeah: '¡YEAH!' , clap808: 'CLAP 808', clapgrande: 'CLAP GRANDE', palmas: 'PALMAS', clapgate: 'CLAP GATE', clapseco: 'CLAP SECO', palmasflam: 'PALMAS FLAMENCAS', claptrap: 'CLAP TRAP', clapsnare: 'CLAP + CAJA' };
  const PRE = { kick: 'K', bajo: 'B', hat: 'H', perc: 'P', acorde: 'A', acido: 'X', stab: 'S', drone: 'D', bleep: 'E', ruido: 'R', voz: 'V', zap: 'Z', organo: 'G', reese: 'R', wobble: 'W', super: 'U', tr808: 'O', sirena: 'N', hoover: 'H', palmada: 'CL', rimshot: 'RM', cencerro: 'CB', shaker: 'SH', pandereta: 'PN', conga: 'CG', bongo: 'BG', tom: 'TM', crash: 'CR', ride: 'RD', snarebreak: 'SN', chasquido: 'CH', piano: 'PI', pad: 'JU', tr909: '9', dx7: 'DX', moog: 'MG', sh101: 'SH', prophet: 'PR', hammond: 'HM', clavinet: 'CV', vocoder: 'VC', speak: 'SP', arpegiador: 'AR', logdrum: 'LG', guira: 'GÜ', dembow: 'DB', guaracha: 'GC', cuerdas: 'CU', rave: 'RV', garage: 'GA', psy: 'PS', synthwave: 'SW', flauta: 'FL', footwork: 'FW', jungle: 'JG', baile: 'BF', hardstyle: 'HS', campana: 'CP', rondador: 'RD', quena: 'QN', bombo: 'BL', marimbae: 'MR', cununo: 'CN', guasa: 'GS', bocina: 'BC', sanjuanito: 'SJ', bomba: 'BM', marimba: 'MM', kalimba: 'KL', handpan: 'HP', steel: 'ST', tabla: 'TB', gong: 'GG', campanas: 'CT', maracas: 'MA', cajon: 'CJ', djembe: 'DJ', charango: 'CH', zampona: 'ZP', gaita: 'GT', sitar: 'SI', koto: 'KO', berimbau: 'BR', shepard: 'SH∞', risset: 'RS', fibonacci: 'FB', primos: 'PR', pi: 'π', fractal: 'FR', riser: '↑', bajada: '↓', impacto: 'IM', tapestop: 'TS', rewind: 'RW', laser: 'LZ', sub: 'SB', scratch: 'SC', airhorn: 'AH', grito: 'GR', ecomc: 'MC', vidrio: 'VD', madera: 'MD', metal: 'MT', goma: 'GO', piedra: 'PD', agua: 'AG', papel: 'PP', bambu: 'BB', gota: 'GT', lluvia: 'LL', viento: 'VI', trueno: 'TR', fuego: 'FG', hielo: 'HI', ola: 'OL', pulsar: 'PU', sputnik: 'SP', gravitacional: 'OG', jupiter: 'JU', geiger: 'GE', sonar: 'SO', morse: '·−', latido: 'LT', respiracion: 'RS', pisada: 'PS', silbido: 'SB', beatbox: 'BX', aplauso: 'AP', grillo: 'GR', rana: 'RN', ballena: 'BL', pajaro: 'PJ', abeja: 'AB', metro: 'MT', semaforo: 'SM', alarma: 'AL', ascensor: 'AS', lavadora: 'LV', teclado: 'TC', reloj: 'RJ', braam: 'BR', theremin: 'TH', timbal: 'TI', gramofono: 'GF', cajamusica: 'CM', radio40: '40', cinta60: '60', disco70: '70', gated80: '80', modem90: '90', campanagigante: 'C∞', coro: 'CO', cuerdainf: '∞', alreves: 'RV', tamborgigante: 'TX', ktechno: 'KT', krumble: 'KR', khouse: 'KH', kminimal: 'KM', kclasico: 'K9', kduro: 'KD', mandolina: 'MD', fisarmonica: 'AC', tamburello: 'TB', zampogna: 'ZG', taiko: 'TK', shakuhachi: 'SK', cuica: 'CU', pingullo: 'PI', churo: 'CH', launeddas: 'LA', tanpura: 'TA', bansuri: 'BA', dhol: 'DH', shamisen: 'SH', surdo: 'SU', agogo: 'AG', guacharaca: 'GU', claves: 'CL', timbales: 'TI', kora: 'KO', talkingdrum: 'TA', erhu: 'ER', guzheng: 'GU', gamelan: 'GA', bandoneon: 'BA', castanuelas: 'CA', flamenca: 'FL', oud: 'OU', darbuka: 'DA', ney: 'NE', didgeridoo: 'DI', tinwhistle: 'TI', bodhran: 'BO', tuvoz: 'TV', glitch: 'GL', resorte: 'RS', motosierra: 'MS', alien: 'AL', monstruo: 'MN', burbuja: 'BU', risa: 'JA', telefono: 'TL', ovni: 'OV', pelota: 'PE', pato: 'PA', cremallera: 'CI', latigo: 'LA', cohete: 'CO', tobogan: 'TO', achis: 'AC', lobo: 'LO', gato: 'GA', perro: 'PE', vaca: 'VA', gallo: 'GA', buho: 'BÚ', delfin: 'DE', mosquito: 'MO', cigarra: 'CI', elefante: 'EL', mono: 'MO', cuervo: 'CU', murcielago: 'MU', volcan: 'VO', terremoto: 'TE', granizo: 'GR', cascada: 'CA', hojas: 'HO', cueva: 'CU', geiser: 'GÉ', claxon: 'CL', tren: 'TR', obra: 'OB', puerta: 'PU', skate: 'SK', monedas: 'MO', spray: 'SP', plastico: 'PL', globo: 'GL', tenedor: 'DI', regla: 'RE', liga: 'LI', copa: 'CO', botella: 'BO', corcho: 'CO' , llorona: 'GU', surf: 'GU', powerchord: 'PO', palmmute: 'PA', funkgtr: 'GU', skank: 'SK', slap: 'BA', bajo80: 'BA', fretless: 'FR', dub: 'BA', honky: 'PI', rhodes: 'RH', saxo: 'SA', trompeta: 'TR', metales: 'ME', armonica: 'AR', talkbox: 'TA', gfunk: 'LE', vozji: 'JI', vozgrito: 'GR', vozopera: 'ÓP', vozulula: 'AY', vozlamento: 'LA', vozscat: 'SC', vozcoro: 'CO', vozyeah: 'YE' , clap808: 'C1', clapgrande: 'C2', palmas: 'C3', clapgate: 'C4', clapseco: 'C5', palmasflam: 'C6', claptrap: 'C7', clapsnare: 'C8' };
  const MIX = { kick: .9, bajo: .62, hat: .42, perc: .5, acorde: .45, acido: .75, stab: .5, drone: .42, bleep: .42, ruido: .4, voz: .45, zap: .45, organo: .62, reese: .58, wobble: .55, super: .42, tr808: .7, sirena: .32, hoover: .45, palmada: .55, rimshot: .45, cencerro: .4, shaker: .38, pandereta: .38, conga: .5, bongo: .45, tom: .5, crash: .35, ride: .32, snarebreak: .5, chasquido: .42, piano: .48, pad: .4, tr909: .45, dx7: .45, moog: .58, sh101: .55, prophet: .4, hammond: .42, clavinet: .45, vocoder: .42, speak: .4, arpegiador: .38, logdrum: 0.6, guira: 0.4, dembow: 0.5, guaracha: 0.58, cuerdas: 0.38, rave: 0.42, garage: 0.42, psy: 0.6, synthwave: 0.38, flauta: 0.4, footwork: 0.62, jungle: 0.5, baile: 0.38, hardstyle: 0.42, campana: 0.38, rondador: 0.4, quena: 0.4, bombo: 0.6, marimbae: 0.42, cununo: 0.5, guasa: 0.4, bocina: 0.4, sanjuanito: 0.4, bomba: 0.55, marimba: 0.42, kalimba: 0.4, handpan: 0.42, steel: 0.4, tabla: 0.5, gong: 0.35, campanas: 0.36, maracas: 0.36, cajon: 0.55, djembe: 0.52, charango: 0.38, zampona: 0.4, gaita: 0.4, sitar: 0.42, koto: 0.4, berimbau: 0.42, shepard: 0.34, risset: 0.45, fibonacci: 0.38, primos: 0.38, pi: 0.4, fractal: 0.34, riser: 0.34, bajada: 0.32, impacto: 0.42, tapestop: 0.38, rewind: 0.38, laser: 0.32, sub: 0.55, scratch: 0.4, airhorn: 0.3, grito: 0.36, ecomc: 0.32, vidrio: 0.36, madera: 0.42, metal: 0.36, goma: 0.4, piedra: 0.42, agua: 0.36, papel: 0.34, bambu: 0.4, gota: 0.38, lluvia: 0.32, viento: 0.3, trueno: 0.38, fuego: 0.3, hielo: 0.32, ola: 0.32, pulsar: 0.4, sputnik: 0.32, gravitacional: 0.34, jupiter: 0.3, geiger: 0.36, sonar: 0.36, morse: 0.34, latido: 0.55, respiracion: 0.3, pisada: 0.38, silbido: 0.34, beatbox: 0.5, aplauso: 0.42, grillo: 0.32, rana: 0.36, ballena: 0.32, pajaro: 0.32, abeja: 0.3, metro: 0.34, semaforo: 0.3, alarma: 0.26, ascensor: 0.32, lavadora: 0.3, teclado: 0.34, reloj: 0.34, braam: 0.4, theremin: 0.34, timbal: 0.42, gramofono: 0.36, cajamusica: 0.34, radio40: 0.38, cinta60: 0.36, disco70: 0.6, gated80: 0.48, modem90: 0.26, campanagigante: 0.36, coro: 0.34, cuerdainf: 0.32, alreves: 0.34, tamborgigante: 0.5, ktechno: 0.88, krumble: 0.86, khouse: 0.9, kminimal: 0.92, kclasico: 0.88, kduro: 0.78, mandolina: 0.38, fisarmonica: 0.36, tamburello: 0.42, zampogna: 0.36, taiko: 0.55, shakuhachi: 0.36, cuica: 0.38, pingullo: 0.36, churo: 0.36, launeddas: 0.36, tanpura: 0.36, bansuri: 0.36, dhol: 0.5, shamisen: 0.36, surdo: 0.55, agogo: 0.4, guacharaca: 0.4, claves: 0.4, timbales: 0.4, kora: 0.36, talkingdrum: 0.4, erhu: 0.36, guzheng: 0.36, gamelan: 0.36, bandoneon: 0.36, castanuelas: 0.4, flamenca: 0.36, oud: 0.36, darbuka: 0.4, ney: 0.36, didgeridoo: 0.4, tinwhistle: 0.36, bodhran: 0.4, tuvoz: 0.42, glitch: 0.42, resorte: 0.38, motosierra: 0.45, alien: 0.38, monstruo: 0.4, burbuja: 0.38, risa: 0.38, telefono: 0.38, ovni: 0.38, pelota: 0.45, pato: 0.38, cremallera: 0.42, latigo: 0.42, cohete: 0.38, tobogan: 0.38, achis: 0.42 , lobo: 0.36, gato: 0.38, perro: 0.42, vaca: 0.36, gallo: 0.36, buho: 0.38, delfin: 0.42, mosquito: 0.36, cigarra: 0.42, elefante: 0.36, mono: 0.36, cuervo: 0.36, murcielago: 0.42, volcan: 0.4, terremoto: 0.45, granizo: 0.42, cascada: 0.36, hojas: 0.42, cueva: 0.38, geiser: 0.36, claxon: 0.38, tren: 0.42, obra: 0.42, puerta: 0.36, skate: 0.42, monedas: 0.42, spray: 0.42, plastico: 0.42, globo: 0.38, tenedor: 0.38, regla: 0.38, liga: 0.38, copa: 0.38, botella: 0.38, corcho: 0.42 , llorona: 0.4, surf: 0.4, powerchord: 0.4, palmmute: 0.42, funkgtr: 0.4, skank: 0.4, slap: 0.42, bajo80: 0.5, fretless: 0.5, dub: 0.5, honky: 0.4, rhodes: 0.4, saxo: 0.4, trompeta: 0.4, metales: 0.4, armonica: 0.4, talkbox: 0.4, gfunk: 0.4, vozji: 0.36, vozgrito: 0.36, vozopera: 0.36, vozulula: 0.36, vozlamento: 0.36, vozscat: 0.36, vozcoro: 0.36, vozyeah: 0.36 , clap808: 0.52, clapgrande: 0.52, palmas: 0.52, clapgate: 0.52, clapseco: 0.52, palmasflam: 0.52, claptrap: 0.52, clapsnare: 0.52 };
  const V0 = { kick: 2, bajo: 3, hat: 0, perc: 0, acorde: 4, acido: 0, stab: 0, drone: 4, bleep: 0, ruido: 5, voz: 5, zap: 0, organo: 0, reese: 0, wobble: 0, super: 0, tr808: 0, sirena: 0, hoover: 0, palmada: 6, rimshot: 6, cencerro: 6, shaker: 6, pandereta: 6, conga: 6, bongo: 6, tom: 6, crash: 6, ride: 6, snarebreak: 6, chasquido: 6, piano: 0, pad: 0, tr909: 0, dx7: 0, moog: 0, sh101: 0, prophet: 0, hammond: 0, clavinet: 0, vocoder: 0, speak: 0, arpegiador: 0, logdrum: 0, guira: 0, dembow: 0, guaracha: 0, cuerdas: 0, rave: 0, garage: 0, psy: 0, synthwave: 0, flauta: 0, footwork: 0, jungle: 0, baile: 0, hardstyle: 0, campana: 0, rondador: 0, quena: 0, bombo: 0, marimbae: 0, cununo: 0, guasa: 0, bocina: 0, sanjuanito: 0, bomba: 0, marimba: 0, kalimba: 0, handpan: 0, steel: 0, tabla: 0, gong: 0, campanas: 0, maracas: 0, cajon: 0, djembe: 0, charango: 0, zampona: 0, gaita: 0, sitar: 0, koto: 0, berimbau: 0, shepard: 0, risset: 0, fibonacci: 0, primos: 0, pi: 0, fractal: 0, riser: 0, bajada: 0, impacto: 0, tapestop: 0, rewind: 0, laser: 0, sub: 0, scratch: 0, airhorn: 0, grito: 0, ecomc: 0, vidrio: 0, madera: 0, metal: 0, goma: 0, piedra: 0, agua: 0, papel: 0, bambu: 0, gota: 0, lluvia: 0, viento: 0, trueno: 0, fuego: 0, hielo: 0, ola: 0, pulsar: 0, sputnik: 0, gravitacional: 0, jupiter: 0, geiger: 0, sonar: 0, morse: 0, latido: 0, respiracion: 0, pisada: 0, silbido: 0, beatbox: 4, aplauso: 0, grillo: 0, rana: 0, ballena: 0, pajaro: 0, abeja: 0, metro: 0, semaforo: 0, alarma: 0, ascensor: 0, lavadora: 0, teclado: 0, reloj: 0, braam: 0, theremin: 0, timbal: 0, gramofono: 0, cajamusica: 0, radio40: 0, cinta60: 0, disco70: 0, gated80: 0, modem90: 0, campanagigante: 0, coro: 0, cuerdainf: 0, alreves: 0, tamborgigante: 0, ktechno: 0, krumble: 0, khouse: 0, kminimal: 0, kclasico: 0, kduro: 0, mandolina: 0, fisarmonica: 0, tamburello: 0, zampogna: 0, taiko: 0, shakuhachi: 0, cuica: 0, pingullo: 0, churo: 0, launeddas: 0, tanpura: 0, bansuri: 0, dhol: 0, shamisen: 0, surdo: 0, agogo: 0, guacharaca: 0, claves: 0, timbales: 0, kora: 0, talkingdrum: 0, erhu: 0, guzheng: 0, gamelan: 0, bandoneon: 0, castanuelas: 0, flamenca: 0, oud: 0, darbuka: 0, ney: 0, didgeridoo: 0, tinwhistle: 0, bodhran: 0, tuvoz: 0, glitch: 0, resorte: 0, motosierra: 0, alien: 0, monstruo: 0, burbuja: 0, risa: 0, telefono: 0, ovni: 0, pelota: 0, pato: 0, cremallera: 0, latigo: 0, cohete: 0, tobogan: 0, achis: 0 , lobo: 0, gato: 0, perro: 0, vaca: 0, gallo: 0, buho: 0, delfin: 0, mosquito: 0, cigarra: 0, elefante: 0, mono: 0, cuervo: 0, murcielago: 0, volcan: 0, terremoto: 0, granizo: 0, cascada: 0, hojas: 0, cueva: 0, geiser: 0, claxon: 0, tren: 0, obra: 0, puerta: 0, skate: 0, monedas: 0, spray: 0, plastico: 0, globo: 0, tenedor: 0, regla: 0, liga: 0, copa: 0, botella: 0, corcho: 0 , llorona: 0, surf: 0, powerchord: 0, palmmute: 0, funkgtr: 0, skank: 0, slap: 0, bajo80: 0, fretless: 0, dub: 0, honky: 0, rhodes: 0, saxo: 0, trompeta: 0, metales: 0, armonica: 0, talkbox: 0, gfunk: 0, vozji: 0, vozgrito: 0, vozopera: 0, vozulula: 0, vozlamento: 0, vozscat: 0, vozcoro: 0, vozyeah: 0 , clap808: 0, clapgrande: 0, palmas: 0, clapgate: 0, clapseco: 0, palmasflam: 0, claptrap: 0, clapsnare: 0 };
  const BASSPAT = ['off', 'sync', 'groove', 'roll'], ACIDPAT = ['d', 'e', 'a', 'b'];
  const DEF_ACID = { type: 'saw', sub: 0, res: .8, dec: .16, env: 2600, drive: 1.8, fold: 3, idx: 4, ratio: 2.5, mult: 2, gate: .55, pre: 1 };
  const DENS = { kick: .5, hat: .75, perc: .4, acorde: .25, stab: .3, drone: .3, bleep: .4, ruido: .14, voz: .2, zap: .3, organo: .35, reese: .2, wobble: .25, super: .45, tr808: .2, sirena: .07, hoover: .15, palmada: .2, rimshot: .25, cencerro: .3, shaker: .75, pandereta: .5, conga: .4, bongo: .45, tom: .2, crash: .07, ride: .5, snarebreak: .2, chasquido: .2, piano: .2, pad: .07, tr909: .5, dx7: .25, moog: .3, sh101: .45, prophet: .12, hammond: .2, clavinet: .45, vocoder: .1, speak: .12, arpegiador: .07, logdrum: 0.25, guira: 0.3, dembow: 0.25, guaracha: 0.3, cuerdas: 0.07, rave: 0.15, garage: 0.12, psy: 0.75, synthwave: 0.07, flauta: 0.12, footwork: 0.2, jungle: 0.12, baile: 0.1, hardstyle: 0.15, campana: 0.3, rondador: 0.12, quena: 0.1, bombo: 0.2, marimbae: 0.4, cununo: 0.3, guasa: 0.25, bocina: 0.05, sanjuanito: 0.12, bomba: 0.12, marimba: 0.35, kalimba: 0.3, handpan: 0.15, steel: 0.25, tabla: 0.35, gong: 0.04, campanas: 0.07, maracas: 0.4, cajon: 0.3, djembe: 0.3, charango: 0.1, zampona: 0.12, gaita: 0.15, sitar: 0.1, koto: 0.15, berimbau: 0.2, shepard: 0.07, risset: 0.07, fibonacci: 0.07, primos: 0.07, pi: 0.3, fractal: 0.07, riser: 0.07, bajada: 0.07, impacto: 0.07, tapestop: 0.07, rewind: 0.07, laser: 0.15, sub: 0.2, scratch: 0.1, airhorn: 0.07, grito: 0.1, ecomc: 0.07, vidrio: 0.2, madera: 0.4, metal: 0.12, goma: 0.15, piedra: 0.3, agua: 0.12, papel: 0.25, bambu: 0.35, gota: 0.25, lluvia: 0.07, viento: 0.07, trueno: 0.07, fuego: 0.07, hielo: 0.07, ola: 0.07, pulsar: 0.07, sputnik: 0.07, gravitacional: 0.07, jupiter: 0.07, geiger: 0.07, sonar: 0.12, morse: 0.07, latido: 0.15, respiracion: 0.07, pisada: 0.25, silbido: 0.15, beatbox: 0.15, aplauso: 0.15, grillo: 0.25, rana: 0.15, ballena: 0.07, pajaro: 0.15, abeja: 0.07, metro: 0.07, semaforo: 0.1, alarma: 0.07, ascensor: 0.07, lavadora: 0.07, teclado: 0.15, reloj: 0.15, braam: 0.07, theremin: 0.15, timbal: 0.07, gramofono: 0.15, cajamusica: 0.3, radio40: 0.1, cinta60: 0.07, disco70: 0.15, gated80: 0.12, modem90: 0.07, campanagigante: 0.07, coro: 0.07, cuerdainf: 0.07, alreves: 0.07, tamborgigante: 0.07, ktechno: 0.5, krumble: 0.5, khouse: 0.5, kminimal: 0.5, kclasico: 0.5, kduro: 0.5, mandolina: 0.15, fisarmonica: 0.12, tamburello: 0.4, zampogna: 0.1, taiko: 0.15, shakuhachi: 0.1, cuica: 0.2, pingullo: 0.1, churo: 0.07, launeddas: 0.1, tanpura: 0.07, bansuri: 0.1, dhol: 0.3, shamisen: 0.1, surdo: 0.15, agogo: 0.25, guacharaca: 0.3, claves: 0.25, timbales: 0.3, kora: 0.1, talkingdrum: 0.3, erhu: 0.1, guzheng: 0.1, gamelan: 0.1, bandoneon: 0.07, castanuelas: 0.3, flamenca: 0.07, oud: 0.1, darbuka: 0.3, ney: 0.1, didgeridoo: 0.07, tinwhistle: 0.1, bodhran: 0.3, tuvoz: 0.15, glitch: 0.15, resorte: 0.12, motosierra: 0.15, alien: 0.12, monstruo: 0.07, burbuja: 0.12, risa: 0.07, telefono: 0.12, ovni: 0.07, pelota: 0.07, pato: 0.12, cremallera: 0.25, latigo: 0.25, cohete: 0.07, tobogan: 0.12, achis: 0.07 , lobo: 0.05, gato: 0.1, perro: 0.2, vaca: 0.05, gallo: 0.05, buho: 0.1, delfin: 0.2, mosquito: 0.05, cigarra: 0.07, elefante: 0.05, mono: 0.05, cuervo: 0.05, murcielago: 0.2, volcan: 0.05, terremoto: 0.05, granizo: 0.07, cascada: 0.05, hojas: 0.1, cueva: 0.1, geiser: 0.05, claxon: 0.1, tren: 0.07, obra: 0.12, puerta: 0.05, skate: 0.07, monedas: 0.1, spray: 0.2, plastico: 0.2, globo: 0.1, tenedor: 0.1, regla: 0.1, liga: 0.1, copa: 0.1, botella: 0.1, corcho: 0.2 , llorona: 0.12, surf: 0.12, powerchord: 0.12, palmmute: 0.25, funkgtr: 0.15, skank: 0.25, slap: 0.25, bajo80: 0.2, fretless: 0.2, dub: 0.2, honky: 0.12, rhodes: 0.12, saxo: 0.12, trompeta: 0.12, metales: 0.1, armonica: 0.12, talkbox: 0.12, gfunk: 0.12, vozji: 0.05, vozgrito: 0.05, vozopera: 0.05, vozulula: 0.05, vozlamento: 0.05, vozscat: 0.05, vozcoro: 0.05, vozyeah: 0.05 , clap808: 0.2, clapgrande: 0.2, palmas: 0.2, clapgate: 0.2, clapseco: 0.2, palmasflam: 0.2, claptrap: 0.2, clapsnare: 0.2 }, ROT = { kick: 0, hat: 2, perc: 4, acorde: 0, stab: 2, drone: 0, bleep: 3, ruido: 0, voz: 6, zap: 7, organo: 3, reese: 0, wobble: 0, super: 0, tr808: 0, sirena: 4, hoover: 0, palmada: 4, rimshot: 3, cencerro: 1, shaker: 2, pandereta: 2, conga: 1, bongo: 3, tom: 6, crash: 0, ride: 2, snarebreak: 4, chasquido: 5, piano: 3, pad: 0, tr909: 2, dx7: 1, moog: 0, sh101: 0, prophet: 3, hammond: 6, clavinet: 1, vocoder: 0, speak: 4, arpegiador: 0, logdrum: 3, guira: 2, dembow: 3, guaracha: 2, cuerdas: 0, rave: 0, garage: 2, psy: 1, synthwave: 0, flauta: 5, footwork: 0, jungle: 0, baile: 6, hardstyle: 0, campana: 3, rondador: 5, quena: 6, bombo: 0, marimbae: 1, cununo: 2, guasa: 2, bocina: 0, sanjuanito: 0, bomba: 0, marimba: 3, kalimba: 1, handpan: 2, steel: 1, tabla: 1, gong: 0, campanas: 0, maracas: 2, cajon: 0, djembe: 2, charango: 0, zampona: 4, gaita: 6, sitar: 0, koto: 3, berimbau: 2, shepard: 0, risset: 0, fibonacci: 0, primos: 0, pi: 1, fractal: 0, riser: 0, bajada: 0, impacto: 0, tapestop: 12, rewind: 8, laser: 6, sub: 0, scratch: 4, airhorn: 0, grito: 4, ecomc: 12, vidrio: 3, madera: 1, metal: 0, goma: 6, piedra: 3, agua: 2, papel: 2, bambu: 1, gota: 5, lluvia: 0, viento: 0, trueno: 0, fuego: 0, hielo: 4, ola: 0, pulsar: 0, sputnik: 0, gravitacional: 0, jupiter: 0, geiger: 0, sonar: 2, morse: 0, latido: 0, respiracion: 0, pisada: 2, silbido: 5, beatbox: 4, aplauso: 4, grillo: 1, rana: 3, ballena: 0, pajaro: 6, abeja: 0, metro: 0, semaforo: 2, alarma: 0, ascensor: 8, lavadora: 0, teclado: 0, reloj: 0, braam: 0, theremin: 4, timbal: 12, gramofono: 3, cajamusica: 1, radio40: 6, cinta60: 0, disco70: 0, gated80: 4, modem90: 0, campanagigante: 0, coro: 0, cuerdainf: 0, alreves: 12, tamborgigante: 0, ktechno: 0, krumble: 0, khouse: 0, kminimal: 0, kclasico: 0, kduro: 0, mandolina: 3, fisarmonica: 2, tamburello: 2, zampogna: 0, taiko: 0, shakuhachi: 5, cuica: 3, pingullo: 3, churo: 0, launeddas: 3, tanpura: 0, bansuri: 3, dhol: 2, shamisen: 3, surdo: 4, agogo: 2, guacharaca: 2, claves: 3, timbales: 2, kora: 3, talkingdrum: 2, erhu: 3, guzheng: 3, gamelan: 3, bandoneon: 0, castanuelas: 2, flamenca: 0, oud: 3, darbuka: 2, ney: 3, didgeridoo: 0, tinwhistle: 3, bodhran: 2, tuvoz: 2, glitch: 2, resorte: 3, motosierra: 3, alien: 3, monstruo: 0, burbuja: 3, risa: 0, telefono: 3, ovni: 0, pelota: 3, pato: 3, cremallera: 6, latigo: 4, cohete: 0, tobogan: 3, achis: 12 , lobo: 0, gato: 3, perro: 2, vaca: 0, gallo: 0, buho: 3, delfin: 2, mosquito: 0, cigarra: 2, elefante: 0, mono: 0, cuervo: 0, murcielago: 2, volcan: 0, terremoto: 0, granizo: 2, cascada: 0, hojas: 2, cueva: 3, geiser: 0, claxon: 3, tren: 2, obra: 2, puerta: 0, skate: 2, monedas: 2, spray: 2, plastico: 2, globo: 3, tenedor: 3, regla: 3, liga: 3, copa: 3, botella: 3, corcho: 2 , llorona: 3, surf: 3, powerchord: 3, palmmute: 2, funkgtr: 3, skank: 4, slap: 2, bajo80: 0, fretless: 0, dub: 0, honky: 3, rhodes: 3, saxo: 3, trompeta: 3, metales: 3, armonica: 3, talkbox: 3, gfunk: 3, vozji: 0, vozgrito: 0, vozopera: 0, vozulula: 0, vozlamento: 0, vozscat: 0, vozcoro: 0, vozyeah: 0 , clap808: 4, clapgrande: 4, palmas: 4, clapgate: 4, clapseco: 4, palmasflam: 4, claptrap: 4, clapsnare: 4 }, PENT = [0, 3, 5, 7, 10, 12, 15];
  // el tamaño es el tiempo: [pasos del ciclo, lentitud, radio]
  const SZ = [[5, 1, 7], [7, 1, 8.5], [9, 1, 10], [12, 1, 11.5], [15, 1, 13], [16, 1, 14.5], [16, 2, 19], [16, 4, 24]];
  const KEY = 'lienzo-v2', MAXF = 20, MAXA = 3, MAXT = 240, MAXB = 24; // MAXF y MAXA cuentan por barrio (una canción); MAXT es todo el mapa
  let ENSET = false; // se está viendo el espacio SET
  const c01 = (v) => Math.max(0, Math.min(1, v)), num = (v, d) => (Number.isFinite(+v) ? +v : d);
  const cap = (o, n, pre) => { const k = Object.keys(o); if (k.length > n) for (const x of k) if (!pre || x.startsWith(pre)) delete o[x]; }; // límite de memoria para sesiones largas

  /* ---------- cerebro musical: escala, compás, acorde del momento, suelo ---------- */
  const SCm = [0, 2, 3, 5, 7, 8, 10], SCM = [0, 2, 4, 5, 7, 9, 11]; let SCALE = SCm; const NOTA = ['La m', 'Si°', 'Do', 'Re m', 'Mi m', 'Fa', 'Sol'], NONE = [];
  const semi = (d) => Math.floor(d / 7) * 12 + SCALE[((d % 7) + 7) % 7];
  const snapRel = (s) => { const o = Math.floor(s / 12), pc = ((s % 12) + 12) % 12; let bi = 0, bd = 99; for (let i = 0; i < 7; i++) { const q = Math.abs(SCm[i] - pc); if (q < bd) { bd = q; bi = i; } } return o * 7 + bi; };
  const mvSemi = (s, d) => semi(snapRel(s) + d) - semi(d);
  const full = (a) => a.concat([...Array(16).keys()].filter((i) => !a.includes(i)));
  const SUELOS = {
    minimal: { n: 'MINIMAL', bpm: 124, prog: [0, 0, 0, 0, 0, 0, 0, 0], sw: 0, pump: 1, ord: {} },
    lofi: { n: 'LO-FI HOUSE', bpm: 127, prog: [0, 0, -2, -2, 0, 0, -1, -1], sw: .16, pump: 1.15, ord: {} }, // casero, rebota: swing corto y acordes que se mueven
    oscuro: { n: 'DARK DISCO', bpm: 120, prog: [0, 0, 0, 0, -2, -2, 0, 0], sw: 0, pump: 1.25, ord: {} }, // lento, recto, oscuro: secuencias y cencerro
    groove: { n: 'MINIMAL GROOVE', bpm: 124, prog: [0, 0, 0, 0, 0, 0, -1, 0], sw: .2, pump: 1.05, ord: {} }, // minimal con swing: las semicorcheas pares llegan tarde, eso es el groove
    tech: { n: 'TECH', bpm: 125, prog: [0, 0, 0, 0, 0, 0, -2, -1], sw: .24, pump: 1.3, ord: { kick: full([0, 4, 8, 12, 14, 6, 10, 2]), hat: full([2, 6, 10, 14, 3, 11, 7, 15]), perc: full([4, 12, 15, 7, 10, 2]), stab: full([3, 6, 11, 14, 9, 1]), acorde: full([3, 11, 6, 14]), bleep: full([2, 5, 10, 13, 7, 15]), voz: full([6, 14, 3, 11]), zap: full([15, 7, 11, 3]) } },
    melodico: { n: 'MELÓDICO', bpm: 122, prog: [0, 0, -2, -2, 2, 2, -1, -1], sw: 0, pump: 1.15, ord: { kick: full([0, 4, 8, 12, 10, 14, 6, 2]), hat: full([2, 6, 10, 14, 4, 12, 0, 8]), perc: full([4, 12, 14, 7]), stab: full([0, 3, 6, 9, 12, 14]), acorde: full([0, 6, 12, 3, 10]), bleep: full([0, 3, 6, 8, 11, 14, 2, 10]), voz: full([8, 0, 12, 4]), zap: full([12, 4, 14, 6]) } },
    electro: { n: 'ELECTRO', bpm: 128, prog: [0, 0, 0, 0, -1, -1, 0, 0], sw: 0, pump: .8, ord: { kick: full([0, 6, 10, 3, 13, 8, 15, 11]), hat: full([0, 2, 4, 6, 8, 10, 12, 14, 3, 7, 11, 15]), perc: full([4, 12, 15, 9, 7, 1]), stab: full([2, 5, 8, 11, 14, 1]), acorde: full([0, 7, 10, 3]), bleep: full([0, 3, 6, 9, 12, 15, 2, 11]), voz: full([4, 12, 7, 15]), zap: full([7, 15, 3, 11]) } },
    techno: { n: 'TECHNO', bpm: 132, prog: [0, 0, 0, 0, 0, 0, 0, -1], sw: 0, pump: 1.45, ord: { kick: full([0, 4, 8, 12, 14, 10, 6, 2]), hat: full([2, 6, 10, 14, 1, 5, 9, 13]), perc: full([4, 12, 7, 15, 10]), stab: full([3, 11, 14, 6]), acorde: full([0, 8, 3, 11]), bleep: full([2, 7, 10, 15]), voz: full([12, 4]), zap: full([15, 7]) } },
    afro: { n: 'AFRO', bpm: 122, prog: [0, 0, -2, -2, 0, 0, -1, -1], sw: .18, pump: 1.1, ord: { kick: full([0, 4, 8, 12, 7, 15]), hat: full([2, 6, 10, 14, 3, 11, 5, 13]), perc: full([3, 6, 10, 13, 15, 8, 1]), stab: full([3, 10, 14, 7]), acorde: full([0, 6, 11]), bleep: full([3, 6, 10, 13]), voz: full([6, 14]), zap: full([13, 5]) } },
    amapiano: { n: 'AMAPIANO', bpm: 112, prog: [0, 0, -2, -2, 2, 2, -1, -1], sw: .22, pump: .85, ord: { kick: full([0, 4, 8, 12]), hat: full([2, 6, 10, 14, 1, 5, 9, 13]), perc: full([3, 7, 11, 14, 6, 15]), stab: full([0, 6, 10]), acorde: full([0, 7, 11, 4]), bleep: full([3, 8, 11, 14]), voz: full([10, 2]), zap: full([14, 6]) } },
    reggaeton: { n: 'REGGAETÓN', bpm: 95, prog: [0, 0, -2, -2, -3, -3, -1, -1], sw: 0, pump: .9, ord: { kick: full([0, 4, 8, 12]), hat: full([0, 2, 4, 6, 8, 10, 12, 14]), perc: full([3, 6, 11, 14]), stab: full([3, 6, 11, 14]), acorde: full([0, 6, 8, 14]), bleep: full([3, 6, 11, 14, 8]), voz: full([6, 14]), zap: full([14]) } },
    cumbia: { n: 'CUMBIA', bpm: 100, prog: [0, 0, -3, -3, -2, -2, 0, 0], sw: .08, pump: .9, ord: { kick: full([0, 8, 4, 12]), hat: full([2, 6, 10, 14, 3, 7, 11, 15]), perc: full([4, 12, 6, 14, 2, 10]), stab: full([2, 6, 10, 14]), acorde: full([2, 10, 6, 14]), bleep: full([0, 3, 6, 8, 11]), voz: full([4, 12]), zap: full([15, 7]) } },
    garage: { n: 'GARAGE', bpm: 132, prog: [0, 0, -2, -2, 2, 2, -1, -1], sw: .32, pump: 1.1, ord: { kick: full([0, 10, 7, 14]), hat: full([2, 6, 10, 14, 3, 11]), perc: full([4, 12, 15, 9]), stab: full([3, 6, 11, 14]), acorde: full([3, 11, 6, 14]), bleep: full([2, 5, 10, 13]), voz: full([7, 15]), zap: full([15]) } },
    dnb: { n: 'DNB', bpm: 172, prog: [0, 0, -2, -2, -3, -3, -1, -1], sw: 0, pump: 1.2, ord: { kick: full([0, 10, 7, 13]), hat: full([2, 6, 10, 14, 0, 4, 8, 12]), perc: full([4, 12, 15, 7]), stab: full([0, 6, 12]), acorde: full([0, 8]), bleep: full([3, 6, 11, 14]), voz: full([8]), zap: full([15]) } },
  };
  const BR = { maj: false, bar: 0, deg: 0, energy: 0, su: 'minimal', pend: null, bpm: 124, key: 0, keyPend: null };
  const TONOS = [['La', 0], ['Si♭', 1], ['Si', 2], ['Do', 3], ['Do♯', 4], ['Re', 5], ['Mi♭', 6], ['Mi', -5], ['Fa', -4], ['Fa♯', -3], ['Sol', -2], ['Sol♯', -1]], NOMBRES = ['La', 'Si♭', 'Si', 'Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯'];
  try { const k = +localStorage.getItem('lienzo-tono'); if (TONOS.some((t) => t[1] === k)) BR.key = k; } catch (e) {}
  try { if (localStorage.getItem('lienzo-modo') === 'M') { BR.maj = true; SCALE = SCM; } } catch (e) {} BR.majPend = null;
  const KR = () => Math.pow(2, BR.key / 12);
  const notaDe = (d) => { const dd = ((d % 7) + 7) % 7, n = NOMBRES[(((semi(dd) + BR.key) % 12) + 12) % 12]; return n + (BR.maj ? ([1, 2, 5].includes(dd) ? ' m' : dd === 6 ? '°' : '') : [0, 3, 4].includes(dd) ? ' m' : dd === 1 ? '°' : ''); };
  try { const s = localStorage.getItem('lienzo-suelo'); if (SUELOS[s]) BR.su = s; } catch (e) {}
  const SU = () => SUELOS[BR.su];
  const bpmCan = (b) => (b && b.bpm >= 60 && b.bpm <= 190 ? b.bpm : 0); // tempo propio de la canción (una traducida trae el suyo)
  const bpmMeta = () => { let b = null; try { b = BAR.length ? barrioCam() : null; } catch (e) {} return bpmCan(b) || SU().bpm || 124; };
  BR.bpm = SU().bpm || 124; BR.tk = Math.round(BR.bpm); setStep(60 / BR.bpm / 4);
  const degAt = (bar) => { const p = SU().prog; return p[((bar % p.length) + p.length) % p.length]; };
  const fdeg = (f) => (f.dz && f.dz.or && f.ty !== 'kick' ? 0 : BR.deg + (f.dz ? f.dz.lift : 0));

  /* ---------- orígenes: cada duende trae la escala y el ritmo de un lugar y una época ---------- */
  const ORG = [
    { k: 'japon', ab: 'JAP', n: 'JAPÓN', col: '#ff5d5d', sc: [0, 2, 3, 7, 8], rit: [0, 4, 6, 11, 14], sw: 0, sl: 0, fx: '' },
    { k: 'arabia', ab: 'ARA', n: 'ARABIA', col: '#ffb347', sc: [0, 1, 4, 5, 7, 8, 10], rit: [0, 2, 6, 8, 12, 14], sw: 0, sl: 1, fx: '' },
    { k: 'blues', ab: 'BLU', n: 'BLUES 60s', col: '#5aa0ff', sc: [0, 3, 5, 6, 7, 10], rit: [0, 3, 4, 7, 8, 11, 12, 15], sw: .6, sl: 1, fx: 'sucio(3)' },
    { k: 'india', ab: 'IND', n: 'INDIA', col: '#ff7ad9', sc: [0, 1, 4, 5, 7, 8, 11], rit: [0, 3, 4, 7, 8, 11, 14, 15], sw: 0, sl: 1, fx: '' },
    { k: 'cuba', ab: 'CUB', n: 'CUBA', col: '#ffe14d', sc: [0, 2, 3, 5, 7, 9, 10], rit: [0, 3, 6, 10, 12], sw: 0, sl: 0, fx: '' },
    { k: 'bali', ab: 'BAL', n: 'BALI', col: '#4fe0c0', sc: [0, 1, 3, 7, 8], rit: [0, 1, 3, 4, 6, 7, 9, 10, 12, 13, 15], sw: 0, sl: 0, fx: 'anillo(660)' },
    { k: 'africa', ab: 'AFR', n: 'ÁFRICA', col: '#ff8a3d', sc: [0, 3, 5, 7, 10], rit: [0, 3, 6, 7, 10, 13, 15], sw: .3, sl: 0, fx: '' },
    { k: 'andes', ab: 'AND', n: 'ANDES', col: '#b98cff', sc: [0, 3, 5, 7, 10], rit: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], sw: 0, sl: 0, fx: '' },
    { k: 'berlin', ab: 'BER', n: 'BERLÍN 70s', col: '#9fb4c7', sc: [0, 2, 3, 5, 7, 9, 10], rit: [0, 2, 4, 6, 8, 10, 12, 14], sw: 0, sl: 0, fx: 'fase(0.25)' },
    { k: 'detroit', ab: 'DET', n: 'DETROIT 80s', col: '#7dff8a', sc: [0, 3, 7, 10], rit: [2, 5, 8, 11, 14], sw: 0, sl: 0, fx: 'eco(0.4,3)' },
    { k: 'chicago', ab: 'CHI', n: 'CHICAGO 87', col: '#c6ff3d', sc: [0, 3, 7, 10, 12], rit: [0, 1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 15], sw: 0, sl: 1, fx: 'resuena(2)' },
    { k: 'futuro', ab: 'FUT', n: 'FUTURO', col: '#e6e6ff', sc: [0, 2, 4, 6, 8, 10], rit: [0, 3, 6, 10, 13], sw: 0, sl: 0, fx: 'pliegue(2)' },
  ];
  const ORGK = {}; for (const o of ORG) { o.rgb = [1, 3, 5].map((i) => parseInt(o.col.slice(i, i + 2), 16)); ORGK[o.k] = o; }
  const CONT = [0, 2, 1, 3, 2, 4, 3, 1, 0, 3, 2, 4, 1, 2, 0, 4], OMG = {};
  const oNote = (or, i) => 12 * Math.floor(i / or.sc.length) + or.sc[((i % or.sc.length) + or.sc.length) % or.sc.length];
  function oMerge(a, b) { const k = a.k + '+' + b.k; if (OMG[k]) return OMG[k]; const both = a.sc.filter((s) => b.sc.includes(s)); return (OMG[k] = { k, n: a.n + ' + ' + b.n, col: a.col, rgb: a.rgb, sc: both.length >= 3 ? both : a.sc, rit: [...new Set(a.rit.concat(b.rit))].sort((x, y) => x - y), sw: Math.max(a.sw, b.sw), sl: a.sl || b.sl, fx: [a.fx, b.fx].filter(Boolean).join('.') }); }
  const orOf = (f) => (f.dz && f.dz.or && f.ty !== 'kick' ? f.dz.or : null);
  const oRit = (or, ty) => (ty === 'acorde' || ty === 'stab' || ty === 'voz' ? or.rit.filter((s, q) => q % 2 === 0) : or.rit);
  function oAcid(or) { if (or.ap) return or.ap; const a = Array(16).fill(0); or.rit.forEach((s, q) => { a[s] = [oNote(or, CONT[q % 16]), q % 3 === 0 ? 1 : 0, or.sl && q % 2 === 1 ? 1 : 0]; }); return (or.ap = a); }
  function oBass(or) { const key = 'o:' + or.k; if (!PAT[key]) { const st = or.rit.slice(0, 6); PAT[key] = st.map((s, q) => [s, Math.max(1, Math.min(2, (q + 1 < st.length ? st[q + 1] : 16) - s)), q % 3 === 2 ? oNote(or, 2) : q % 4 === 3 ? oNote(or, or.sc.length - 1) - 12 : 0, 1]); } return key; }

  /* ---------- duendes: no suenan; su presencia cambia lo que tienen cerca ---------- */
  const DCH = {
    alegre: { n: 'ALEGRE', col: '#ffd23f', rgb: [255, 210, 63], sp: 48, stay: [4, 6, 8], gusto: { hat: 3, perc: 3, bleep: 3, stab: 2.5, acorde: 2, voz: 1.5, zap: 1.5, bajo: 1.2, acido: 1.2, drone: 1, kick: .6 } },
    melanc: { n: 'MELANCÓLICO', col: '#6f9bff', rgb: [111, 155, 255], sp: 18, stay: [8, 10, 12], gusto: { drone: 3, acorde: 3, bajo: 2.5, voz: 2.5, acido: 1.5, stab: 1.2, bleep: 1, hat: .6, perc: .6, zap: .6, kick: .5 } },
    nervio: { n: 'NERVIOSO', col: '#ff4d6d', rgb: [255, 77, 109], sp: 90, stay: [2, 2, 3], gusto: { perc: 3, zap: 3, hat: 2.5, acido: 2.5, stab: 2, bleep: 2, kick: 1, bajo: 1, voz: 1, acorde: .7, drone: .5 } },
    sonador: { n: 'SOÑADOR', col: '#7ce0c3', rgb: [124, 224, 195], sp: 26, stay: [6, 8, 6], gusto: { acorde: 3, bleep: 2.5, voz: 2.5, drone: 2.5, stab: 2, acido: 1.5, hat: 1, bajo: 1, perc: .8, zap: .8, kick: .5 } },
  };
  const CHK = Object.keys(DCH), MAXD = 4, AMIGOS = { 'alegre|sonador': 1, 'alegre|nervio': 1, 'melanc|sonador': 1 }, amigo = (a, b) => a === b || !!AMIGOS[[a, b].sort().join('|')];
  const DUX = { hat: 3, perc: 2, stab: 2, bleep: 3, zap: 1, voz: 1, acorde: 1 }, ALEG = [14, 6, 10, 3, 11, 7, 15, 2, 13, 5, 9, 1];
  let DU = [], duQ = [], barQ = [], dsel = null, meetQ = [];
  const mkDu = (ch, x, y, vol = 1, or = 'japon') => ({ vol, or: ORGK[or] ? or : 'japon', id: 'du' + Math.random().toString(36).slice(2, 7), ch, x, y, tg: null, stay: 0, hold: 0, seen: {}, tr: [], grab: false, n: 0, arr: false, tt: 0, lt: performance.now() / 1000 + 4 });
  try { const s = JSON.parse(localStorage.getItem('lienzo-duendes') || '[]'); if (Array.isArray(s)) DU = s.filter((d) => d && DCH[d.ch]).slice(0, MAXD).map((d) => mkDu(d.ch, Math.max(0, Math.min(1, +d.x || .5)), Math.max(0, Math.min(1, +d.y || .5)), Math.max(.5, Math.min(1.5, +d.vol || 1)), d.or)); } catch (e) {}
  const DUON = false; if (!DUON) DU = [];
  const saveDu = () => { if (!DUON) return; try { localStorage.setItem('lienzo-duendes', JSON.stringify(DU.map(({ ch, x, y, vol, or }) => ({ ch, x, y, vol, or })))); } catch (e) {} };

  /* ---------- figuras: puede haber varias del mismo tipo ---------- */
  function tzNotes(pts) { // la forma del trazo es la melodía: donde empieza = cuándo entra, lo largo = cuántas notas, la altura = la nota
    const n = new Array(16).fill(null), pp = new Array(16).fill(null), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1], k = Math.max(2, Math.min(16, Math.round(L * 16))), s0 = Math.max(0, Math.min(15, Math.floor(pts[0][0] * 16)));
    for (let q = 0; q < k; q++) { const t = L * q / (k - 1); let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const u = cum[i] > cum[i - 1] ? (t - cum[i - 1]) / (cum[i] - cum[i - 1]) : 0, x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, st = (s0 + q) % 16; n[st] = Math.round((1 - Math.max(0, Math.min(1, y))) * 14) - 4; pp[st] = [x, y]; }
    n.pp = pp; return n;
  }
  const tzLoad = (t) => (Array.isArray(t) && t.length >= 2 ? (() => { const pts = t.slice(0, 200).filter((p) => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1])).map((p) => [Math.max(0, Math.min(1, +p[0])), Math.max(0, Math.min(1, +p[1]))]); return pts.length >= 2 ? { pts, n: tzNotes(pts) } : null; })() : null);
  const tzSave = (f) => (f.tz ? f.tz.pts.map((p) => [+p[0].toFixed(3), +p[1].toFixed(3)]) : undefined);
  function edLoad(e) { if (!e || typeof e !== 'object' || !e.rows || typeof e.rows !== 'object') return null; const rows = {}; for (const v of Object.keys(e.rows).slice(0, 8)) { const r = e.rows[v], o = {}; if (r && typeof r === 'object') for (const s of Object.keys(r)) { const k = +s; if (k >= 0 && k < 64) { if (r[s] === 0 || r[s] === 1) o[k] = r[s]; else { const d = pasoOk(r[s]); if (d) o[k] = d; } } } if (Object.keys(o).length) rows[+v] = o; } return Object.keys(rows).length || e.all ? Object.assign({ rows, all: !!e.all }, e.al ? { al: 1 } : {}, e.fin === 1 || e.fin === 2 ? { fin: e.fin } : {}) : null; }
  const edSave = (f) => (f.ed ? { rows: f.ed.rows, all: !!f.ed.all } : undefined);
  /* paso con detalle: v = fuerza 0.1–1 · n = nota exacta en semitonos desde el tono (−36…36) · t = corrimiento en fracción de paso (−0.45…0.45) */
  function pasoOk(d) { if (!d || typeof d !== 'object') return null; const o = {}; if (isFinite(d.v)) o.v = Math.max(.1, Math.min(1, +d.v)); if (isFinite(d.n)) o.n = Math.max(-36, Math.min(36, Math.round(+d.n))); if (isFinite(d.t)) o.t = Math.max(-.45, Math.min(.45, +d.t)); return Object.keys(o).length ? o : 1; }
  const pasoDe = (f, g) => { if (!f.ed) return null; const r = f.ed.rows[fila(f, g)], w = r && r[st(f, g)]; return w && typeof w === 'object' ? w : null; };
  let F = [], uid = 0; const sel = new Set();
  const mk = (ty, x, y, v, s, r, vol = 1) => ({ id: ty + '_' + (uid++) + Math.random().toString(36).slice(2, 6), k: 'k' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 7), ty, x, y, v, s, r, vol, au: null, sd: (Math.random() * 1e9) | 0 });
  const kOk = (k) => (typeof k === 'string' && /^[a-z0-9:_-]{2,40}$/i.test(k) ? k : null); // identidad de la figura: la misma en todas las escenas
  const smpOk = (s) => (typeof s === 'string' && /^s[a-z0-9]{1,14}$/.test(s) ? s : undefined), stOk = (v) => (Number.isFinite(+v) ? Math.max(-6, Math.min(6, Math.round(+v))) : 0), smpK = (f) => (f && f.ty === 'tuvoz' && f.smp ? '#' + f.smp + (f.st ? '^' + f.st : '') : '');
  const sdOk = (v) => (Number.isFinite(v) ? v | 0 : (Math.random() * 1e9) | 0), sk = (f) => (f.sd != null ? 's' + f.sd : f.id);
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (Array.isArray(s)) F = s.filter((f) => f && TY.includes(f.ty)).slice(0, MAXT).map((f) => Object.assign(mk(f.ty, c01(num(f.x, .5)), c01(num(f.y, .5)), ((num(f.v, 0) | 0) % 20 + 20) % 20, Math.max(0, Math.min(7, num(f.s, 5) | 0)), num(f.r, 0) | 0, Math.max(.2, Math.min(2, num(f.vol, 1)))), { fx: typeof f.fx === 'string' ? f.fx.slice(0, 120) : '', mu: !!f.mu, col: colOk(f.col), fr: [1, 2, 4, 8].includes(f.fr) ? f.fr : 1, tz: tzLoad(f.tz), ed: edLoad(f.ed), sd: sdOk(f.sd), smp: smpOk(f.smp), st: stOk(f.st) }, kOk(f.k) ? { k: f.k } : {}));
  } catch (e) {}
  if (!F.length) F = [mk('kick', .28, .56, 2, 5, 0), mk('bajo', .42, .76, 3, 5, 0), mk('hat', .72, .32, 0, 5, 0), mk('acido', .62, .52, 0, 5, 0)];
  const save = () => { GUARD_ST.t = Date.now(); try { escSyncPronto(); } catch (e) {} try { histMarca(); } catch (e) {} try { localStorage.setItem(KEY, JSON.stringify(F.map((f) => ({ k: f.k, ty: f.ty, x: f.x, y: f.y, v: f.v, s: f.s, r: f.r, vol: f.vol, fx: f.fx || '', mu: !!f.mu, col: f.col || null, fr: f.fr || 1, tz: tzSave(f), ed: edSave(f), sd: f.sd, smp: f.smp, st: f.st || undefined })))); } catch (e) { try { guardaFalla(); } catch (er) {} } try { lzAuto(); } catch (e) {} };
  const idOf = (f) => PRE[f.ty] + String(f.v + 1).padStart(2, '0');
  const lvl = (f) => Math.max(0, Math.min(3, Math.floor((1 - loc(f)[1]) * 4)));
  const szi = (f) => (f.ty === 'bajo' ? Math.min(5, f.s) : f.s);
  const len = (f) => SZ[szi(f)][0], slow = (f) => SZ[szi(f)][1], rad = (f) => 4 + 6 * f.vol, // el tamaño es el volumen
        rot = (f) => ((f.r % len(f)) + len(f)) % len(f);
  const st = (f, g) => (g % slow(f) ? -1 : (g / slow(f)) % len(f));
  const samp = (f) => f.ty !== 'bajo' && f.ty !== 'acido';
  const kOf = (f) => Math.max(1, Math.round((1 - loc(f)[1]) * DENS[f.ty] * len(f)));
  const sig = (f) => (samp(f) ? kOf(f) : lvl(f)) + '.' + len(f) + '.' + rot(f) + '.' + BR.su + (f.dz && f.dz.or ? '.' + f.dz.or.k : '');
  const EU = {};
  function stepsOf0(f) { const og = f.dz && f.dz.or && f.ty !== 'kick' && f.ty !== 'drone' ? f.dz.or : null; if (og) { const n = len(f), r = rot(f), key = 'o' + og.k + f.ty + n + '.' + r; if (!EU[key]) EU[key] = [...new Set(oRit(og, f.ty).filter((q) => q < n).map((q) => (q + r) % n))].sort((a, b) => a - b); return EU[key]; } const n = len(f), k = kOf(f), od = SU().ord[kty(f.ty)], r = (od ? 0 : ROT[f.ty]) + rot(f), key = (od ? BR.su + f.ty : '') + k + '.' + n + '.' + r; if (!EU[key]) { const s = new Set(); if (od) od.filter((q) => q < n).slice(0, k).forEach((q) => s.add((q + r) % n)); else for (let i = 0; i < k; i++) s.add((Math.floor(i * n / k) + r) % n); EU[key] = [...s].sort((a, b) => a - b); } return EU[key]; }
  const XR = [0, 8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]; let XN = 0;
  function stepsOf(f) {
    const s = stepsOf0(f), u = RU[f.id]; if (!u || u.k !== 'cruz') return s;
    const os = stepsOf0(u.o), n = len(f), key = 'x' + n + ':' + s.join(',') + '|' + os.join(','); if (EU[key]) return EU[key];
    if (++XN > 400) { for (const k in EU) if (k[0] === 'x') delete EU[k]; XN = 0; }
    const on = new Set(os.map((q) => q % n)); let best = 0, bo = 1e9; for (const r0 of XR) { const r = Math.round(r0 * n / 16); if (r < 0 || r >= n) continue; let ov = 0; for (const q of s) if (on.has((q + r) % n)) ov++; if (ov < bo) { bo = ov; best = r; } if (!ov) break; }
    return (EU[key] = [...new Set(s.map((q) => (q + best) % n))].sort((a, b) => a - b));
  }
  const acc = (f, s) => { if (f.dz && f.dz.or && f.ty !== 'kick' && f.ty !== 'drone') return stepsOf(f).indexOf(s) % 3 === 0 ? 1 : .6; const od = SU().ord[kty(f.ty)]; if (od) { const n = len(f), i = od.indexOf((((s - rot(f)) % n) + n) % n); return i >= 0 && i < 4 ? 1 : .6; } return (s - ROT[f.ty] - rot(f) + 64) % 4 === 0 ? 1 : .6; };

  /* ---------- geometría y encuentros ---------- */
  let VJON = false;
  for (const el of [document.documentElement, document.body, document.querySelector('.app')]) if (el) el.addEventListener('scroll', () => { if (el.scrollLeft || el.scrollTop) { el.scrollLeft = 0; el.scrollTop = 0; } }); // nada debe correr la pantalla
  const cv = $('cv'), g2 = cv.getContext('2d'); let W = 0, H = 0, A = { x: 0, y: 0, w: 1, h: 1 }, R = 100, S = 1, OX = 0, OY = 0, RW = 0, RH = 0, DPR = 1, WL = null;
  const g2Mundo = () => g2.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY);
  let MAPA = null, CAM = { x: null, y: null, s: null, fit: true }, Sfit = 1, camT = 0, camL = 0;
  try { const q = JSON.parse(localStorage.getItem('lienzo-mapa') || 'null'); if (q && q.w >= 100 && q.h >= 100 && q.w <= 5000 && q.h <= 5000) MAPA = q; const c = JSON.parse(localStorage.getItem('lienzo-cam') || 'null'); if (c && MAPA) CAM = Object.assign(CAM, c); } catch (e) {}
  const mapaGuarda = () => { try { localStorage.setItem('lienzo-mapa', JSON.stringify(MAPA)); } catch (e) {} };
  const camGuarda = () => { try { localStorage.setItem('lienzo-cam', JSON.stringify(CAM)); } catch (e) {} };
  function camAplica() { // tamaño y lugar de la ventana sobre el mapa; el sonido nunca depende de esto
    Sfit = Math.min(RW / W, RH / H); const smax = Math.max(Sfit * 4, 2.5);
    if (CAM.fit || CAM.s == null) { S = Sfit; CAM.x = W / 2; CAM.y = H / 2; } else S = Math.max(Sfit, Math.min(smax, CAM.s));
    CAM.s = S; if (S <= Sfit * 1.002) CAM.fit = true;
    const hw = RW / (2 * S), hh = RH / (2 * S); if (CAM.x == null) CAM.x = W / 2; if (CAM.y == null) CAM.y = H / 2;
    CAM.x = W * S <= RW + .5 ? W / 2 : Math.max(hw, Math.min(W - hw, CAM.x)); CAM.y = H * S <= RH + .5 ? H / 2 : Math.max(hh, Math.min(H - hh, CAM.y));
    OX = RW / 2 - CAM.x * S; OY = RH / 2 - CAM.y * S; g2Mundo();
  }
  function camCambio() { try { navPinta(); } catch (e) {} clearTimeout(camT); camT = setTimeout(camGuarda, 400); const t = performance.now(); if (OIDO !== 'todo' && t - camL > 45) { camL = t; liveParams(); } }
  function camZoom(k, sx, sy) { const wx = (sx - OX) / S, wy = (sy - OY) / S, smax = Math.max(Sfit * 4, 2.5), s2 = Math.max(Sfit, Math.min(smax, S * k)); CAM.fit = s2 <= Sfit * 1.002; CAM.s = s2; CAM.x = wx - (sx - RW / 2) / s2; CAM.y = wy - (sy - RH / 2) / s2; camAplica(); camCambio(); }
  function camMueve(dx, dy) { CAM.fit = false; CAM.s = S; CAM.x -= dx / S; CAM.y -= dy / S; camAplica(); camCambio(); }
  function verTodo(on) { if (on === undefined) on = !CAM.fit; if (on) CAM.fit = true; else { CAM.fit = false; CAM.s = Math.max(Sfit, 1); } camAplica(); camCambio(); }
  function resize() { // el mapa (donde viven las figuras y el sonido) queda fijo; la pantalla lo muestra entero o una parte
    const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1); RW = r.width; RH = r.height; DPR = dpr;
    cv.width = Math.round(RW * dpr); cv.height = Math.round(RH * dpr); if (RW < 40 || RH < 40) { g2.setTransform(dpr, 0, 0, dpr, 0, 0); if (!WL) { W = RW; H = RH; } else return; }
    else { if (MAPA) WL = { w: MAPA.w, h: MAPA.h }; else if (!WL || performance.now() < 2500 || (!VJON && Math.abs(Math.log((RW / RH) / (WL.w / WL.h))) > .45)) WL = { w: RW, h: RH }; W = WL.w; H = WL.h; camAplica(); }
    const padX = Math.max(26, W * .06), padY = 26; A = { x: padX, y: padY, w: W - padX * 2, h: H - padY * 2 }; R = MAPA && MAPA.r ? MAPA.r : Math.min(A.w, A.h) * .24;
  }
  setTimeout(() => { if (!MAPA && WL && W > 100 && H > 100) { MAPA = { w: Math.round(W), h: Math.round(H), r: +R.toFixed(2) }; mapaGuarda(); } }, 2700); // desde aquí el mapa queda fijo: girar o cambiar la ventana ya no cambia el sonido
  const px = (f) => [A.x + f.x * A.w, A.y + f.y * A.h];
  let PR = {}, NB = {}, EAT = {}, rel = [], RU = {}; const WV = {};
  /* ---------- reglas de cruce por familia: al acercarse, cada familia reacciona distinto ---------- */
  const FPER = new Set(['clap808', 'clapgrande', 'palmas', 'clapgate', 'clapseco', 'palmasflam', 'claptrap', 'clapsnare', 'palmmute', 'slap', 'perro', 'delfin', 'cigarra', 'murcielago', 'granizo', 'hojas', 'tren', 'obra', 'skate', 'monedas', 'spray', 'plastico', 'corcho', 'glitch', 'pelota', 'cremallera', 'latigo', 'achis', 'dhol', 'surdo', 'agogo', 'guacharaca', 'claves', 'timbales', 'talkingdrum', 'castanuelas', 'darbuka', 'bodhran', 'tamburello', 'taiko', 'cuica', 'hat', 'perc', 'palmada', 'rimshot', 'cencerro', 'shaker', 'pandereta', 'conga', 'bongo', 'tom', 'crash', 'ride', 'snarebreak', 'chasquido', 'tr909', 'guira', 'dembow', 'jungle', 'campana', 'bombo', 'cununo', 'guasa', 'bomba', 'tabla', 'maracas', 'cajon', 'djembe', 'risset', 'primos', 'madera', 'piedra', 'papel', 'pulsar', 'geiger', 'morse', 'latido', 'pisada', 'beatbox', 'aplauso', 'grillo', 'rana', 'semaforo', 'teclado', 'reloj', 'timbal', 'gated80', 'tamborgigante']),
    FBAJ = new Set(['bajo80', 'fretless', 'dub', 'motosierra', 'reese', 'wobble', 'tr808', 'moog', 'sh101', 'logdrum', 'guaracha', 'psy', 'footwork', 'organo', 'sub', 'disco70']),
    FACO = new Set(['powerchord', 'funkgtr', 'skank', 'honky', 'rhodes', 'metales', 'tanpura', 'bandoneon', 'flamenca', 'fisarmonica', 'acorde', 'stab', 'piano', 'pad', 'prophet', 'hammond', 'vocoder', 'arpegiador', 'cuerdas', 'rave', 'garage', 'synthwave', 'sanjuanito', 'charango', 'hielo', 'radio40', 'cinta60', 'coro']),
    FMEL = new Set(['llorona', 'surf', 'saxo', 'trompeta', 'armonica', 'talkbox', 'gfunk', 'gato', 'buho', 'cueva', 'claxon', 'globo', 'tenedor', 'regla', 'liga', 'copa', 'botella', 'resorte', 'alien', 'burbuja', 'telefono', 'pato', 'tobogan', 'tuvoz', 'pingullo', 'launeddas', 'bansuri', 'shamisen', 'kora', 'erhu', 'guzheng', 'gamelan', 'oud', 'ney', 'tinwhistle', 'mandolina', 'zampogna', 'shakuhachi', 'bleep', 'dx7', 'clavinet', 'flauta', 'hardstyle', 'baile', 'super', 'hoover', 'sirena', 'voz', 'speak', 'rondador', 'quena', 'marimbae', 'bocina', 'marimba', 'kalimba', 'handpan', 'steel', 'campanas', 'zampona', 'gaita', 'sitar', 'koto', 'berimbau', 'fibonacci', 'pi', 'vidrio', 'metal', 'goma', 'bambu', 'gota', 'sputnik', 'sonar', 'silbido', 'pajaro', 'ballena', 'theremin', 'ascensor', 'gramofono', 'cajamusica', 'alreves']),
    FAND = new Set(['pingullo', 'churo', 'launeddas', 'tanpura', 'bansuri', 'dhol', 'shamisen', 'surdo', 'agogo', 'guacharaca', 'claves', 'timbales', 'kora', 'talkingdrum', 'erhu', 'guzheng', 'gamelan', 'bandoneon', 'castanuelas', 'flamenca', 'oud', 'darbuka', 'ney', 'didgeridoo', 'tinwhistle', 'bodhran', 'mandolina', 'fisarmonica', 'tamburello', 'zampogna', 'taiko', 'shakuhachi', 'cuica', 'rondador', 'quena', 'bombo', 'marimbae', 'cununo', 'guasa', 'bocina', 'sanjuanito', 'bomba', 'marimba', 'kalimba', 'handpan', 'steel', 'tabla', 'gong', 'campanas', 'maracas', 'cajon', 'djembe', 'charango', 'zampona', 'gaita', 'sitar', 'koto', 'berimbau']),
    FMAQ = new Set(['tr909', 'tr808', 'dx7', 'moog', 'sh101', 'prophet', 'hammond', 'clavinet', 'vocoder', 'speak', 'arpegiador', 'piano', 'pad', 'acido']);
  const LOWOK = new Set(['bajo80', 'fretless', 'dub', 'slap', 'powerchord', 'palmmute', 'terremoto', 'volcan', 'vaca', 'elefante', 'motosierra', 'monstruo', 'pelota', 'surdo', 'dhol', 'didgeridoo', 'churo', 'tanpura', 'darbuka', 'bodhran', 'talkingdrum', 'taiko', 'bajo', 'acido', 'drone', 'tr808', 'reese', 'wobble', 'moog', 'sh101', 'logdrum', 'guaracha', 'psy', 'footwork', 'organo', 'sub', 'disco70', 'tamborgigante', 'bombo', 'bomba', 'latido', 'timbal', 'impacto', 'trueno', 'braam', 'campanagigante', 'cajon', 'djembe', 'tom', 'gong', 'ballena']); // pueden tener graves
  const conTono = (ty) => !KICKS.has(ty) && !FPER.has(ty) && !['riser', 'bajada', 'impacto', 'rewind', 'scratch', 'grito', 'ecomc', 'laser', 'airhorn', 'zap', 'ruido'].includes(ty);
  const famPad = (f) => (KICKS.has(f.ty) ? 'k' : FPER.has(f.ty) ? 'p' : FBAJ.has(f.ty) || f.ty === 'bajo' || f.ty === 'acido' ? 'b' : 'm');
  const calla = (f) => LIVE.fm[famPad(f)] || (LIVE.solo && famPad(f) !== LIVE.solo) || (LIVE.cut && !KICKS.has(f.ty)) || (LIVE.bajon && (KICKS.has(f.ty) || FPER.has(f.ty) || FBAJ.has(f.ty) || f.ty === 'bajo' || f.ty === 'acido')); // corte: solo kicks; bajón: sin kicks, bajos ni percusión
  const famOf = (ty) => (FPER.has(ty) ? 'per' : FBAJ.has(ty) ? 'baj' : FACO.has(ty) ? 'aco' : FMEL.has(ty) ? 'mel' : '');
  function regla(f, o) {
    const a = famOf(f.ty), b = famOf(o.ty), lo = f.id < o.id;
    if (FAND.has(f.ty) && FMAQ.has(o.ty)) return 'elec'; // máquina + mundo: el instrumento se electrifica
    if ((a === 'per' && b === 'per') || (a === 'aco' && b === 'aco')) return lo ? 'fijo' : 'cruz'; // ritmo cruzado: uno se corre a los huecos del otro
    if (a === 'baj' && b === 'baj') return 'turno'; // se turnan por compás para no empastar
    if (a === 'mel' && b === 'mel') return 'resp'; // pregunta y respuesta: medio compás cada una
    if (a === 'mel' && b === 'aco') return 'sigue'; // la melodía toca notas del acorde
    if (a === 'baj' && b === 'aco') return 'raiz'; // el bajo pisa la raíz y la quinta del acorde
    return '';
  }
  function reglas() {
    RU = {};
    for (const f of F) { if (f.in || f.mu) continue; let bm = .3, best = null; for (const n of nb(f)) { if (n.p.m <= bm || n.o.mu) continue; const k = regla(f, n.o); if (k) { bm = n.p.m; best = { k, o: n.o, par: f.id < n.o.id ? 0 : 1 }; } } if (best) RU[f.id] = best; }
  }
  const pareja = (f, o) => (RU[f.id] && RU[f.id].o === o) || (RU[o.id] && RU[o.id].o === f);
  const descansa = (f, g) => { const u = RU[f.id]; return !!u && ((u.k === 'turno' && Math.floor(g / 16) % 2 !== u.par) || (u.k === 'resp' && ((g % 16) < 8 ? 0 : 1) !== u.par)); };
  function notaRegla(f, pn) {
    const u = RU[f.id]; if (!u || (u.k !== 'sigue' && u.k !== 'raiz')) return null;
    const ints = u.k === 'raiz' ? [0, 7] : ((BANK[u.o.ty] && BANK[u.o.ty][u.o.v] && BANK[u.o.ty][u.o.v][1].ints) || [0, 3, 7]); let best = 0, bd = 1e9;
    for (const s of ints) for (let o = -24; o <= 24; o += 12) { const d = Math.abs(s + o - pn); if (d < bd) { bd = d; best = s + o; } } return best;
  }
  function computeK() {
    PR = {}; NB = {}; EAT = {};
    for (const f of F) { NB[f.id] = []; if (f.in) { const h = F.find((q) => q.id === f.in); if (h && !h.in) { f.x = h.x; f.y = h.y; (EAT[h.id] = EAT[h.id] || []).push(f); } else f.in = null; } } // la comida viaja dentro de quien se la comió
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
      const a = F[i], b = F[j]; if (a.in || b.in || a.mu || b.mu || crudoF(a) || crudoF(b)) continue; const [x1, y1] = px(a), [x2, y2] = px(b), d = Math.hypot(x1 - x2, y1 - y2), m = c01((70 - d) / 46), k = R > 1 ? c01(1 - d / R) : 0;
      if (m <= 0 && k <= 0) continue;
      const rs = rad(a) + rad(b), p = { a, b, d, m, k, c: k * k, key: a.id + '|' + b.id, w: c01((rs - d) / rs) }; PR[p.key] = p; NB[a.id].push({ o: b, p }); NB[b.id].push({ o: a, p });
    }
    reglas(); fuAviso(); try { barrioAplica(); } catch (e) {}
  }
  const nb = (f) => NB[f.id] || [];
  function near(f) { let b = null, m = 0; for (const n of nb(f)) if (n.p.m > m) { m = n.p.m; b = n.o; } return [b, m]; }
  let BARV = 0; // sube cada vez que cambian los barrios
  function loc(f) { try { if (!BAR.length || !A) return [f.x, f.y]; const c = f._lc; if (c && c[0] === f.x && c[1] === f.y && c[2] === BARV) return [c[3], c[4]]; const b = barrioDe(f); let r = [f.x, f.y]; if (b) { const [x, y] = px(f); r = [c01(.5 + (x - b.x) / (2 * b.r)), c01(.5 + (y - b.y) / (2 * b.r))]; } f._lc = [f.x, f.y, BARV, r[0], r[1]]; return r; } catch (e) { return [f.x, f.y]; } } // dentro de un barrio, el barrio es el lienzo: misma canción, mismo sonido en cualquier lugar del mapa
  const xe = (f) => { const [o, m] = near(f), lx = loc(f)[0]; return o ? lx + (loc(o)[0] - lx) * m * .5 : lx; };
  const kq = (f, ty) => { let v = 0; for (const n of nb(f)) if ((ty === 'kick' ? KICKS.has(n.o.ty) : n.o.ty === ty) && n.p.k > v) v = n.p.k; return v; };
  const edge = (f) => 0; // v117: ya no hay eco por estar cerca del borde (lo pidió Jay); el eco se pone a propósito con efectos o el ECO de la canción

  /* ---------- patrones ---------- */
  /* ---------- frases: x2, x4, x8. Cada familia cambia en vueltas distintas; todas juntas solo en el remate grande ---------- */
  const vuelta = (f, g) => Math.floor(g / slow(f) / len(f));
  const hid = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const MASK = { // 0 = igual, 1 = respuesta, 2 = remate
    kick: { 2: [0, 1], 4: [0, 0, 0, 2], 8: [0, 0, 0, 1, 0, 0, 0, 2] },
    baj: { 2: [0, 1], 4: [0, 1, 0, 1], 8: [0, 1, 0, 1, 0, 1, 0, 2] },
    mel: { 2: [1, 0], 4: [1, 0, 0, 0], 8: [1, 0, 0, 0, 1, 0, 0, 2] },
    aco: { 2: [0, 1], 4: [0, 0, 1, 0], 8: [0, 0, 0, 0, 0, 0, 1, 2] },
    otro: { 2: [0, 1], 4: [0, 0, 1, 0], 8: [0, 0, 0, 0, 0, 0, 1, 2] }
  };
  const MPER = { 2: [[0, 1], [1, 0]], 4: [[0, 1, 0, 2], [0, 0, 1, 2], [1, 0, 0, 2], [0, 1, 1, 2]], 8: [[0, 1, 0, 0, 0, 1, 0, 2], [0, 0, 1, 0, 0, 0, 1, 2], [1, 0, 0, 1, 0, 1, 0, 2], [0, 1, 1, 0, 0, 1, 1, 2]] }; // la percusión cambia en cualquier vuelta, distinta en cada figura
  const famF = (f) => (KICKS.has(f.ty) ? 'kick' : famOf(f.ty) || 'otro');
  function mascara(f) { const fr = f.fr || 1; if (fr < 2) return null; const fa = famF(f); if (fa === 'per') { const l = MPER[fr]; return l[hid(sk(f)) % l.length]; } return (MASK[fa] || MASK.otro)[fr]; }
  const nivel = (f, g) => { if (!samp(f)) return 0; const mk = mascara(f); return mk ? mk[vuelta(f, g) % mk.length] : 0; };
  const esResp = (f, g) => nivel(f, g) > 0;
  function respSteps(f, lv) {
    const base = stepsOf(f), n = len(f), fam = famF(f), key = 'r' + lv + fam + n + ':' + base.join(','); if (EU[key]) return EU[key];
    let s;
    if (fam === 'kick') s = base.concat(n >= 8 ? (lv > 1 ? [n - 2, n - 1] : [n - 2]) : []); // golpe extra antes del uno; en el remate, dos
    else if (fam === 'per') s = lv > 1 ? base.concat(n >= 8 ? [n - 4, n - 3, n - 2, n - 1] : [n - 1]) : base.map((q) => (q + 1) % n).concat(n >= 8 ? [n - 1] : []); // respuesta corrida; remate = redoble
    else if (fam === 'baj') s = lv > 1 ? base.map((q) => (q + 2) % n).concat([n - 1]) : base.map((q) => (q + 2) % n);
    else if (fam === 'aco') s = base.map((q) => (q + (n >= 8 ? 2 : 1)) % n).concat(lv > 1 && n >= 8 ? [n - 2] : []);
    else if (fam === 'mel') s = base.map((q) => (q + 3) % n).concat(base.length > 2 && lv < 2 ? [] : [(base[0] + Math.floor(n / 2)) % n]);
    else s = lv > 1 ? base.concat(n >= 8 ? [n - 2] : []) : base.filter((_, i) => i % 2 === 0);
    if (!s.length) s = base; return (EU[key] = [...new Set(s)].sort((a, b) => a - b));
  }
  /* ---------- groove: fuerza que varía, golpes que se corren unos milisegundos y notas fantasma; todo se repite cada 2 compases, así suena a patrón y no a ruido ---------- */
  const h01 = (id, g) => { let x = (hid(id) ^ Math.imul(((g % 32) + 32) % 32 + 1, 0x9e3779b1)) >>> 0; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  function humano(f, g) { const fa = famF(f), amt = fa === 'kick' ? .05 : fa === 'per' ? .24 : fa === 'baj' ? .1 : .14; return 1 + (h01(sk(f), g) - .5) * amt; }
  function mueve(f, g) { const fa = famF(f); if (fa === 'kick' || fa === 'baj') return 0; return (h01(sk(f), g + 3) - .5) * (fa === 'per' ? .008 : .005); }
  const CLAPS = new Set(['palmada', 'chasquido', 'aplauso', 'clap808', 'clapgrande', 'palmas', 'clapgate', 'clapseco', 'palmasflam', 'claptrap', 'clapsnare']);
  function fantasma(f, g) { if (f.ed || CLAPS.has(f.ty) || famF(f) !== 'per' || descansa(f, g)) return false; const s = st(f, g); if (s < 0) return false; const ss = stepsAt(f, g); if (ss.length < 2 || ss.length > len(f) * .6 || ss.includes(s)) return false; return h01(sk(f), g + 11) < (f.ty === 'hat' || f.ty === 'shaker' ? .22 : .12) * (.6 + .8 * BR.energy); }
  const escBar = (f, g) => { if (!CAD || cadBar < 0) return null; const z = focoZ(), b = barrioDe(f); if (!b || b.id !== z || LOOPZ[z] !== undefined) return null; const cs = escArr(z)[ESCN[z]], Lc = (cs && cs.len) || CAD, i = Math.floor(g / 16) - cadBar; return i >= 0 && i < Lc ? [i, Lc] : null; };
  const fila = (f, g) => { if (f.ed && f.ed.al) { const e = escBar(f, g); if (e) return e[0] % (f.fr || 1); } return vuelta(f, g) % (f.fr || 1); };
  const baseVuelta = (f, v) => { const mk = mascara(f), lv = mk ? mk[v % mk.length] : 0; return lv ? respSteps(f, lv) : stepsOf(f); };
  function edAplicar(f, v, base) { const o = f.ed && f.ed.rows[v]; if (!o) return f.ed && f.ed.all ? [] : base; const n = len(f), out = []; for (let s = 0; s < n; s++) { const w = o[s]; if (w === 1 || (w && typeof w === 'object') || (w === undefined && !f.ed.all && base.includes(s))) out.push(s); } return out; }
  const stepsAt = (f, g) => { if (f.ed) return edAplicar(f, fila(f, g), baseVuelta(f, fila(f, g))); const lv = nivel(f, g); return lv ? respSteps(f, lv) : stepsOf(f); };
  function plays(f, g) {
    if (!f.ed && descansa(f, g)) return 0;
    if (f.ed && f.ed.fin) { const e = escBar(f, g), ult = e ? e[0] === e[1] - 1 : false; if (f.ed.fin === 1 ? !ult : ult) return 0; }
    const s = st(f, g), ss = stepsAt(f, g); f.rsp = ss !== stepsOf(f) ? nivel(f, g) : 0; if (s >= 0 && ss.includes(s)) { const pd = pasoDe(f, g); if (pd && pd.v !== undefined) return pd.v; } if (s >= 0 && ss.includes(s)) return f.dz && f.dz.me && f.ty !== 'kick' && ss.indexOf(s) % 2 === 1 ? 0 : f.rsp && !stepsOf(f).includes(s) ? .75 : acc(f, s);
    if (s >= 0 && f.dz && duSteps(f).includes(s)) return .8;
    if (f.ed || CLAPS.has(f.ty)) return 0; // editada o clap: suena exacto, sin copiar a las vecinas
    let v = 0; for (const n of nb(f)) { const o = n.o; if (!samp(o) || n.p.m <= .15 || pareja(f, o)) continue; const so = st(o, g); if (so >= 0 && stepsOf(o).includes(so)) v = Math.max(v, .75 * n.p.m); } return v;
  }
  function bassPat(f) {
    if (f.dz && f.dz.or) return oBass(f.dz.or);
    let o = null, m = .5; for (const n of nb(f)) if (samp(n.o) && n.p.m > m) { m = n.p.m; o = n.o; }
    if (!o) return BASSPAT[lvl(f)];
    const key = 'f:' + o.ty + ':' + sig(o); if (!PAT[key]) { cap(PAT, 260, 'f:'); const h = stepsOf(o); PAT[key] = h.map((s, i) => [s, Math.min(2, (i + 1 < h.length ? h[i + 1] : 16) - s), 0, 1]); } return key;
  }
  let FP = {}; const APN = new WeakMap();
  function acidPat(f) {
    if (f.dz && f.dz.or) return oAcid(f.dz.or);
    const own = APAT[ACIDPAT[lvl(f)]], [o, m] = near(f), q = Math.round(m * 8);
    if (!o || !q || o.ty === 'acido') return own;
    const key = o.ty + ':' + sig(o) + ':' + lvl(f) + ':' + q + ':' + (o.ty === 'acorde' ? o.v : o.ty === 'bajo' ? bassPat(o) : '');
    if (FP[key]) return FP[key];
    if (Object.keys(FP).length > 300) FP = {};
    const arr = new Array(16).fill(0);
    if (o.ty === 'bajo') PAT[bassPat(o)].forEach(([s, , semi, vel]) => { if (s < 16) arr[s] = [semi + 12, vel >= 1 ? 1 : 0, 0]; });
    else if (o.ty === 'acorde') { const c = BANK.acorde[o.v][1], off = ((c.root - 57) % 12 + 12) % 12; for (let s = 0; s < 16; s++) arr[s] = [off + c.ints[s % c.ints.length] + (s % 8 >= 4 ? 12 : 0), s % 4 === 0 ? 1 : 0, 0]; }
    else stepsOf(o).forEach((s, i) => { arr[s] = [i % 3 === 2 ? 12 : 0, acc(o, s) === 1 ? 1 : 0, 0]; });
    return (FP[key] = arr.map((v, s) => ((s * 5) % 16 < q * 2 ? v : own[s])));
  }
  function acidPatN(f) { const a = acidPat(f), n = len(f); if (n >= 16) return a; let m = APN.get(a); if (!m) APN.set(a, (m = {})); return m[n] || (m[n] = a.slice(0, n)); }

  /* ---------- audio ---------- */
  let recOut = null;
  let SLP = null, LHP = null, IMP = null; const LIVE = { cut: false, bajon: false, bajonPend: null, up: false, drop: false, iman: null, frz: null, fm: { k: 0, p: 0, b: 0, m: 0 }, solo: null, red: null }; // modo en vivo
  let DLY = null, TBUF = {}, TQ = [], JQ = []; // JQ: trabajos pesados que se hacen de a uno, justo después de programar // eco general; sonidos ya hechos con otro tempo mientras se rehacen
  const STEMS = ['kick', 'bajos', 'percusion', 'acordes', 'melodia', 'efectos'], STD = {}, EFX = new Set(['riser', 'bajada', 'impacto', 'tapestop', 'rewind', 'laser', 'scratch', 'airhorn', 'grito', 'ecomc']);
  const stemDe = (f) => { const k = famF(f); return k === 'kick' ? 'kick' : k === 'baj' || ['bajo', 'acido', 'sub', 'drone'].includes(f.ty) ? 'bajos' : k === 'per' ? 'percusion' : k === 'aco' ? 'acordes' : k === 'mel' ? 'melodia' : EFX.has(f.ty) ? 'efectos' : 'melodia'; };
  let MBT = null; let ctx = null, master = null, duck = null, an = null, strG = null, fbG = null, sin = null, wk = false, lastFb = 0, lastMg = 0, IRB = null, gfx = ''; const MFX = { st: [] }; try { gfx = (localStorage.getItem('lienzo-fx') || '').slice(0, 120); } catch (e) {}
  const cache = {}, live = new Set(), CN = {}; let escG = null;
  /* ===== MOTORES: quién decide cuándo y qué nota suena cada figura. Uno a la vez ===== */
  const MOTORES = ['red', 'radar', 'bandeja', 'trazo', 'billar', 'vida', 'escribe', 'soplar'], MOTN = { red: 'RED', radar: 'RADAR', bandeja: 'BANDEJA', trazo: 'TRAZO', billar: 'BILLAR', vida: 'VIDA', escribe: 'ESCRIBE', soplar: 'SOPLAR' }; let MOT = 'red', MOTpend = null, RSPD = 1; try { const s = localStorage.getItem('lienzo-motor'); if (MOTORES.includes(s)) MOT = s; RSPD = [1, 2, .5].includes(+localStorage.getItem('lienzo-radar')) ? +localStorage.getItem('lienzo-radar') : 1; } catch (e) {}
  let PAL0 = 'JAYWRKR'; try { const s = localStorage.getItem('lienzo-palabra'); if (s) PAL0 = s.slice(0, 32); } catch (e) {}
  const radarL = () => Math.round(16 * RSPD);
  const BJ = { gx: 0, gy: 0, sens: false, drag: null, pide: false };
  function bjSensor() { // inclinación del celular → gravedad de la bandeja
    if (BJ.pide) return; BJ.pide = true;
    const on = (e) => { if (e.gamma == null || e.beta == null) return; BJ.sens = true; const ang = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI / 180, G = 1100, sx = Math.sin(Math.max(-1.2, Math.min(1.2, e.gamma * Math.PI / 180))), sy = Math.sin(Math.max(-1.2, Math.min(1.2, (e.beta - 25) * Math.PI / 180))); BJ.gx = (sx * Math.cos(ang) + sy * Math.sin(ang)) * G; BJ.gy = (sy * Math.cos(ang) - sx * Math.sin(ang)) * G; };
    const go = () => window.addEventListener('deviceorientation', on);
    try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') go(); }).catch(() => {}); else go(); } catch (e) {}
    setTimeout(() => { if (!BJ.sens && MOT === 'bandeja') toast('BANDEJA', 'sin sensor: arrastra en el vacío para inclinar', 1); }, 1500);
  }
  function bandeja(dt, held) { // canicas en una bandeja: caen, rebotan y chocan; cada golpe suena
    const ins = (f) => rad(f) + 2, x0 = A.x, x1 = A.x + A.w, y0 = A.y, y1 = A.y + A.h, k = Math.exp(-dt * .35), vs = F.filter((f) => !f.in);
    for (const f of vs) { if (f.mv) { f.bv = { vx: f.mv.vx, vy: f.mv.vy }; f.mv = null; } if (f.ob) f.ob = null; if (held.has(f) || f.tw) { f.bv = null; continue; } const v = f.bv || (f.bv = { vx: 0, vy: 0 }); v.vx = (v.vx + BJ.gx * dt) * k; v.vy = (v.vy + BJ.gy * dt) * k;
      let [x, y] = px(f); x += v.vx * dt; y += v.vy * dt; const r = ins(f);
      if (x < x0 + r) { x = x0 + r; if (v.vx < -70) bjHit(f, -v.vx); v.vx = -v.vx * .62; } else if (x > x1 - r) { x = x1 - r; if (v.vx > 70) bjHit(f, v.vx); v.vx = -v.vx * .62; }
      if (y < y0 + r) { y = y0 + r; if (v.vy < -70) bjHit(f, -v.vy); v.vy = -v.vy * .62; } else if (y > y1 - r) { y = y1 - r; if (v.vy > 70) bjHit(f, v.vy); v.vy = -v.vy * .62; }
      f.x = (x - A.x) / A.w; f.y = (y - A.y) / A.h; }
    for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) { const a = vs[i], b = vs[j]; if (!a.bv || !b.bv) continue; const [ax, ay] = px(a), [bx, by] = px(b), dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01, rr = ins(a) + ins(b); if (d >= rr) continue;
      const nx = dx / d, ny = dy / d, ma = MASA[a.ty] || 1, mb = MASA[b.ty] || 1, rel = (a.bv.vx - b.bv.vx) * nx + (a.bv.vy - b.bv.vy) * ny, ov = (rr - d) / 2;
      a.x -= nx * ov / A.w; a.y -= ny * ov / A.h; b.x += nx * ov / A.w; b.y += ny * ov / A.h;
      if (rel > 0) { const imp = 1.7 * rel / (1 / ma + 1 / mb); a.bv.vx -= imp / ma * nx; a.bv.vy -= imp / ma * ny; b.bv.vx += imp / mb * nx; b.bv.vy += imp / mb * ny; if (rel > 60) { bjHit(a, rel); bjHit(b, rel); } } }
  }
  function bjHit(f, sp) { f.bq = Math.max(f.bq || 0, Math.min(1, .35 + sp / 700)); }
  function radarPos(f) { const [x, y] = px(f), cx = A.x + A.w / 2, cy = A.y + A.h / 2, an = (Math.atan2(x - cx, -(y - cy)) + 2 * Math.PI) % (2 * Math.PI), r = Math.min(1, Math.hypot(x - cx, y - cy) / (Math.min(A.w, A.h) / 2)); return { an, r, idx: Math.round(an / (2 * Math.PI) * radarL()) % radarL() }; }
  const radarAlto = (f) => !FPER.has(f.ty) && !KICKS.has(f.ty) && !SZP[f.ty];
  let playing = false, timer = 0, nTime = 0, nStep = 0, gStep = 0, start = 0, hits = [], stepQ = [], strQ = [];
  const CUSO = {}; let CUSOn = 0; // cuándo se usó cada sonido ya hecho
  function cacheCabe() { const ks = Object.keys(cache); if (ks.length <= 220) return; ks.sort((x, y) => (CUSO[x] || 0) - (CUSO[y] || 0)); for (const k of ks.slice(0, ks.length - 170)) { delete cache[k]; delete CUSO[k]; } } // antes se borraban TODOS al pasar de 48: con 3 canciones se rehacían todos de golpe y la cabina se trababa; ahora se van los menos usados
  function abuf(f, d, el) {
    const L = f.ty === 'bajo' ? bassPat(f) : 0, dg = f.ty === 'bajo' ? (semi(d || 0) < -5 ? (d || 0) + 7 : d || 0) : 0, base = f.ty + smpK(f) + ':' + f.v + ':' + L + (dg ? '@' + dg : '') + (el ? ':el' : ''), key = base + '~' + BR.tk + (BR.maj ? 'M' : ''); if (cache[key]) { CUSO[key] = ++CUSOn; return cache[key]; }
    if (playing && TBUF[base] && TBUF[base] !== key && cache[TBUF[base]]) { if (!TQ.some((q) => q.key === key)) TQ.push({ key, f, d, el, base }); return cache[TBUF[base]]; } // se rehace justo después de programar, uno por vez
    return abufMake(f, d, el, key, base);
  }
  function abufMake(f, d, el, key, base) {
    const L = f.ty === 'bajo' ? bassPat(f) : 0, dg = f.ty === 'bajo' ? (semi(d || 0) < -5 ? (d || 0) + 7 : d || 0) : 0;
    cacheCabe(); micDe(f); window.__renders = (window.__renders || 0) + 1; // contador para medir
    let r;
    if (f.ty === 'bajo') { const p = BANK.bajo[f.v][1]; let pat = L; if (dg || BR.maj) { pat = L + '@' + dg + (BR.maj ? 'M' : ''); if (!PAT[pat]) PAT[pat] = PAT[L].map((q) => [q[0], q[1], mvSemi(q[2], dg), q[3]]); } r = renderWith('bajo', Object.assign({}, p, { pat, root: p.root * Math.pow(2, semi(dg) / 12) })); }
    else if (el) r = renderWith(f.ty, Object.assign({}, BANK[f.ty][f.v][1], { drive: 3, dly: .45, ds: 3, fb: .55 }));
    else if (cmpDe(f)) r = renderWith('tuvoz', Object.assign({}, BANK.tuvoz[f.v][1], cmpDe(f)));
    else { const p0 = BANK[f.ty][f.v][1]; r = BR.maj && p0.ints ? renderWith(f.ty, Object.assign({}, p0, { ints: p0.ints.map((q) => mvSemi(q, 0)) })) : render(f.ty, f.v); }
    const b = ctx.createBuffer(2, r.L.length, SR); b.getChannelData(0).set(r.L); b.getChannelData(1).set(r.R); TBUF[base] = key; CUSO[key] = ++CUSOn; return (cache[key] = b);
  }
  const tap = (f) => (f.ty === 'acido' ? f.au.out : f.au.flt);
  const OIDOS = { todo: 0, medio: 520, cerca: 260 }; let OIDO = 'todo'; try { const o = localStorage.getItem('lienzo-oido'); if (OIDOS[o] !== undefined) OIDO = o; } catch (e) {}
  const oidoT = (f) => { const r = OIDOS[OIDO]; if (!r || CAM.x == null) return 0; const [x, y] = px(f), d = Math.hypot(x - CAM.x, y - CAM.y); return Math.max(0, Math.min(1, (d - r * .55) / (r * .85))); }; // 0 = junto al oído, 1 = lejos
  const panDe = (f) => { const r = OIDOS[OIDO]; if (r && CAM.x != null) { const [x] = px(f); return Math.max(-.8, Math.min(.8, (x - CAM.x) / r)); } return Math.max(-.55, Math.min(.55, (f.x - .5) * 1.3)); }; // ancho: lo que está a tu izquierda suena a la izquierda
  function build(f) {
    const a = (f.au = { lastF: 0, spv: 0, crv: 1, last: {}, prev: null });
    a.an = ctx.createAnalyser(); a.an.fftSize = 2048;
    if (f.ty !== 'acido') {
      a.g = ctx.createGain(); a.g.gain.value = MIX[f.ty]; a.cr = ctx.createGain(); a.flt = ctx.createBiquadFilter(); a.flt.type = 'lowpass'; a.flt.Q.value = .7; a.flt.frequency.value = 20000;
      a.wv = ctx.createGain(); a.fxIn = ctx.createGain(); a.fxOut = ctx.createGain(); a.st = []; a.g.connect(a.cr); a.cr.connect(a.wv); a.wv.connect(a.fxIn); a.fxIn.connect(a.fxOut); a.dIn = ctx.createGain(); a.dOut = ctx.createGain(); a.dst = { fxIn: a.dIn, fxOut: a.dOut, st: [] }; a.dfx = ''; a.fxOut.connect(a.dIn); a.dIn.connect(a.dOut); bzMk(a); a.dOut.connect(a.bz[0]); a.xg.connect(a.flt); if (LOWOK.has(f.ty) || KICKS.has(f.ty)) a.flt.connect(KICKS.has(f.ty) || FPER.has(f.ty) ? master : duck); else { a.hp = ctx.createBiquadFilter(); a.hp.type = 'highpass'; a.hp.frequency.value = FPER.has(f.ty) ? 110 : 150; a.hp.Q.value = .6; a.flt.connect(a.hp); const dst = FPER.has(f.ty) ? master : duck; if (ctx.createStereoPanner && !FBAJ.has(f.ty) && f.ty !== 'drone') { a.pg = ctx.createGain(); a.pg.gain.value = Math.SQRT2; a.pn = ctx.createStereoPanner(); a.pn.pan.value = panDe(f); a.lastP = a.pn.pan.value; a.hp.connect(a.pg); a.pg.connect(a.pn); a.pn.connect(dst); } else a.hp.connect(dst); } /* mezcla: los graves son del kick y los bajos */
    } else {
      a.out = ctx.createGain(); a.out.gain.value = MIX.acido; a.out.connect(duck); a.mod = ctx.createGain();
      if (wk) { a.node = new AudioWorkletNode(ctx, 'acid-voice', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit' }); a.set = (d) => a.node.port.postMessage(d); }
      else { const v = new AcidVoice(ctx.sampleRate); a.node = ctx.createScriptProcessor(1024, 1, 1); a.node.onaudioprocess = (ev) => { const o = ev.outputBuffer.getChannelData(0); v.render(o, o.length, ev.playbackTime, ev.inputBuffer.getChannelData(0)); }; a.set = (d) => v.set(d); }
      a.wv = ctx.createGain(); a.fxIn = ctx.createGain(); a.fxOut = ctx.createGain(); a.st = []; a.mod.connect(a.node); a.node.connect(a.wv); a.wv.connect(a.fxIn); a.fxIn.connect(a.fxOut); a.dIn = ctx.createGain(); a.dOut = ctx.createGain(); a.dst = { fxIn: a.dIn, fxOut: a.dOut, st: [] }; a.dfx = ''; a.fxOut.connect(a.dIn); a.dIn.connect(a.dOut); bzMk(a); a.dOut.connect(a.bz[0]); a.xg.connect(a.out); a.set({ start, step: STEP * slow(f) }); acidPreset(f);
    }
    { const s = STD[stemDe(f)]; if (s) { const dk = f.ty === 'acido' || !(KICKS.has(f.ty) || FPER.has(f.ty)); (f.ty === 'acido' ? a.out : a.pn || a.hp || a.flt).connect(dk ? s.dk : s.g); } }
    tap(f).connect(a.an); a.sp = ctx.createGain(); a.sp.gain.value = 0; tap(f).connect(a.sp); a.sp.connect(sin);
    if (f.fx || f.col) { try { applyFx(a, fxOf(f)); } catch (e) {} }
  }
  function unbuild(f) {
    const a = f.au; if (!a) return; stopDrone(f);
    for (const k in CN) if (k.split('|').includes(f.id)) { const c = CN[k]; for (const n of [c.n, c.r]) if (n) try { n.disconnect(); } catch (e) {} delete CN[k]; }
    if (a.set) a.set({ on: false });
    for (const k in WV) if (k.split('|').includes(f.id)) { const c = WV[k]; try { c.osc.stop(); c.osc.disconnect(); c.ga.disconnect(); c.gb.disconnect(); } catch (e) {} delete WV[k]; }
    killFx(a); if (a.dst) killFx(a.dst);
    for (const n of [a.dIn, a.dOut, a.g, a.cr, a.wv, a.fxIn, a.fxOut, a.flt, a.hp, a.pg, a.pn, a.out, a.mod, a.node, a.an, a.sp, ...(a.bz || []), a.xg, a.cf, a.cue]) if (n) try { n.disconnect(); } catch (e) {}
    if (a.node && a.node.onaudioprocess) a.node.onaudioprocess = null;
    f.au = null;
  }
  async function initAudio() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error('sin audio');
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -8; comp.knee.value = 4; comp.ratio.value = 8; comp.attack.value = .003; comp.release.value = .15;
    master = ctx.createGain(); master.gain.value = .85; an = ctx.createAnalyser(); an.fftSize = 512;
    const KS = 6, soft = (ceil) => { const gi = ctx.createGain(); gi.gain.value = 1 / KS; const sh = ctx.createWaveShaper(), n = 4097, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * KS, ax = Math.abs(x); cv[i] = Math.sign(x) * ceil * (ax < .5 ? ax : .5 + .5 * Math.tanh((ax - .5) / .5)); } sh.curve = cv; sh.oversample = '4x'; gi.connect(sh); return { gi, sh }; }; const drv = ctx.createGain(), fin = soft(.86), lim = fin.sh, bLo = ctx.createBiquadFilter(), bHi = ctx.createBiquadFilter(), sLo = soft(.5), gHi = ctx.createGain(); bLo.type = 'lowpass'; bLo.frequency.value = 170; bLo.Q.value = .707; bHi.type = 'highpass'; bHi.frequency.value = 170; bHi.Q.value = .707; gHi.gain.value = 1.6; sLo.gi.gain.value = .8 / KS; fin.gi.gain.value = .6 / KS; const mono = ctx.createGain(); mono.channelCount = 1; mono.channelCountMode = 'explicit'; mono.channelInterpretation = 'speakers'; drv.connect(bLo); bLo.connect(mono); mono.connect(sLo.gi); /* graves al centro */ sLo.sh.connect(fin.gi); drv.connect(bHi); bHi.connect(gHi); gHi.connect(fin.gi); const gFull = ctx.createGain(); gFull.gain.value = 0; drv.connect(gFull); const tLim = ctx.createDynamicsCompressor(); tLim.threshold.value = -9; tLim.knee.value = 3; tLim.ratio.value = 20; tLim.attack.value = .002; tLim.release.value = .12; const tMk = ctx.createGain(); tMk.gain.value = 1.15; gFull.connect(tLim); tLim.connect(tMk); window.__tMk = tMk; window.__tLim = tLim; /* track: limitador limpio, sin saturar */ window.__mb = { lo: v => { sLo.gi.gain.value = v / KS; }, hi: v => { gHi.gain.value = v; }, fin: v => { fin.gi.gain.value = v / KS; }, track: (on) => { gFull.gain.value = on ? 2 : 0; gHi.gain.value = on ? 0 : 1.6; sLo.gi.gain.value = (on ? 0 : .8) / KS; fin.gi.gain.value = .6 / KS; if (window.__glue) { window.__glue.ratio.value = on ? 1 : 2.2; } } };
    MFX.fxIn = ctx.createGain(); MFX.fxOut = ctx.createGain(); master.connect(MFX.fxIn); MFX.fxIn.connect(MFX.fxOut); const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -16; glue.knee.value = 8; glue.ratio.value = 2.2; glue.attack.value = .012; glue.release.value = .18; const glueOut = ctx.createGain(); glueOut.gain.value = 1.18; LHP = ctx.createBiquadFilter(); LHP.type = 'highpass'; LHP.frequency.value = 20; LHP.Q.value = .7; MFX.fxOut.connect(LHP); SLP = ctx.createBiquadFilter(); SLP.type = 'lowpass'; SLP.frequency.value = 20000; SLP.Q.value = .9; LHP.connect(SLP); SLP.connect(glue); glue.connect(glueOut); glueOut.connect(drv); window.__glue = glue; /* pegamento: todo suena de una sola pieza */ const safe = ctx.createWaveShaper(); { const n = 2049, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, ax = Math.abs(x); cv[i] = Math.sign(x) * (ax < .88 ? ax : .88 + .08 * Math.tanh((ax - .88) / .08)); } safe.curve = cv; safe.oversample = 'none'; } lim.connect(safe); if (window.__tMk) window.__tMk.connect(safe); safe.connect(an); recOut = safe; const hpM = ctx.createBiquadFilter(); hpM.type = 'highpass'; hpM.frequency.value = 250; const anM = ctx.createAnalyser(); anM.fftSize = 2048; safe.connect(hpM); hpM.connect(anM); window.__anM = anM; escG = ctx.createGain(); an.connect(escG); escG.connect(cueIni());
    duck = ctx.createGain(); duck.connect(master); strG = ctx.createGain(); strG.gain.value = .55; strG.connect(duck);
    // espacio: los bordes son paredes
    sin = ctx.createGain(); const wet = ctx.createGain(); wet.gain.value = .9; wet.connect(duck);
    for (const s of STEMS) { const g = ctx.createGain(), dk = ctx.createGain(); dk.connect(g); STD[s] = { g, dk }; } wet.connect(STD.efectos.dk); strG.connect(STD.efectos.dk); // stems: el eco y las cuerdas van a EFECTOS
    const dL = ctx.createDelay(1), dR = ctx.createDelay(1); dL.delayTime.value = STEP * 3; dR.delayTime.value = STEP * 3; DLY = [dL, dR];
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260;
    const sh = ctx.createWaveShaper(), cu = new Float32Array(1025); for (let i = 0; i < 1025; i++) cu[i] = Math.tanh(i / 512 - 1); sh.curve = cu;
    fbG = ctx.createGain(); fbG.gain.value = .3;
    sin.connect(dL); dL.connect(dR); dR.connect(lp); lp.connect(hp); hp.connect(sh); sh.connect(fbG); fbG.connect(dL);
    const side = (node, pan) => { if (ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = pan; node.connect(pn); pn.connect(wet); } else node.connect(wet); };
    side(dL, -.7); side(dR, .7);
    const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.4), ctx.sampleRate), rr = rng(91);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (rr() * 2 - 1) * Math.pow(1 - i / d.length, 2.5) * Math.exp(-i / (ctx.sampleRate * .9)); }
    IRB = ir; const rv = ctx.createConvolver(); rv.buffer = ir; const rg = ctx.createGain(); rg.gain.value = .35; sin.connect(rv); rv.connect(rg); rg.connect(wet);
    try { if (!ctx.audioWorklet) throw 0; await ctx.audioWorklet.addModule('acid-worklet.js'); wk = true; } catch (e) { wk = false; }
    for (const f of F) if (activo(f)) build(f);
    if (gfx) { try { applyFx(MFX, parseFx(gfx)); } catch (e) {} }
  }
  // cables invisibles: se crean solo cuando dos figuras se acercan
  function cable(p) {
    if (CN[p.key]) return CN[p.key];
    const a = p.a, b = p.b; let c;
    if (a.ty === 'acido' && b.ty === 'acido') c = { n: null };
    else if (a.ty === 'acido' || b.ty === 'acido') { const ac = a.ty === 'acido' ? a : b, o = ac === a ? b : a, s = ctx.createGain(); s.gain.value = 0; tap(o).connect(s); s.connect(ac.au.mod); c = { n: s, k: 1.2 / MIX[o.ty], v: 0 }; }
    else { const r = ctx.createGain(), o = ctx.createGain(); r.gain.value = 0; o.gain.value = 0; tap(a).connect(r); tap(b).connect(r.gain); r.connect(o); o.connect(master); c = { n: o, r, k: .6 / (MIX[a.ty] * MIX[b.ty]), v: 0 }; }
    return (CN[p.key] = c);
  }
  function acidPreset(f) {
    const pr = Object.assign({}, DEF_ACID, BANK.acido[f.v][1]); delete pr.bars; delete pr.sweep; pr.gain = pr.type === 'ping' ? 1.4 : .5;
    f.au.base = pr; f.au.last = {}; f.au.set(pr); acidParams(f, true);
  }
  function acidParams(f, force) {
    const a = f.au; if (!a || !a.base) return;
    const b = a.base, d = { cut: Math.round(70 * Math.pow(40, xe(f)) + kq(f, 'acorde') * 1400 + (f.dz ? Math.max(-42 * Math.pow(40, xe(f)), (f.dz.bri - 1) * 750) : 0)), env: Math.round(b.env * (.45 + f.x * .9)), drive: +(b.drive * (1 + 2.2 * kq(f, 'kick'))).toFixed(2), mult: +(1 + f.x * 3).toFixed(2), root: +(KR() * (b.root || 55) * Math.pow(2, semi(fdeg(f)) / 12) * (f.dz && f.dz.al ? 2 : 1)).toFixed(3), pat: f.dz && f.dz.so ? acidSl(acidDeg(acidPatN(f), fdeg(f))) : acidDeg(acidPatN(f), fdeg(f)), on: playing && !f.in && !f.mu, step: STEP * slow(f) * (f.dz && f.dz.ne ? .5 : f.dz && f.dz.me ? 2 : 1), off: rot(f) };
    const ch = {}; let any = force;
    for (const k in d) { const o = a.last[k]; if (k === 'pat' || k === 'on' ? o !== d[k] : (o === undefined || Math.abs(o - d[k]) > Math.max(1e-3, Math.abs(d[k]) * .01))) { ch[k] = d[k]; a.last[k] = d[k]; any = true; } }
    if (any) a.set(force ? d : ch);
  }
  function liveParams() {
    if (!ctx) return; const t = ctx.currentTime; let mxs = 0;
    for (const f of F) {
      const a = f.au; if (!a) continue;
      const ot = oidoT(f), vg = f.mu || calla(f) ? 0 : MIX[f.ty] * Math.pow(f.vol, 1.5) * (ot ? .03 + .97 * Math.pow(1 - ot, 1.6) : 1) * bzG(f); bzSet(f, t); if (Math.abs(vg - (a.lastVol || 0)) > 1e-3) { (f.ty === 'acido' ? a.out : a.g).gain.setTargetAtTime(vg, t, .03); a.lastVol = vg; }
      const cru = crudoF(f);
      if (a.hp) { const hf = cru ? 10 : FPER.has(f.ty) ? 110 : 150; if (a.hpF !== hf) { a.hp.frequency.value = hf; a.hpF = hf; } } // un recorte del track trae sus graves: sin el corte de 150 Hz
      if (a.pn) { const pv = cru ? 0 : panDe(f); if (Math.abs(pv - a.lastP) > .01) { a.pn.pan.setTargetAtTime(pv, t, .05); a.lastP = pv; } }
      if (f.ty !== 'acido') { let fr = cru ? 20000 : 250 * Math.pow(80, xe(f)); if (f.ty === 'acorde') fr *= 1 + 3 * kq(f, 'acido'); if (f.dz) fr *= f.dz.bri; if (ot) fr = Math.max(180, fr * (1 - .82 * ot)); fr = Math.min(20000, fr); if (Math.abs(a.lastF - fr) > fr * .01) { a.flt.frequency.setTargetAtTime(fr, t, .03); if (a.cf) a.cf.frequency.setTargetAtTime(fr, t, .03); a.lastF = fr; } }
      else acidParams(f, false);
      const s = cru ? 0 : Math.pow(edge(f), 1.5), v = CLAPS.has(f.ty) || cru ? 0 : Math.min(FPER.has(f.ty) ? .35 : 1, Math.max(ot * .55, s * .9 + (f.dz ? f.dz.spc * .9 : 0))); if (s > mxs) mxs = s; { const v2 = Math.min(1.3, v + bzEco(f)) * bzX(f); if (Math.abs(v2 - a.spv) > 1e-3) { a.sp.gain.setTargetAtTime(v2, t, .05); a.spv = v2; } }
    }
    { let nc = 0; for (const f of F) if (!f.mu && !f._off && crudoF(f)) nc++; const trk = nc >= 3; if (trk !== MBT && window.__mb) { MBT = trk; window.__mb.track(trk); window.__mbModo = trk ? 'track' : 'lienzo'; } }
    const mg = 1.5 / Math.sqrt(Math.max(1, F.filter((f) => !crudoF(f)).length / 6)); if (Math.abs(mg - lastMg) > 1e-3) { master.gain.setTargetAtTime(mg, t, .1); lastMg = mg; } // más figuras, menos volumen por figura
    const fb = .3 + .78 * mxs; if (Math.abs(fb - lastFb) > 1e-3) { fbG.gain.setTargetAtTime(fb, t, .08); lastFb = fb; }
    for (const k in PR) { const p = PR[k]; if (!p.a.au || !p.b.au || (p.c <= 0 && !CN[k])) continue; const c = cable(p); if (!c.n) continue; const v = p.c * c.k; if (Math.abs(v - c.v) > 1e-3) { c.n.gain.setTargetAtTime(v, t, .03); c.v = v; } }
    for (const k in CN) if (!PR[k] && CN[k].n && CN[k].v) { CN[k].n.gain.setTargetAtTime(0, t, .03); CN[k].v = 0; }
    // tejido: dos figuras encimadas se alternan muy rápido; de ahí sale un tercer timbre
    const wmax = {};
    for (const k in PR) {
      const p = PR[k]; if (FUSION || !p.a.au || !p.b.au || (p.w <= 0 && !WV[k])) continue; let c = WV[k];
      if (!c) { const osc = ctx.createOscillator(), ga = ctx.createGain(), gb = ctx.createGain(); osc.type = 'square'; ga.gain.value = 0; gb.gain.value = 0; osc.connect(ga); osc.connect(gb); ga.connect(p.a.au.wv.gain); gb.connect(p.b.au.wv.gain); osc.start(); c = WV[k] = { osc, ga, gb, v: 0 }; }
      const d = p.w * .5; if (Math.abs(d - c.v) > 1e-3) { c.ga.gain.setTargetAtTime(d, t, .03); c.gb.gain.setTargetAtTime(-d, t, .03); c.osc.frequency.setTargetAtTime(240 + 1500 * p.w, t, .05); c.v = d; }
      wmax[p.a.id] = Math.max(wmax[p.a.id] || 0, p.w); wmax[p.b.id] = Math.max(wmax[p.b.id] || 0, p.w);
    }
    const wk2 = Object.keys(WV);
    for (const k of wk2) { const c = WV[k]; if (PR[k] && PR[k].w > 0) continue; if (c.v) { c.ga.gain.setTargetAtTime(0, t, .03); c.gb.gain.setTargetAtTime(0, t, .03); c.v = 0; } else if (wk2.length > 16) { try { c.osc.stop(); c.osc.disconnect(); c.ga.disconnect(); c.gb.disconnect(); } catch (e) {} delete WV[k]; } }
    for (const f of F) if (f.au) { const b = 1 - .5 * (wmax[f.id] || 0); if (Math.abs(b - (f.au.lastWv == null ? 1 : f.au.lastWv)) > 1e-3) { f.au.wv.gain.setTargetAtTime(b, t, .03); f.au.lastWv = b; } }
  }
  // drone: un tono que no se corta; sus golpes lo hacen respirar
  function startDrone(f) { if (f.ty !== 'drone' || !f.au || !playing || f.in) return; stopDrone(f); const s = ctx.createBufferSource(); s.buffer = abuf(f); s.playbackRate.value = KR(); s.loop = true; f.au.cr.gain.cancelScheduledValues(0); f.au.cr.gain.value = .45; s.connect(f.au.g); s.start(); f.au.src = s; }
  function stopDrone(f) { const a = f.au; if (a && a.src) { try { a.src.stop(); a.src.disconnect(); } catch (e) {} a.src = null; } }
  function pulse(f, when, vel) { const g = f.au.cr.gain; g.cancelScheduledValues(when); g.setValueAtTime(.45 + .55 * vel, when); g.setTargetAtTime(.4, when + .03, STEP * .7); hits.push([when, f.id]); }
  /* comer: la figura fuerte se traga a la suave y la va soltando en pedacitos, a su propio ritmo. Es reversible */
  function tryEat(f) { return; // ahora encimar siempre fusiona (comer quedó fuera)
    if (f.in) return;
    for (const o of F) {
      if (o === f || o.in) continue; const [x1, y1] = px(f), [x2, y2] = px(o);
      if (Math.hypot(x1 - x2, y1 - y2) > .7 * Math.max(rad(f), rad(o)) || Math.min(f.vol, o.vol) / Math.max(f.vol, o.vol) >= .75) continue;
      const big = f.vol > o.vol ? f : o, small = big === f ? o : f; if (EAT[small.id]) continue; // quien ya comió no puede ser comida
      small.in = big.id; small.bites = 24; small.until = gStep + 128; stopDrone(small); sel.delete(small.id); sel.add(big.id); after(); toast(LBL[big.ty], 'se comió a ' + LBL[small.ty]); return;
    }
  }
  function release(e, pulled, quiet) {
    const h = F.find((q) => q.id === e.in); e.in = null;
    if (!pulled && h) { const an = Math.random() * 6.283; e.x = c01(h.x + Math.cos(an) * 60 / A.w); e.y = c01(h.y + Math.sin(an) * 60 / A.h); if (!quiet) toast(LBL[e.ty], 'volvió'); }
    startDrone(e); if (!quiet) after();
  }
  function bite(host, when) {
    const es = EAT[host.id]; if (!es) return;
    for (const e of es) {
      if (!e.au) continue;
      let b; if (e.ty === 'acido') { const key = 'ab:' + e.v; b = cache[key]; if (!b) { const r = render('acido', e.v); b = ctx.createBuffer(1, r.L.length, SR); b.getChannelData(0).set(r.L); cache[key] = b; } } else b = abuf(e);
      const dur = STEP * .75, off = Math.random() * Math.max(0, Math.min(b.duration - dur, .7)), s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b; g.gain.setValueAtTime(.9 * Math.min(1.5, e.vol / host.vol + .6), when); g.gain.setTargetAtTime(0, when + dur - .02, .006);
      s.connect(g); g.connect(host.ty === 'acido' ? host.au.wv : host.au.g); s.start(when, off, dur); s.onended = () => { try { g.disconnect(); } catch (er) {} };
      if (--e.bites <= 0 || gStep >= e.until) rel.push(e);
    }
  }
  const SZP = { clap808: 1, clapgrande: 1, palmas: 1, clapgate: 1, clapseco: 1, palmasflam: 1, claptrap: 1, clapsnare: 1, palmmute: 1, slap: 1, perro: 1, delfin: 1, cigarra: 1, murcielago: 1, granizo: 1, hojas: 1, tren: 1, obra: 1, skate: 1, monedas: 1, spray: 1, plastico: 1, corcho: 1, glitch: 1, pelota: 1, cremallera: 1, latigo: 1, achis: 1, dhol: 1, surdo: 1, agogo: 1, guacharaca: 1, claves: 1, timbales: 1, talkingdrum: 1, castanuelas: 1, darbuka: 1, bodhran: 1, tamburello: 1, taiko: 1, cuica: 1, kick: 1, hat: 1, perc: 1, zap: 1, palmada: 1, rimshot: 1, cencerro: 1, shaker: 1, pandereta: 1, crash: 1, ride: 1, snarebreak: 1, chasquido: 1, tr909: 1, speak: 1, guira: 1, dembow: 1, jungle: 1, campana: 1, bombo: 1, cununo: 1, guasa: 1, bomba: 1, tabla: 1, gong: 1, maracas: 1, cajon: 1, djembe: 1, risset: 1, impacto: 1, grito: 1, madera: 1, piedra: 1, papel: 1, agua: 1, trueno: 1, pulsar: 1, geiger: 1, latido: 1, pisada: 1, aplauso: 1, grillo: 1, rana: 1, beatbox: 1, semaforo: 1, teclado: 1, reloj: 1, gated80: 1, tamborgigante: 1 };
  const CHD = { honky: 1, rhodes: 1, metales: 1, tanpura: 1, bandoneon: 1, flamenca: 1, fisarmonica: 1, acorde: 1, stab: 1, piano: 1, pad: 1, prophet: 1, hammond: 1, vocoder: 1, arpegiador: 1, cuerdas: 1, rave: 1, garage: 1, synthwave: 1, sanjuanito: 1, charango: 1, shepard: 1, fibonacci: 1, primos: 1, fractal: 1, tapestop: 1, hielo: 1, braam: 1, radio40: 1, cinta60: 1, coro: 1 };
  const RIFF = { llorona: [0, 3, 5, 7, 10, 7, 5, 3], surf: [0, 0, 7, 5, 3, 0, -2, 0], saxo: [0, 3, 5, 7, 5, 3, 0, -2], trompeta: [0, 7, 5, 3, 7, 12, 10, 7], armonica: [0, 3, 5, 6, 7, 5, 3, 0], talkbox: [0, 0, 5, 0, 7, 0, 3, 0], gfunk: [0, 3, 7, 10, 7, 5, 3, 0], bajo80: [0, 0, 0, -2, 0, 0, 3, -5], fretless: [0, 7, 5, 3, 0, -2, 0, 3], dub: [0, 0, -5, 0, 0, -2, 0, -5], powerchord: [0, 0, 5, 0, 3, 0, -2, 0], gato: [0, 3, 7, 5, 0, 10, 7, 3], buho: [0, 0, -2, 0, 3, 0, -2, -5], cueva: [0, 7, 12, 3, 10, 5, 15, 7], claxon: [0, 0, 5, 0, 0, 3, 0, -2], globo: [0, 5, 3, 7, 0, 10, 5, 3], tenedor: [0, 7, 12, 7, 3, 10, 7, 5], regla: [0, 0, 7, 0, 5, 0, 3, -2], liga: [0, 3, 5, 7, 5, 3, 0, -2], copa: [0, 7, 3, 10, 5, 12, 7, 3], botella: [0, 3, 5, 7, 10, 7, 5, 3], resorte: [0, 0, 7, 0, 5, 0, 12, 0], alien: [0, 7, 3, 10, 12, 7, 5, 3], burbuja: [0, 3, 7, 12, 7, 3, 10, 5], pato: [0, 0, 5, 0, 7, 0, 3, 0], tobogan: [0, 5, 7, 12, 7, 5, 3, 0], telefono: [0, 0, 0, 5, 0, 0, 3, 0], motosierra: [0, 0, -2, 0, 3, 0, -5, 0], tuvoz: [0, 0, 7, 0, 5, 0, 3, -2], pingullo: [0, 3, 5, 7, 5, 3, 0, 7], launeddas: [0, 2, 3, 5, 3, 2, 0, -2], bansuri: [0, 3, 5, 7, 10, 7, 5, 3], shamisen: [0, 0, 7, 5, 0, 3, 0, -2], kora: [0, 7, 3, 10, 7, 12, 5, 3], erhu: [0, 3, 5, 3, 7, 5, 3, 0], guzheng: [0, 5, 7, 12, 7, 5, 3, 0], gamelan: [0, 3, 7, 8, 7, 3, 0, -5], oud: [0, 1, 4, 5, 7, 5, 4, 1], ney: [0, 1, 3, 5, 3, 1, 0, -2], tinwhistle: [0, 2, 3, 5, 7, 5, 3, 2], mandolina: [0, 3, 7, 3, 12, 7, 5, 3], zampogna: [0, 2, 3, 5, 3, 2, 0, -2], shakuhachi: [0, 3, 5, 7, 5, 3, 0, -2], gramofono: [0, 3, 7, 5, 3, 0, -2, 0], cajamusica: [0, 7, 12, 7, 3, 7, 10, 7], alreves: [0, 3, 7, 10], disco70: [0, 0, 0, 0, 3, 3, 5, 5], ascensor: [0, 0, 5, 0, 7, 0, 3, 0], theremin: [0, 3, 7, 12, 10, 7, 5, 3], timbal: [0, 0, -5, 0, 0, -7, 0, -5], silbido: [0, 3, 7, 5, 3, 0, 7, 12], ballena: [0, 0, -5, 0, 3, 0, -2, 0], pajaro: [0, 5, 7, 12, 7, 5, 0, 3], sputnik: [0, 0, 0, 0, 12, 0, 0, 0], sonar: [0, 0, 7, 0, -5, 0, 3, 0], vidrio: [0, 7, 3, 12, 10, 7, 5, 3], metal: [0, 0, 5, 0, 7, 0, 3, 0], goma: [0, 0, 7, 0, 5, 0, 3, -5], bambu: [0, 3, 0, 7, 5, 0, 10, 7], gota: [0, 7, 12, 3, 10, 5, 15, 7], sub: [0, 0, 0, -2, 0, 0, 3, -5], pi: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6, 2, 6, 4, 3, 3, 8, 3, 2, 7, 9, 5].map((d) => [0, 2, 3, 5, 7, 8, 10, 12, 14, 15][d]), marimba: [0, 7, 12, 7, 3, 7, 10, 7], kalimba: [0, 3, 7, 12, 10, 7, 3, 5], handpan: [0, 7, 3, 5, 10, 7, 0, 12], steel: [0, 3, 7, 3, 12, 10, 7, 5], campanas: [0, 7, 0, 3, 0, 5, 0, -2], zampona: [0, 3, 0, 5, 7, 5, 3, 0], gaita: [0, 3, 5, 7, 5, 3, 0, -2], sitar: [0, 1, 3, 7, 5, 3, 1, 0], koto: [0, 5, 7, 8, 12, 8, 7, 5], berimbau: [0, 0, 2, 0, 0, 2, 2, 0], rondador: [0, 3, 5, 7, 10, 7, 5, 3], quena: [0, 3, 7, 5, 3, 0, -2, 0], marimbae: [0, 7, 3, 7, 10, 7, 12, 7], bocina: [0, 0, 7, 0, 5, 0, 0, -2], logdrum: [0, 0, 7, 0, 5, 0, 3, -2], guaracha: [0, 0, 0, 7, 0, 0, 5, 3], psy: [0, 0, 0, 0, 0, 0, 3, 0], flauta: [0, 3, 7, 10, 12, 10, 7, 5], footwork: [0, 0, -2, 0, 3, 0, -5, 0], hardstyle: [0, 0, 3, 0, 7, 5, 3, -2], baile: [0, 0, 5, 0, 7, 0, 3, 0], dx7: [0, 7, 3, 10, 12, 7, 5, 3], moog: [0, 0, 12, 0, -2, 0, 3, 0], sh101: [0, 12, 0, 0, 12, 0, 10, 12], clavinet: [0, 3, 0, 7, 0, 10, 5, 3], conga: [0, 0, 7, 0, 5, 0, 3, 0], bongo: [0, 7, 0, 12, 0, 7, 5, 0], tom: [0, -5, -7, 0, -2, -5, 0, -7], organo: [0, 0, 7, 0, 10, 12, 0, 3], reese: [0, 0, 0, -2, 0, 3, 0, -5], super: [0, 7, 12, 7, 3, 10, 15, 10], tr808: [0, 0, -2, 0, 3, -5, 0, 7], sirena: [0, 7, 5, 12], hoover: [0, 0, 3, 0, -2, 0, 5, 3] }, MONO = { bajo80: 1, fretless: 1, dub: 1, llorona: 1, saxo: 1, trompeta: 1, gfunk: 1, vozgrito: 1, vozopera: 1, vozlamento: 1, vozcoro: 1, lobo: 1, vaca: 1, gallo: 1, elefante: 1, volcan: 1, terremoto: 1, cascada: 1, geiser: 1, mosquito: 1, cigarra: 1, copa: 1, motosierra: 1, ovni: 1, cohete: 1, monstruo: 1, churo: 1, didgeridoo: 1, tanpura: 1, zampogna: 1, ktechno: 1, krumble: 1, khouse: 1, kminimal: 1, kclasico: 1, kduro: 1, disco70: 1, modem90: 1, campanagigante: 1, cuerdainf: 1, metro: 1, alarma: 1, lavadora: 1, braam: 1, theremin: 1, respiracion: 1, abeja: 1, ballena: 1, pulsar: 1, gravitacional: 1, jupiter: 1, geiger: 1, morse: 1, lluvia: 1, viento: 1, fuego: 1, ola: 1, sub: 1, riser: 1, bajada: 1, shepard: 1, logdrum: 1, guaracha: 1, psy: 1, footwork: 1, moog: 1, sh101: 1, bajo: 1, organo: 1, reese: 1, wobble: 1, tr808: 1, sirena: 1, hoover: 1 }, WRIFF = [0, 0, -2, 0, 3, 0, -5, 0], WPER = [2, 1, 4, 2, 4 / 3, 1, 2, 4], WB = {};
  function wobBuf(f, step) {
    const q = Math.max(0, stepsOf(f).indexOf(step)), d = fdeg(f), sm = mvSemi(WRIFF[(q + f.v) % WRIFF.length], d) + semi(d), pi = q % WPER.length, key = f.v + ':' + sm + ':' + pi; if (WB[key]) return WB[key];
    cap(WB, 40); const p = BANK.wobble[f.v][1], r = renderWith('wobble', Object.assign({}, p, { root: p.root * Math.pow(2, sm / 12), per: STEP * WPER[pi], len: STEP * 8 })), b = ctx.createBuffer(2, r.L.length, SR); b.getChannelData(0).set(r.L); b.getChannelData(1).set(r.R); return (WB[key] = b);
  }
  /* FUSIÓN: dos figuras encimadas (de volumen parecido) se cruzan: cada una suena con el ritmo propio y el timbre de la otra. Más encima = más mezcla */
  const FUSION = true, FUV = new Set();
  function cruzar(a, c, w) { const n = Math.min(a.length, Math.floor(SR * 2)), out = new Float32Array(n), NBd = 12, bs = []; let pa = 0;
    for (let k = 0; k < NBd; k++) { const fc = 150 * Math.pow(6000 / 150, k / (NBd - 1)); bs.push({ m: bp1(fc, 5), c: bp1(fc, 5), e: 0 }); }
    const at = Math.exp(-1 / (SR * .003)), rl = Math.exp(-1 / (SR * .04)), cl = c.length || 1; let po = 0;
    for (let i = 0; i < n; i++) { const x = a[i], cv = c[i % cl]; pa = Math.max(pa, Math.abs(x)); let y = 0; for (const b of bs) { const v = Math.abs(b.m(x)); b.e = v > b.e ? at * b.e + (1 - at) * v : rl * b.e + (1 - rl) * v; y += b.c(cv) * b.e; } out[i] = y; po = Math.max(po, Math.abs(y)); }
    const g = po > 0 ? pa / po : 0; for (let i = 0; i < n; i++) out[i] = (1 - w) * a[i] + w * out[i] * g; return out; }
  function fuPar(f) { let best = null; for (const nb0 of NB[f.id] || []) { const o = nb0.o; if (nb0.p.w >= .1 && o.au && !o.in && o.ty !== 'acido' && o.ty !== 'drone' && o.ty !== 'bajo' && (!best || nb0.p.w > best.p.w)) best = nb0; } return best ? { o: best.o, q: Math.min(4, Math.ceil(best.p.w * 4)) } : null; }
  function fuBuf(f, o, q, own) { const key = 'fu:' + f.ty + smpK(f) + ':' + f.v + ':' + o.ty + smpK(o) + ':' + o.v + ':' + q + '~' + BR.tk + (BR.maj ? 'M' : ''); if (cache[key]) return cache[key];
    if (!RQ[key]) { RQ[key] = 1; JQ.push(() => { delete RQ[key]; if (!ctx || cache[key]) return; const ob = abuf(o); const r = cruzar(own.getChannelData(0), ob.getChannelData(0), q / 4); const b = ctx.createBuffer(2, r.length, SR); b.getChannelData(0).set(r); b.getChannelData(1).set(r); cacheCabe(); cache[key] = b; }); } return null; }
  function fuAviso() { for (const k in PR) { const p = PR[k]; if (p.w >= .1 && !FUV.has(k)) { FUV.add(k); toast('FUSIÓN', LBL[p.a.ty] + ' + ' + LBL[p.b.ty] + ' · sepáralas de a poco para cambiar la mezcla', 1); } } for (const k of [...FUV]) if (!PR[k] || PR[k].w < .05) FUV.delete(k); }
  function fire(f, when, vel, step, off, rm, nota) {
    const a = f.au; if (!a) return; const ex = (nota !== undefined && tonoF(f)) || (f.ty === 'tuvoz' && !tonoF(f)); // un recorte sin tono suena tal cual: sin grados ni acordes
    const s = ctx.createBufferSource(); let bf = null, tr = 0; const og = ex ? null : orOf(f); if (og && (CHD[f.ty])) bf = obuf(f, og); else if (CHD[f.ty] && !ex) { const d = fdeg(f); if (d) { bf = cbuf(f, d); if (!bf) tr = semi(d); } } if (f.ty === 'wobble' && step !== undefined) bf = wobBuf(f, step); { let B0 = bf || (f.ty === 'bajo' ? abuf(f, bdeg(f)) : abuf(f, 0, RU[f.id] && RU[f.id].k === 'elec')); const fu = f.ty !== 'bajo' && f.ty !== 'drone' ? fuPar(f) : null; if (fu) { const fb = fuBuf(f, fu.o, fu.q, B0); if (fb) B0 = fb; } s.buffer = B0; } if (tr) s.playbackRate.value = Math.pow(2, tr / 12); if (SZP[f.ty]) s.playbackRate.value = Math.pow(2, (5 - szi(f)) * .08);
    if (RIFF[f.ty] && !ex) { const d = fdeg(f), q = Math.max(0, stepsOf(f).indexOf(step)), pn = RIFF[f.ty][((f.ty === 'pi' ? (f.pc = ((f.pc || 0) + 1) % 3200) : q) + f.v + (f.rsp ? 3 * f.rsp : 0)) % RIFF[f.ty].length], nr = notaRegla(f, pn); s.playbackRate.value = Math.pow(2, ((nr === null ? mvSemi(pn, d) : nr) + semi(d)) / 12); }
    if (f.ty === 'bleep' && !ex) { const d = fdeg(f), ex = f.dz && duSteps(f).includes(step) && !stepsOf(f).includes(step), pn = ex ? [3, 7, 15][(step | 0) % 3] : PENT[(Math.max(0, step | 0) * 5 + f.v) % PENT.length], nr = notaRegla(f, pn); s.playbackRate.value = nr !== null ? Math.pow(2, (nr + semi(d)) / 12) : og ? Math.pow(2, oNote(og, CONT[Math.max(0, stepsOf(f).indexOf(step)) % 16]) / 12) : Math.pow(2, (mvSemi(pn, d) + semi(d)) / 12); }
    if (f.dz && f.dz.oct && (f.ty === 'bleep' || f.ty === 'stab' || f.ty === 'acorde')) s.playbackRate.value *= 2;
    if (f.ty === 'bajo') a.deg = bdeg(f);
    if (rm && tonoF(f)) s.playbackRate.value *= rm; // la altura por posición no mueve un recorte sin tono
    if (ex && nota !== undefined && tonoF(f)) s.playbackRate.value *= Math.pow(2, nota / 12);
    if (BR.key && tonoF(f)) s.playbackRate.value *= KR();
    const g = ctx.createGain(); g.gain.value = vel; s.connect(g); g.connect(a.g); s.start(when, off || 0);
    if (MONO[f.ty]) { if (a.prev) { try { a.prev[1].gain.setTargetAtTime(0, Math.max(0, when - .006), .002); a.prev[0].stop(when + .03); } catch (e) {} } a.prev = [s, g]; }
    live.add(s); s.onended = () => { live.delete(s); try { g.disconnect(); } catch (e) {} };
    if (window.__fireLog) window.__fireLog.push({ id: f.id, ty: f.ty, t: when, v: +vel.toFixed(3), r: +s.playbackRate.value.toFixed(4), step });
    hits.push([when, f.id]); window.__fires = (window.__fires || 0) + 1; const BI = window.__byId || (window.__byId = {}); BI[f.id] = (BI[f.id] || 0) + 1;
  }

  /* ---------- líneas: el híbrido de las dos figuras, movido por la vibración ---------- */
  const plk = new Set(), RATE = [2, 2, 2, 1, 1, 1, .5, .5, .25, .25].map((k) => 1 / (STEP * k)), SRC = {}, PL = {};
  function strInfo(p) {
    const [x1, y1] = px(p.a), [x2, y2] = px(p.b); let ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; ang = ((ang % 180) + 180) % 180;
    const mode = ang < 22.5 || ang >= 157.5 ? 'eco' : ang < 67.5 ? 'azar' : ang < 112.5 ? 'doble' : 'revés', idx = Math.max(0, Math.min(9, Math.floor((1 - p.d / R) * 10)));
    return { idx, rate: RATE[idx], mode };
  }
  function srcOf(f) {
    const key = f.ty + smpK(f) + f.v; if (SRC[key]) return SRC[key];
    cap(SRC, 60);
    const src = f.ty === 'acido' ? render('acido', f.v).L : abuf(f).getChannelData(0); let s0 = 0;
    while (s0 < src.length - 1 && Math.abs(src[s0]) < .02) s0++;
    return (SRC[key] = src.subarray(s0));
  }
  function pluckBuf(idx, rev, a, b) {
    const key = idx + (rev ? 'r' : '') + a.ty + smpK(a) + a.v + b.ty + smpK(b) + b.v; if (PL[key]) return PL[key];
    cap(PL, 60);
    const X = srcOf(a), Y = srcOf(b), n = Math.floor(SR * .7), y = new Float32Array(n), fv = RATE[idx], flt = new SVF(), d = new Float32Array(256); let w = 0, pk = 0;
    for (let i = 0; i < n; i++) {
      const ta = X[i] || 0, tb = Y[i] || 0, h = (ta + tb) * .5 + ta * tb * 1.5, t = i / SR, v = Math.exp(-t * 3.5) * Math.sin(2 * Math.PI * fv * t);
      d[w] = h; const rp = w - (60 + 55 * v) + 256, i0 = Math.floor(rp), fr = rp - i0, hd = d[i0 & 255] * (1 - fr) + d[(i0 + 1) & 255] * fr; w = (w + 1) & 255;
      const s = flt.run((h + hd) * .6, 900 * Math.pow(2, 2.2 * v), 2).lp;
      y[i] = Math.tanh(s * 1.5) * (1 + .4 * v) * Math.exp(-t * 3); if (Math.abs(y[i]) > pk) pk = Math.abs(y[i]);
    }
    for (let i = 0; i < n; i++) y[i] *= .8 / (pk || 1) * Math.min(1, (n - i) / 3000);
    if (rev) y.reverse();
    const bf = ctx.createBuffer(1, n, SR); bf.getChannelData(0).set(y); return (PL[key] = bf);
  }
  function pluckFrom(f, when) {
    for (const nn of nb(f)) {
      const p = nn.p; if (p.c < .03 || plk.has(p.key)) continue; plk.add(p.key);
      const s = strInfo(p), g = p.k * .5;
      const go = (w, gain, rev) => { const n = ctx.createBufferSource(), gn = ctx.createGain(); n.buffer = pluckBuf(s.idx, rev, p.a, p.b); gn.gain.value = gain; n.connect(gn); gn.connect(strG); n.start(w); n.onended = () => { try { gn.disconnect(); } catch (e) {} }; strQ.push([w, p.key]); };
      if (s.mode === 'eco') { go(when + STEP * 3, g, 0); go(when + STEP * 6, g * .5, 0); }
      else if (s.mode === 'doble') { go(when, g, 0); go(when + STEP * .5, g * .7, 0); }
      else if (s.mode === 'revés') go(when, g, 1);
      else if (Math.random() < .5) go(when, g, 0);
    }
  }

  /* ---------- duende: pasos que regala, compás, camino ---------- */
  const ADG = new WeakMap();
  function acidDeg(p, d) { if ((!d && !BR.maj) || !p) return p; let o = ADG.get(p); if (!o) ADG.set(p, (o = {})); const kk = d + (BR.maj ? 'M' : ''); return o[kk] || (o[kk] = p.map((q) => (q ? [mvSemi(q[0], d), q[1], q[2]] : 0))); }
  const ASL = new WeakMap();
  function acidSl(p) { if (!p) return p; let o = ASL.get(p); if (!o) ASL.set(p, (o = p.map((q) => (q ? [q[0], q[1], 1] : 0)))); return o; }
  function duSteps(f) {
    const z = f.dz; if (!z || !z.add || !DUX[f.ty]) return NONE;
    const c = Math.round(z.add * DUX[f.ty] * (BR.energy > .7 ? .5 : 1)); if (c <= 0) return NONE;
    const key = sig(f) + ':' + c; if (z.k === key) return z.st;
    const n = len(f), own = stepsOf(f); z.k = key; z.st = ALEG.filter((q) => q < n && !own.includes(q)).slice(0, c); return z.st;
  }
  function keepSteps(f) {
    const z = f.dz, own = stepsOf(f), kn = Math.max(1, Math.ceil(own.length * (1 - .6 * z.thin))), key = sig(f) + ':' + kn; if (z.kk === key) return z.ks;
    z.kk = key; z.ks = own.slice().sort((a, b) => acc(f, b) - acc(f, a) || a - b).slice(0, kn); return z.ks;
  }
  const duPx = (d) => [A.x + d.x * A.w, A.y + d.y * A.h], RDU = (d) => R * .7 * d.vol;
  function duField(bar) {
    for (const f of F) {
      const parts = []; if (!f.in) for (const d of DU) { const [dx, dy] = duPx(d), [fx, fy] = px(f), q = 1 - Math.hypot(dx - fx, dy - fy) / RDU(d); if (q > 0) parts.push({ w: q, ch: d.ch, id: d.id, or: d.or }); }
      if (!parts.length) { f.dz = null; continue; }
      parts.sort((a, b) => b.w - a.w);
      let act = parts; if (parts.length > 1 && !parts.every((p) => amigo(p.ch, parts[0].ch))) act = [parts[bar % parts.length]];
      const z = { w: 1, ch: act[0].ch, id: act[0].id, parts, act, al: 0, me: 0, ne: 0, so: 0, add: 0, thin: 0, rat: 0, spc: 0, late: 0, oct: 0, lift: 0, bri: 1, k: '', st: NONE, kk: '', ks: NONE };
      z.or = act.length > 1 ? oMerge(ORGK[act[0].or], ORGK[act[1].or]) : ORGK[act[0].or];
      f.dz = z;
    }
  }
  const DFX = { alegre: 'resuena(4).pliegue(2)', melanc: 'vocal(0.5).eco(0.35,6)', nervio: 'anillo(330).corte(16)', sonador: 'chorro(0.25).fase(0.5).sala(0.5)' };
  function duApply() {
    if (!ctx) return;
    for (const f of F) { const a = f.au; if (!a || !a.dst) continue; const want = f.dz && f.ty !== 'kick' ? f.dz.or.fx : ''; if (want === a.dfx) continue; a.dfx = want; try { applyFx(a.dst, want ? parseFx(want) : []); } catch (e) { a.dfx = ''; } }
  }
  const bdeg = (f) => fdeg(f) + (f.dz && f.dz.al ? 7 : 0);
  function gapOf(f, s) { const own = stepsOf(f), n = len(f), i = own.indexOf(s), nx = own[(i + 1) % own.length]; return Math.min(4, (((nx - s + n) % n) || n) * slow(f)); }
  const RQ = {};
  function obuf(f, og) {
    const ty = f.ty, v = f.v, key = ty + smpK(f) + ':' + v + ':o' + og.k; if (cache[key]) return cache[key];
    if (!RQ[key]) { RQ[key] = 1; setTimeout(() => { delete RQ[key]; if (!ctx || cache[key]) return; micDe(f); const p = BANK[ty][v][1], ints = [oNote(og, 0), oNote(og, 2), oNote(og, 4)]; if (ty === 'acorde') ints.push(oNote(og, 6)); const r = renderWith(ty, Object.assign({}, p, { ints })); const b = ctx.createBuffer(2, r.L.length, SR); b.getChannelData(0).set(r.L); b.getChannelData(1).set(r.R); cacheCabe(); cache[key] = b; }, 0); }
    return null;
  }
  function cbuf(f, d) {
    const ty = f.ty, v = f.v, key = ty + ':' + v + ':d' + d + '~' + BR.tk + (BR.maj ? 'M' : ''); if (cache[key]) return cache[key];
    if (!RQ[key]) { RQ[key] = 1; JQ.push(() => { delete RQ[key]; if (!ctx || cache[key]) return; const p = BANK[ty][v][1], r = renderWith(ty, Object.assign({}, p, { root: p.root + semi(d), ints: p.ints.map((q) => mvSemi(q, d)) })); const b = ctx.createBuffer(2, r.L.length, SR); b.getChannelData(0).set(r.L); b.getChannelData(1).set(r.R); cacheCabe(); cache[key] = b; }); }
    return null;
  }
  function prewarm(bar) {
    const nd = degAt(bar + 1);
    for (const f of F) { if (!f.au || f.in) continue; if (f.dz && f.dz.or) { if (CHD[f.ty]) obuf(f, f.dz.or); continue; } const d = nd + (f.dz ? f.dz.lift + (f.dz.al && f.ty === 'bajo' ? 7 : 0) : 0); if (!d) continue; if (CHD[f.ty]) cbuf(f, d); else if (f.ty === 'bajo') setTimeout(() => { if (ctx && f.au) abuf(f, d); }, 0); }
  }
  function applySuelo(k) { if (!SUELOS[k]) return; BR.su = k; BR.pend = null; if (!playing) { BR.bpm = bpmMeta(); BR.tk = Math.round(BR.bpm); setStep(60 / BR.bpm / 4); } try { localStorage.setItem('lienzo-suelo', k); } catch (e) {} paintSuelo(); }
  function setSuelo(k) { if (!SUELOS[k] || k === BR.su) { BR.pend = null; paintSuelo(); return; } if (playing) { BR.pend = k; paintSuelo(); } else { applySuelo(k); computeK(); liveParams(); } }
  function paintTono() { const b = $('ton'); if (!b) return; const nm = (k) => TONOS.find((t) => t[1] === k)[0]; const mj = BR.majPend !== null ? BR.majPend : BR.maj, q = (x) => (x ? ' M' : ' m'); b.textContent = '♪ ' + (BR.keyPend !== null ? nm(BR.keyPend) : nm(BR.key)) + q(mj); b.classList.toggle('pend', BR.keyPend !== null || BR.majPend !== null); { const p = $('tonp'); if (p) [...p.querySelectorAll('button')].forEach((x) => { const k = x.dataset.k, md = x.dataset.m; x.classList.toggle('on', k !== undefined ? +k === (BR.keyPend !== null ? BR.keyPend : BR.key) : (md === 'M') === mj); }); } const mo = $('mod'); if (mo) { const nx = BR.majPend !== null ? BR.majPend : BR.maj; mo.textContent = BR.majPend !== null ? (nx ? '→ MAYOR' : '→ MENOR') : BR.maj ? 'MAYOR' : 'MENOR'; mo.classList.toggle('pend', BR.majPend !== null); mo.setAttribute('aria-pressed', !!nx); } }
  function paintSuelo() { { const p = $('sup'); if (p) for (const x of p.querySelectorAll('button[data-k]')) { x.classList.toggle('on', x.dataset.k === BR.su); x.classList.toggle('pend', x.dataset.k === BR.pend); } } const b = $('sub'); if (!b) return; b.textContent = (BR.pend ? SU().n + ' → ' + SUELOS[BR.pend].n : SU().n) + ' · ' + (Math.abs(BR.bpm - Math.round(BR.bpm)) > .05 ? BR.bpm.toFixed(1) : Math.round(BR.bpm)); b.classList.toggle('pend', !!BR.pend); }
  function tempoPaso(when) { // el tempo se acerca al del suelo de a poco, un compás a la vez
    const tg = MODO === 'tocar' && MZ.bpm ? MZ.bpm : bpmMeta(); if (Math.abs(tg - BR.bpm) < .01) return;
    const d = tg - BR.bpm, paso = Math.sign(d) * Math.min(Math.abs(d), MODO === 'tocar' ? Math.max(.5, Math.abs(d) / 8) : Math.max(3, Math.abs(d) / 3)); BR.bpm = Math.abs(d) <= Math.abs(paso) ? tg : BR.bpm + paso;
    setStep(60 / BR.bpm / 4); start = when - gStep * STEP; if (BR.bpm === tg) BR.tk = Math.round(tg); // los sonidos se rehacen solo al llegar al tempo nuevo
    for (const f of F) if (f.ty === 'acido' && f.au) f.au.set({ start, step: STEP * slow(f) });
    if (DLY) { DLY[0].delayTime.setTargetAtTime(STEP * 3, when, .05); DLY[1].delayTime.setTargetAtTime(STEP * 3, when, .05); }
    if (BR.bpm === tg) setTimeout(() => { for (const f of F) if (f.au && (f.fx || f.col)) { try { applyFx(f.au, fxOf(f)); } catch (e) {} } }, 0);
    paintSuelo();
  }
  function barStart(bar, when) {
    mzCompas(bar, when);
    if (AUTO.on) setTimeout(() => autoBar(bar), 0);
    { const z = focoZ(); if (CAD && ESCP[z] === undefined && LOOPZ[z] === undefined) { const cs = escArr(z)[ESCN[z]], Lc = (cs && cs.len) || CAD; ARRP = cadBar < 0 ? 0 : Math.min(1, (bar - cadBar + 1) / Lc); if (cadBar < 0) cadBar = bar; else if (bar - cadBar >= Lc) { cadBar = bar; const full = escArr(z).map((s, i) => (s ? i : -1)).filter((i) => i >= 0); if (full.length >= 2) ESCP[z] = full[(full.indexOf(ESCN[z] === undefined ? -1 : ESCN[z]) + 1) % full.length]; } } } // set en cadena: la canción que suena pasa sola a su siguiente escena
    for (const z of Object.keys(ESCP)) { const i = ESCP[z]; delete ESCP[z]; escApply(i, z); }
    if (BR.pend) applySuelo(BR.pend);
    tempoPaso(when);
    if (LIVE.bajonPend !== null) { LIVE.bajon = LIVE.bajonPend; LIVE.bajonPend = null; setTimeout(() => { liveParams(); paintVivo(); }, Math.max(0, (when - ctx.currentTime) * 1000)); }
    if (LIVE.drop) { LIVE.drop = false; LHP.frequency.cancelScheduledValues(when); LHP.frequency.setValueAtTime(20, when); LHP.Q.cancelScheduledValues(when); LHP.Q.setValueAtTime(.7, when);
      if (!IMP) { const r = render('impacto', 1); IMP = ctx.createBuffer(2, r.L.length, SR); IMP.getChannelData(0).set(r.L); IMP.getChannelData(1).set(r.R); }
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = IMP; g.gain.value = .55; s.connect(g); g.connect(master); s.start(when); s.onended = () => { try { g.disconnect(); } catch (e) {} }; setTimeout(paintVivo, 0); }
    if (MOTpend !== null) { MOT = MOTpend; MOTpend = null; setTimeout(paintMotor, 0); }
    else if (MOT === 'vida' && bar > 0) vidaPaso();
    if (BR.majPend !== null) { BR.maj = BR.majPend; BR.majPend = null; SCALE = BR.maj ? SCM : SCm; for (const f of F) if (f.ty === 'acido' && f.au) acidParams(f, true); setTimeout(paintTono, 0); }
    if (BR.keyPend !== null) { BR.key = BR.keyPend; BR.keyPend = null; for (const f of F) { if (f.ty === 'acido' && f.au) acidParams(f, true); if (f.ty === 'drone' && f.au && f.au.src) f.au.src.playbackRate.setValueAtTime(KR(), when); } setTimeout(paintTono, 0); }
    { let ch = false; for (const f of F) if (f.wk) { f.mu = false; f.wk = false; ch = true; } if (ch) { computeK(); save(); setTimeout(paintUI, 0); } }
    BR.bar = bar; BR.deg = degAt(bar);
    let e = 0; for (const f of F) { if (!f.au || f.in) continue; const n = f.ty === 'bajo' ? PAT[bassPat(f)].length : f.ty === 'acido' ? 8 : f.ty === 'drone' ? 6 : stepsOf(f).length * 16 / len(f) / slow(f); e += Math.pow(f.vol, 1.2) * (.25 + n / 16); }
    BR.energy = c01(e / 7);
    for (const d of DU) { if (d.hold > 0) d.hold--; else if (d.arr && d.stay > 0) { d.stay--; if (d.tg) d.seen[d.tg] = bar; } }
    for (let i = 0; i < DU.length; i++) for (let j = i + 1; j < DU.length; j++) {
      const a = DU[i], b = DU[j], [ax, ay] = duPx(a), [bx, by] = duPx(b); if (Math.hypot(ax - bx, ay - by) > 74 || a.grab || b.grab) continue;
      meetQ.push([when, a.id, b.id, amigo(a.ch, b.ch)]); if (meetQ.length > 20) meetQ = meetQ.slice(-10);
      if (amigo(a.ch, b.ch)) { if (!b.hold && a.tg && b.tg !== a.tg) { b.tg = a.tg; b.stay = Math.max(2, a.stay); b.arr = false; } }
      else if (!b.hold) { let far = null, fd = -1; for (const f of F) { if (f.in) continue; const [fx, fy] = px(f), q = Math.hypot(fx - ax, fy - ay); if (q > fd) { fd = q; far = f; } } if (far && b.tg !== far.id) { b.tg = far.id; b.stay = DCH[b.ch].stay[0]; b.arr = false; } }
    }
    duField(bar);
    for (const f of F) if (f.dz && f.ty !== 'kick') for (const p of f.dz.act) duQ.push([when, p.id, f.id]);
    if (duQ.length > 90) duQ = duQ.slice(-45);
    barQ.push([when, bar, BR.deg, BR.energy]); if (barQ.length > 12) barQ = barQ.slice(-6);
    setTimeout(() => { liveParams(); duApply(); }, Math.max(0, (when - ctx.currentTime) * 1000 - 12));
  }
  function duMove(dt) {
    for (const d of DU) {
      d.tt += dt; if (d.tt > .09) { d.tt = 0; d.tr.push([d.x, d.y]); if (d.tr.length > 34) d.tr.shift(); }
      if (d.grab || !playing || d.hold > 0) continue;
      let t = d.tg ? F.find((f) => f.id === d.tg && !f.in) : null;
      if (!t || d.stay <= 0) {
        let best = null, bs = -1; const g = DCH[d.ch].gusto;
        for (const f of F) { if (f.in || (t && f === t && F.length > 1)) continue; const sc = (g[f.ty] || 1) * (1 + Math.min(8, BR.bar - (d.seen[f.id] === undefined ? -8 : d.seen[f.id]))); if (sc > bs) { bs = sc; best = f; } }
        t = best; d.tg = t ? t.id : null; d.n++; d.stay = DCH[d.ch].stay[d.n % 3]; d.arr = false;
      }
      if (!t) continue;
      const [fx, fy] = px(t), [x, y] = duPx(d); let ux = x - fx, uy = y - fy; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
      const gx = Math.max(A.x + 8, Math.min(A.x + A.w - 8, fx + ux * (rad(t) + 34))), gy = Math.max(A.y + 8, Math.min(A.y + A.h - 8, fy + uy * (rad(t) + 34))), ddx = gx - x, ddy = gy - y, dl = Math.hypot(ddx, ddy);
      if (dl < 5) { d.arr = true; continue; }
      const sp = Math.min(dl * 1.6, DCH[d.ch].sp) * dt, nx = x + ddx / dl * sp, ny = y + ddy / dl * sp; d.x = c01((nx - A.x) / A.w); d.y = c01((ny - A.y) / A.h);
    }
  }
  function addDu() {
    if (DU.length >= MAXD) return;
    let ch, og, n = 0; do { ch = CHK[Math.floor(Math.random() * CHK.length)]; og = ORG[Math.floor(Math.random() * ORG.length)].k; n++; } while (n < 30 && DU.some((q) => q.ch === ch || q.or === og));
    const d = mkDu(ch, [.5, .3, .7, .5][DU.length], [.4, .6, .6, .75][DU.length], 1, og);
    DU.push(d); dsel = d.id; sel.clear(); if (playing) { duField(BR.bar); liveParams(); duApply(); } saveDu(); paintUI();
  }
  function setCh(i) { const d = dsel && DU.find((q) => q.id === dsel); if (!d || !CHK[i] || d.ch === CHK[i]) return; d.ch = CHK[i]; d.tg = null; d.stay = 0; d.seen = {}; if (playing) { duField(BR.bar); liveParams(); duApply(); } saveDu(); paintUI(); }
  function setOrigin(i) { const d = dsel && DU.find((q) => q.id === dsel), o = ORG[i]; if (!d || !o || d.or === o.k) return; d.or = o.k; if (playing) { duField(BR.bar); liveParams(); duApply(); } saveDu(); paintUI(); }
  function nextCh(d) { d.ch = CHK[(CHK.indexOf(d.ch) + 1) % CHK.length]; d.tg = null; d.stay = 0; d.seen = {}; if (playing) { duField(BR.bar); liveParams(); duApply(); } saveDu(); paintUI(); }
  function removeDu() { DU = DU.filter((d) => d.id !== dsel); dsel = null; if (playing) duField(BR.bar); else for (const f of F) f.dz = null; liveParams(); duApply(); saveDu(); paintUI(); }
  const duHandle = (d) => { const [x, y] = duPx(d), q = (18 + 10 * d.vol) * Math.SQRT1_2; return [x + q, y + q]; };

  /* ---------- dormir figuras y escenas ---------- */
  function sleepSel() {
    const fs = F.filter((f) => sel.has(f.id) && !f.in); if (!fs.length) return;
    const allOff = fs.every((f) => f.mu && !f.wk);
    for (const f of fs) { if (allOff) { if (playing) f.wk = true; else f.mu = false; } else { f.mu = true; f.wk = false; } }
    after(); toast(allOff ? 'DESPIERTAN' : 'DUERMEN', allOff && playing ? 'al próximo compás' : String(fs.length));
  }
  /* ---------- ESCENAS: cada canción (barrio) tiene sus 8; fuera de los barrios hay otras 8. Viajan con la canción ---------- */
  let ESCZ = {}, ESC = [], escNow = -1, escPend = -1, CAD = 0, cadBar = -1; const CADN = [0, 8, 16, 32]; try { const c = +localStorage.getItem('lienzo-cadena'); if (CADN.includes(c)) CAD = c; } catch (e) {}
  try { let q = JSON.parse(localStorage.getItem('lienzo-escenas') || '[]'); if (q && q._p === 1) q = escUnpack(q); if (Array.isArray(q)) ESCZ = { '': q.slice(0, 8) }; else if (q && typeof q === 'object') for (const z in q) if (Array.isArray(q[z])) ESCZ[z] = q[z].slice(0, 8); } catch (e) {}
  const ESCN = {}, ESCP = {};
  const GUARD_ST = { t: Date.now(), donde: 'este navegador' }; let ESCSYNC = 0;
  const PROPSYNC = ['ty', 'x', 'y', 'v', 's', 'r', 'vol', 'fx', 'col', 'fr', 'tz', 'ed', 'sd', 'smp', 'rx', 'ry']; // lo que se copia a todas las escenas (todo menos si duerme)
  function escSync() { if (MODO === 'tocar' || window.__lzApplying) return; let z; try { z = zonaId(barrioCam()); } catch (e) { return; } const arr = ESCZ[z]; if (!arr || !arr.some(Boolean)) return;
    const now = escSnap(z), porK = new Map(now.F.map((o) => [o.k, o])); let cambio = false;
    const i = ESCN[z]; if (i !== undefined && arr[i] && Date.now() - ESCAPLICA > 600) { const n = Object.assign(now, { n: arr[i].n, len: arr[i].len }); if (JSON.stringify(n.F) !== JSON.stringify(arr[i].F)) { arr[i] = n; cambio = true; } }
    arr.forEach((sc, j) => { if (!sc || j === i) return; for (const q of sc.F) { const o = porK.get(q.k); if (!o) continue; for (const p of PROPSYNC) if (JSON.stringify(q[p]) !== JSON.stringify(o[p])) { if (o[p] === undefined) delete q[p]; else q[p] = JSON.parse(JSON.stringify(o[p])); cambio = true; } } });
    if (cambio) escGuarda(); }
  const escSyncPronto = () => { clearTimeout(ESCSYNC); ESCSYNC = setTimeout(() => { try { escSync(); } catch (e) {} }, 350); }; // por canción: la escena que suena y la que espera el compás
  const escArr = (z) => { if (!ESCZ[z]) ESCZ[z] = []; const a = ESCZ[z]; while (a.length < 8) a.push(null); return a; };
  function focoZ() { try { if (MODO === 'tocar' && BAR.length) return (MZ.xf < .5 ? MZ.a : MZ.b) || ''; return zonaId(barrioCam()); } catch (e) { return ''; } }
  function escFoco() { const z = focoZ(); ESC = escArr(z); escNow = ESCN[z] === undefined ? -1 : ESCN[z]; escPend = ESCP[z] === undefined ? -1 : ESCP[z]; return z; }
  // escenas compactas: cada figura distinta se guarda una vez por canción y las escenas solo dicen cuáles suenan (pesa ~8 veces menos)
  function escPack(o) { const out = { _p: 1, z: {} }; for (const z in o) { const t = [], ix = new Map(); out.z[z] = { t, s: o[z].map((sc) => { if (!sc) return null; const c = Object.assign({}, sc); c.F = (sc.F || []).map((f) => { const k = JSON.stringify(f); let i = ix.get(k); if (i === undefined) { i = t.length; t.push(f); ix.set(k, i); } return i; }); return c; }) }; } return out; }
  function escUnpack(q) { if (!q || q._p !== 1 || !q.z) return q; const o = {}; for (const z in q.z) { const e = q.z[z]; if (!e || !Array.isArray(e.s) || !Array.isArray(e.t)) continue; o[z] = e.s.map((sc) => (sc ? Object.assign({}, sc, { F: (sc.F || []).map((i) => e.t[i]).filter(Boolean) }) : null)); } return o; }
  let GFALLA = 0; function guardaFalla() { if (Date.now() - GFALLA < 60000) return; GFALLA = Date.now(); try { toast('NO SE GUARDÓ', 'el navegador está lleno · baja el set a un archivo en ⋯ → CANCIONES', 1); } catch (e) {} }
  const escGuarda = () => { try { histMarca(); } catch (e) {} try { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; localStorage.setItem('lienzo-escenas', JSON.stringify(escPack(o))); } catch (e) { guardaFalla(); } };
  const enZ = (f, z) => !f.in && (BAR.length ? zonaId(barrioDe(f)) : '') === z;
  const LOOPZ = {}; // por canción: la sección que se queda en loop
  let ARRP = 0; // por dónde va la escena que suena (0 a 1)
  const ESCNOM = ['INTRO', 'GROOVE', 'SUBIDA', 'DROP', 'DROP B', 'BREAK', 'DROP FINAL', 'SALIDA'], ESCLEN = [16, 16, 8, 16, 16, 8, 16, 16]; // el arreglo de una canción de club: cada parte con su largo
  const escSnap = (z) => { const b = z && BAR.find((q) => q.id === z); return { mo: MOT, su: BR.su, z, F: F.filter((f) => enZ(f, z)).map((f0) => { const f = f0.tw ? Object.assign({}, f0, { x: f0.tw.x1, y: f0.tw.y1, vol: f0.tw.v1 }) : f0; const o = { k: f.k, ty: f.ty, x: f.x, y: f.y, v: f.v, s: f.s, r: f.r, vol: f.vol, fx: f.fx || '', mu: !!f.mu, col: f.col || null, fr: f.fr || 1, tz: tzSave(f), ed: edSave(f), sd: f.sd, smp: f.smp, st: f.st || undefined }; if (b) { const [x, y] = px(f); o.rx = +(x - b.x).toFixed(1); o.ry = +(y - b.y).toFixed(1); } return o; }), D: z ? [] : DU.map(({ ch, x, y, vol, or }) => ({ ch, x, y, vol, or })) }; };
  function escSave(i, z) { if (z === undefined) z = focoZ(); { const o = escArr(z)[i], nw = escSnap(z); if (o) { if (o.n) nw.n = o.n; if (o.len) nw.len = o.len; } else nw.len = ESCLEN[i]; escArr(z)[i] = nw; } ESCN[z] = i; delete ESCP[z]; escGuarda(); escFoco(); paintEsc(); toast('ESCENA ' + (i + 1), 'guardada' + (z ? ' en ' + bNombre(BAR.find((b) => b.id === z)) : '') + ' · tócala después para volver aquí', 1); }
  let ESCAPLICA = 0;
  function escApply(i, z) {
    if (z === undefined) z = focoZ(); const sc = escArr(z)[i]; if (!sc) return; histPush(); ESCAPLICA = Date.now(); const b = z && BAR.find((q) => q.id === z); if (z && !b) return;
    for (const e of F) if (e.in) { try { release(e, false, true); } catch (er) { e.in = null; } }
    const old = F.filter((f) => enZ(f, z)), keep = F.filter((f) => !old.includes(f)), used = new Set(), next = [];
    const pos = (q) => (b && isFinite(q.rx) && isFinite(q.ry) ? [c01((b.x + q.rx - A.x) / A.w), c01((b.y + q.ry - A.y) / A.h)] : [q.x, q.y]);
    for (const q of sc.F.slice(0, MAXF)) {
      if (!TY.includes(q.ty)) continue; const P = pos(q); if (BAR.length && zonaId(barrioEn(A.x + P[0] * A.w, A.y + P[1] * A.h)) !== z) continue; // ese lugar ya es de otra canción
      let f = (kOk(q.k) && old.find((o) => o.k === q.k && !used.has(o))) || old.find((o) => o.ty === q.ty && !used.has(o) && !(kOk(q.k) && sc.F.some((w) => w.k === o.k)));
      if (f) { used.add(f); const v0 = f.v, fx0 = f.fx || '', col0 = JSON.stringify(f.col || null); f.tw = { x0: f.x, y0: f.y, v0: f.vol, x1: P[0], y1: P[1], v1: q.vol, t0: performance.now() / 1000, dur: playing ? STEP * 32 : .6 }; f.mv = null; f.ob = null; Object.assign(f, { tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: Number.isFinite(q.sd) ? q.sd | 0 : Number.isFinite(f.sd) ? f.sd : sdOk(null), smp: smpOk(q.smp), st: stOk(q.st), v: q.v, s: q.s, r: q.r, fx: q.fx || '', col: colOk(q.col), fr: [1, 2, 4, 8].includes(q.fr) ? q.fr : 1, mu: !!q.mu, wk: false, in: null });
        if (f.au) { if (v0 !== f.v) { if (f.ty === 'acido') acidPreset(f); else if (f.ty === 'drone') startDrone(f); } if (fx0 !== f.fx || col0 !== JSON.stringify(f.col || null)) { try { applyFx(f.au, fxOf(f)); } catch (er) {} } } }
      else { f = mk(q.ty, P[0], P[1], q.v, q.s, q.r, q.vol); if (kOk(q.k)) f.k = q.k; f.tz = tzLoad(q.tz); f.ed = edLoad(q.ed); f.sd = sdOk(q.sd); f.smp = smpOk(q.smp); f.st = stOk(q.st); f.fx = q.fx || ''; f.col = colOk(q.col); f.fr = [1, 2, 4, 8].includes(q.fr) ? q.fr : 1; f.mu = !!q.mu; if (ctx && activo(f)) { build(f); startDrone(f); } }
      q.k = f.k; if (!Number.isFinite(q.sd)) for (const sc2 of escArr(z)) for (const e2 of (sc2 && sc2.F) || []) if (e2.k === f.k && !Number.isFinite(e2.sd)) e2.sd = f.sd; /* la semilla del sonido queda fija en todas las escenas */ next.push(f); // la escena queda enlazada a esta figura
    }
    for (const o of old) if (!used.has(o)) unbuild(o);
    F = keep.concat(next); sel.clear(); dsel = null;
    if (!z) DU = (DUON ? sc.D || [] : []).filter((d) => DCH[d.ch]).slice(0, MAXD).map((d) => mkDu(d.ch, d.x, d.y, d.vol || 1, d.or));
    if (z === focoZ()) { if (SUELOS[sc.su] && sc.su !== BR.su) applySuelo(sc.su); if (MOTORES.includes(sc.mo) && sc.mo !== MOT) { MOT = sc.mo; MOTpend = null; paintMotor(); } }
    ESCN[z] = i; delete ESCP[z]; escGuarda(); escFoco(); computeK(); save(); saveDu(); paintUI(); paintEsc(); try { paintMz(); } catch (e) {} if (!histIgn) { clearTimeout(histT); histT = 0; histCur = estSnap(); } /* la escena nueva es la base, no un paso */
  }
  function escClear(i, z) { if (z === undefined) z = focoZ(); escArr(z)[i] = null; if (ESCN[z] === i) delete ESCN[z]; if (ESCP[z] === i) delete ESCP[z]; escGuarda(); escFoco(); paintEsc(); toast('ESCENA ' + (i + 1), 'vacía', 1); }
  function escTap(i, z) {
    if (z === undefined) z = focoZ(); if (!escArr(z)[i]) return escSave(i, z);
    if (playing) { if (ESCP[z] === i) delete ESCP[z]; else ESCP[z] = i; escFoco(); paintEsc(); try { paintMz(); } catch (e) {} if (ESCP[z] === i) toast('ESCENA ' + (i + 1), 'entra al próximo compás', 1); }
    else { escApply(i, z); liveParams(); toast('ESCENA ' + (i + 1), 'cargada', 1); }
  }
  function escCarga(q) { q = escUnpack(q); for (const k of Object.keys(ESCN)) delete ESCN[k]; for (const k of Object.keys(ESCP)) delete ESCP[k]; ESCZ = {}; if (q && typeof q === 'object' && !Array.isArray(q)) for (const z in q) if (Array.isArray(q[z])) ESCZ[z] = q[z].slice(0, 8); escGuarda(); escFoco(); paintEsc(); }
  /* ===== AUTO: el lienzo arma y cambia la música solo, sin fin (para dejarlo horas) ===== */
  const AUTO = { on: false, b0: -1, log: [] };
  const APOOL = { k: ['kick', 'ktechno', 'khouse', 'kminimal', 'kclasico', 'krumble'], p: ['hat', 'perc', 'palmada', 'shaker', 'rimshot', 'conga', 'ride', 'tr909', 'claves', 'bongo', 'pandereta', 'chasquido', 'glitch', 'monedas', 'plastico'], b: ['bajo', 'reese', 'sub', 'acido', 'moog', 'sh101', 'tr808'], m: ['bleep', 'dx7', 'kalimba', 'marimba', 'pad', 'piano', 'stab', 'acorde', 'cuerdas', 'prophet', 'handpan', 'steel', 'flauta', 'rave', 'hammond', 'clavinet', 'alien', 'resorte', 'burbuja', 'tenedor', 'copa', 'botella', 'gato'] };
  const ASU = { afro: { p: ['djembe', 'conga', 'shaker', 'tabla'], m: ['kalimba', 'marimba', 'kora'] }, amapiano: { b: ['logdrum'], m: ['piano', 'pad', 'kalimba'] }, reggaeton: { p: ['dembow', 'guira'] }, cumbia: { p: ['guacharaca', 'guira', 'maracas'], m: ['gaita', 'marimbae', 'bandoneon'] }, dnb: { p: ['jungle', 'hat'], b: ['reese', 'sub'] }, techno: { k: ['ktechno', 'krumble'], b: ['acido', 'reese'] }, melodico: { m: ['pad', 'cuerdas', 'dx7', 'arpegiador'] }, electro: { b: ['tr808', 'sh101'], m: ['bleep', 'synthwave'] } };
  const ASUELOS = ['minimal', 'groove', 'lofi', 'tech', 'oscuro', 'melodico', 'electro', 'techno', 'afro', 'amapiano', 'garage', 'cumbia', 'reggaeton', 'dnb'];
  const aRnd = (a) => a[Math.floor(Math.random() * a.length)];
  const aPick = (fam) => { const s = ASU[BR.su], pool = s && s[fam] && Math.random() < .65 ? s[fam] : APOOL[fam]; let ty = aRnd(pool); if (!TY.includes(ty)) ty = aRnd(APOOL[fam]); return ty; };
  function aAdd(ty) { add(ty); sel.clear(); after(); AUTO.log.push('+' + ty); }
  function aQuitar(f) { sel.clear(); sel.add(f.id); removeSel(); AUTO.log.push('-' + f.ty); }
  function aVar(f) { sel.clear(); sel.add(f.id); setSound(Math.floor(Math.random() * 20)); sel.clear(); after(); AUTO.log.push('~' + f.ty); }
  function autoBar(bar) {
    if (!AUTO.on || !playing) return; if (AUTO.b0 < 0) AUTO.b0 = bar; const r = (bar - AUTO.b0) % 64, vivas = F.filter((f) => enZ(f, focoZ())), cnt = { k: 0, p: 0, b: 0, m: 0 }; for (const f of vivas) cnt[famPad(f)]++;
    if (r === 0 && bar > AUTO.b0) { // tema nuevo: otro suelo, a veces otro tono o modo, y cambia parte del elenco
      const i = ASUELOS.indexOf(BR.su), nx = ASUELOS[Math.max(0, Math.min(ASUELOS.length - 1, (i < 0 ? 0 : i) + aRnd([-2, -1, 1, 2])))]; setSuelo(nx === BR.su ? aRnd(ASUELOS) : nx);
      if (Math.random() < .3) { const k = (((BR.key + aRnd([5, 7, -5, 2])) % 12) + 12) % 12, t = TONOS.find((q) => (((q[1] % 12) + 12) % 12) === k); if (t) { BR.keyPend = t[1]; paintTono(); } }
      if (Math.random() < .2) { BR.majPend = !BR.maj; paintTono(); }
      const cambia = vivas.filter((f) => !KICKS.has(f.ty)).sort(() => Math.random() - .5).slice(0, 2); for (const f of cambia) aQuitar(f);
      AUTO.log.push('tema ' + BR.su); return;
    }
    if (r === 48) { if (!LIVE.bajon) bajon(); return; } // pausa
    if (r === 54) { subida(true); return; } if (r === 55) { if (LIVE.bajon || LIVE.bajonPend) bajon(); subida(false); return; } // subida y drop
    if (r === 56) { explosion(); return; }
    if (r % 4 !== 0) return;
    if (!cnt.k) return aAdd(aPick('k'));
    const meta = r < 16 ? { k: 1, p: 1 + (r >= 8), b: r >= 8 ? 1 : 0, m: r >= 8 ? 1 : 0 } : { k: 1, p: 2, b: 1, m: 3 };
    for (const fam of ['p', 'b', 'm']) if (cnt[fam] < meta[fam] && enZona(zonaId(barrioCam())).length < MAXF - 2) return aAdd(aPick(fam));
    if (r % 8 !== 0) return;
    const otros = vivas.filter((f) => !KICKS.has(f.ty)); if (!otros.length) return; const f = aRnd(otros);
    if (Math.random() < .6) aVar(f); else { const fam = famPad(f); aQuitar(f); aAdd(aPick(fam)); }
  }
  function autoSet(on) { AUTO.on = on; AUTO.b0 = -1; if (!on) toast('AUTO', 'apagado', 1); if (on) { CAD = 0; toast('AUTO', playing ? 'el lienzo arma y cambia la música solo' : 'toca PLAY: el lienzo arma y cambia la música solo', 1); } paintEsc(); }
  function cadTap() { if (AUTO.on) autoSet(false); CAD = CAD ? 0 : 16; cadBar = -1; try { localStorage.setItem('lienzo-cadena', String(CAD)); } catch (e) {} escFoco(); const n = ESC.filter(Boolean).length; toast('ARREGLO', !CAD ? 'apagado: las escenas cambian cuando tú las tocas' : n < 2 ? 'guarda al menos 2 escenas con +' : 'la canción avanza sola: cada escena dura lo que dice su número chico', 1); paintEsc(); }
  function paintEsc() { escFoco(); const el = $('esc'); if (!el) return; { const c = $('cad'); if (c) { c.textContent = CAD ? 'CADENA ' + CAD : 'CADENA'; c.classList.toggle('now', !!CAD); c.setAttribute('aria-pressed', !!CAD); const au = $('autob'); if (au) { au.classList.toggle('now', AUTO.on); au.setAttribute('aria-pressed', AUTO.on); } } } const est = document.querySelector('.app').classList.contains('est'), bs = [...el.children].filter((b) => b.id !== 'cad' && b.id !== 'autob'); bs.forEach((b, i) => { const q = ESC[i], k = q ? (q.n || '') + '|' + (q.len || '') + est : '+'; if (b.dataset.k !== k) { b.dataset.k = k; if (!q) b.textContent = '+'; else if (!est) b.textContent = String(i + 1); else { b.innerHTML = '<b>' + (i + 1) + '</b><span></span><em title="compases: toca para cambiar">' + (q.len || CAD || 16) + '</em>'; b.querySelector('span').textContent = q.n || ''; } } b.classList.toggle('full', !!q); b.classList.toggle('now', i === escNow); b.classList.toggle('pend', i === escPend); b.style.setProperty('--p', i === escNow && CAD && playing ? ARRP.toFixed(3) : 0); });
    if (est) el.style.gridTemplateColumns = bs.map((b, i) => (ESC[i] ? (ESC[i].len || CAD || 16) : 8) + 'fr').join(' ') + ' auto auto'; else el.style.gridTemplateColumns = ''; { const c = $('cad'); if (c) c.textContent = CAD ? '▶ ARREGLO' : 'ARREGLO'; } }

  /* ---------- reloj ---------- */
  function frzG(gr) { const z = LIVE.frz; if (!z) return gr; if (z.gs === null) z.gs = gr - (gr % 4); const e = gr - z.gs; if (e < 0) return gr; const len = [16, 8, 4, 2, 1][Math.min(4, Math.floor(e / 16))]; return z.gs - 16 + (e % len); } // congelar: repite el último compás y lo va cortando
  function sched() {
    if (!playing) return;
    if (nTime < ctx.currentTime - .005) window.__tarde = (window.__tarde || 0) + 1;
    while (nTime < ctx.currentTime + (MODO === 'tocar' ? .32 : .12)) { // en la cabina programa más adelante: si la compu se ocupa un momento, no se corta
      const gr = gStep, g = frzG(gr); plk.clear(); let depth = 0; const anote = []; if (gr % 16 === 0) barStart(gr / 16, nTime); else if (gr % 16 === 8) prewarm(gr >> 4);
      const RD = LIVE.red; if (RD && RD.gs === null) RD.gs = gr;
      if (MOT === 'escribe') { const pat = escPat(), ch = pat[((g % pat.length) + pat.length) % pat.length], [f, deg] = escribeFig(ch); if (f) { fire(f, nTime + mueve(f, g), ch in VOC ? .85 : 1, undefined, 0, radarAlto(f) ? Math.pow(2, semi(deg) / 12) : 1); if (KICKS.has(f.ty)) depth = Math.max(depth, .55 * SU().pump); } }
      if (MOT === 'vida') { const col = ((g % VC) + VC) % VC, cw = A.w / VC, ch = A.h / VR, tocan = new Map(), vs = F.filter((f) => f.au && !f.in && !f.mu && f.ty !== 'acido' && f.ty !== 'drone');
        if (vs.length) for (let r = 0; r < VR; r++) { if (!VD.g[r * VC + col]) continue; const cx = A.x + (col + .5) * cw, cy = A.y + (r + .5) * ch; let o = null, bd = 1e9; for (const f of vs) { const [fx, fy] = px(f), dd = Math.hypot(fx - cx, fy - cy); if (dd < bd) { bd = dd; o = f; } } if (o && !tocan.has(o)) tocan.set(o, VR - 1 - r - 1); }
        for (const [f, deg] of tocan) { fire(f, nTime + mueve(f, g), .85, undefined, 0, radarAlto(f) ? Math.pow(2, semi(deg) / 12) : 1); if (KICKS.has(f.ty)) depth = Math.max(depth, .5 * SU().pump); } }
      if (MOT === 'billar') { for (const f of F) { if (!f.bq || !f.au || f.in || f.mu || f.ty === 'acido' || f.ty === 'drone') { f.bq = 0; continue; } fire(f, nTime, f.bq, undefined, 0, radarAlto(f) ? Math.pow(2, semi(f.bn || 0) / 12) : 1); if (KICKS.has(f.ty)) depth = Math.max(depth, .5 * SU().pump); f.bq = 0; } }
      if (MOT === 'trazo') { const ps = ((g % 16) + 16) % 16; for (const f of F) { if (!f.tz || !f.au || f.in || f.mu || f.ty === 'acido' || f.ty === 'drone') continue; const nt = f.tz.n[ps]; if (nt === null) continue; fire(f, nTime + mueve(f, g), .9, undefined, 0, radarAlto(f) ? Math.pow(2, semi(nt) / 12) : 1); if (KICKS.has(f.ty)) depth = Math.max(depth, .5 * SU().pump); } }
      if (MOT === 'bandeja') { for (const f of F) { if (!f.bq || !f.au || f.in || f.mu || f.ty === 'acido' || f.ty === 'drone') { f.bq = 0; continue; } const deg = Math.floor(loc(f)[0] * 8) - 2, rm = radarAlto(f) ? Math.pow(2, semi(deg) / 12) : 1; fire(f, nTime, f.bq, undefined, 0, rm); if (KICKS.has(f.ty)) depth = Math.max(depth, .5 * SU().pump); f.bq = 0; } }
      if (MOT === 'radar') { const Lr = radarL(), pos = ((g % Lr) + Lr) % Lr; for (const f of F) { if (!f.au || f.in || f.mu || f.ty === 'acido' || f.ty === 'drone' || (RD && RD.ids.has(f.id))) continue; const rp = radarPos(f); if (rp.idx !== pos) continue; const deg = Math.floor(rp.r * 7) - 2, rm = radarAlto(f) ? Math.pow(2, semi(deg) / 12) : 1; fire(f, nTime + mueve(f, g), KICKS.has(f.ty) ? 1 : .9, undefined, 0, rm); if (KICKS.has(f.ty)) depth = Math.max(depth, .55 * SU().pump); } }
      for (const f of F) {
        if (!f.au || f.in || f.mu) continue;
        if (deckCalla(f)) continue; // el deck que no suena (crossfader al otro lado y sin audífonos) no dispara golpes: menos trabajo para la tarjeta
        if ((MOT === 'radar' || MOT === 'bandeja' || MOT === 'billar' || MOT === 'vida' || MOT === 'escribe' || (MOT === 'trazo' && f.tz)) && f.ty !== 'acido' && f.ty !== 'drone') continue;
        if (RD && RD.ids.has(f.id)) { const e = gr - RD.gs, div = e < 8 ? .5 : e < 16 ? 1 : e < 24 ? 2 : 3, vel = Math.min(1, .45 + e * .025); if (div < 1) { if (e % 2 === 0) fire(f, nTime, vel, 0); } else for (let q = 0; q < div; q++) fire(f, nTime + STEP * q / div, vel * (q ? .8 : 1), 0); continue; }
        if (samp(f)) {
          const cru = crudoF(f); let vel = plays(f, g); const gh = !cru && !vel && fantasma(f, g); if (gh) vel = .2 + .08 * h01(sk(f), g + 7); if (!vel) continue; if (!cru) vel *= humano(f, g);
          const s = st(f, g), sw = f.ty === 'hat' ? kq(f, 'perc') : f.ty === 'perc' ? kq(f, 'hat') : 0; let when = nTime + (cru ? 0 : mueve(f, g)); const pd = pasoDe(f, g); if (pd && pd.t) when = Math.max(ctx.currentTime, when + pd.t * STEP); if (!cru) { if (sw && s % 2 === 1) when += STEP * .5 * sw; if (SU().sw && g % 2 === 1) when += STEP * .5 * SU().sw; if (f.dz && f.dz.or && f.dz.or.sw && f.ty !== 'kick' && g % 2 === 1) when += STEP * .5 * f.dz.or.sw; }
          if (f.ty === 'drone') pulse(f, when, vel); else { const z = f.dz && f.ty !== 'kick' ? f.dz : null, own = z && s >= 0 && stepsOf(f).includes(s); fire(f, when, vel, s, 0, pd && pd.n !== undefined ? 0 : f.ed && f.ed.all ? (radarAlto(f) ? Math.pow(2, semi(Math.round((.5 - loc(f)[1]) * 8)) / 12) : Math.pow(2, (.5 - loc(f)[1]) * .8)) : z && z.me ? .5 : 0, pd && pd.n !== undefined ? pd.n : undefined); if (own) { if (z.al) fire(f, when + STEP * gapOf(f, s) * .5, vel * .85, s, 0, 2); if (z.ne) for (let q = 1; q < 4; q++) fire(f, when + STEP * .25 * q, vel * (.75 - q * .13), s, 0, 1 + q * .06); if (z.so) { fire(f, when + STEP * 3, vel * .45, s, 0, 2); fire(f, when + STEP * 6, vel * .28, s, 0, 2); } } } if (vel === 1) pluckFrom(f, when); bite(f, when);
          if (KICKS.has(f.ty) && s >= 0 && stepsOf(f).includes(s)) depth = Math.max(depth, Math.min(.95, (.34 + .5 * kq(f, 'bajo')) * SU().pump));
        } else if (f.ty === 'bajo') { const bs = st(f, g); if (bs === rot(f) && f.dz && f.dz.me && Math.floor(g / (len(f) * slow(f))) % 2 === 1) { const pv = f.au.prev; if (pv) { try { pv[1].gain.setTargetAtTime(0, Math.max(0, nTime - .006), .004); pv[0].stop(nTime + .05); } catch (e) {} f.au.prev = null; } } else if (bs === rot(f)) { fire(f, nTime, 1); pluckFrom(f, nTime); } else if (bs >= 0 && g % 16 === 0 && f.au.deg !== undefined && f.au.deg !== bdeg(f)) fire(f, nTime, 1, 0, ((bs - rot(f) + len(f)) % len(f)) * STEP * slow(f)); else if (bs >= 0 && bs % 2 === 0 && f.dz && f.dz.ne) fire(f, nTime, .9, 0); if (bs >= 0 && EAT[f.id]) { const n = len(f), q = (bs - rot(f) + n) % n; if (PAT[bassPat(f)].some((z) => z[0] === q)) bite(f, nTime); } }
        else { const s = st(f, g), pn = acidPatN(f), ap = s >= 0 ? pn[(s - rot(f) + pn.length) % pn.length] : 0; if (ap) { hits.push([nTime, f.id]); anote.push(f); if (ap[1]) pluckFrom(f, nTime); bite(f, nTime); } }
      }
      if (depth) for (const d of [duck, ...STEMS.map((s) => STD[s] && STD[s].dk)]) if (d) { d.gain.cancelScheduledValues(nTime); d.gain.setValueAtTime(1 - depth, nTime); d.gain.linearRampToValueAtTime(1, nTime + STEP * 2.6); }
      for (const f of F) if (f.ty === 'bajo' && f.au) { let r = 0; for (const a of anote) { const p = PR[f.id + '|' + a.id] || PR[a.id + '|' + f.id]; if (p) r = Math.max(r, p.k * (1 - p.m)); } const v = 1 - .85 * r; if (Math.abs(v - f.au.crv) > .01) { f.au.cr.gain.setTargetAtTime(v, nTime, .006); f.au.crv = v; } }
      stepQ.push([nTime, nStep, gr]); nTime += STEP; gStep++; nStep = (nStep + 1) % 16;
    }
    if (rel.length) { const rs = rel; rel = []; for (const e of rs) if (e.in) release(e); }
    if ((TQ.length || JQ.length) && performance.now() - (sched.tq || 0) > 150) { if (JQ.length) JQ.shift()(); else { const q = TQ.shift(); if (!cache[q.key]) abufMake(q.f, q.d, q.el, q.key, q.base); } sched.tq = performance.now(); }
    if (hits.length > 300) hits = hits.slice(-150); if (stepQ.length > 40) stepQ = stepQ.slice(-20); if (strQ.length > 240) strQ = strQ.slice(-120);
  }
  async function startPlay() {
    $('play').setAttribute('aria-busy', 'true'); $('playtx').textContent = 'CARGANDO';
    try {
      if (!ctx) await initAudio();
      if (ctx.state !== 'running') await ctx.resume();
      computeK(); for (const f of F) if (f.ty !== 'acido') abuf(f);
      start = ctx.currentTime + .1; nTime = start; nStep = 0; gStep = 0; hits = []; stepQ = []; strQ = []; barQ = []; duQ = []; BR.bar = 0;
      for (const d of [duck, ...STEMS.map((s) => STD[s] && STD[s].dk)]) if (d) { d.gain.cancelScheduledValues(0); d.gain.value = 1; } playing = true;
      for (const f of F) if (f.ty === 'acido' && f.au) { f.au.set({ start, step: STEP * slow(f) }); acidParams(f, true); }
      for (const f of F) startDrone(f); liveParams(); timer = setInterval(sched, 25); sched(); $('msg').style.display = 'none'; despierto(true);
    } catch (e) { playing = false; toast('SIN AUDIO', 'ábrelo en Safari o Chrome', 1); }
    $('play').removeAttribute('aria-busy'); paintUI();
  }
  let WAKE = null; async function despierto(on) { try { if (on && navigator.wakeLock && !WAKE && document.visibilityState === 'visible') { WAKE = await navigator.wakeLock.request('screen'); WAKE.addEventListener('release', () => { WAKE = null; }); } else if (!on && WAKE) { await WAKE.release(); WAKE = null; } } catch (e) { WAKE = null; } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && playing) despierto(true); });
  function setOido(k) { if (OIDOS[k] === undefined) return; OIDO = k; try { localStorage.setItem('lienzo-oido', k); } catch (e) {} const b = $('oid'); if (b) { b.textContent = '◎ ' + { todo: 'OÍDO: TODO', medio: 'OÍDO: MEDIO', cerca: 'OÍDO: CERCA' }[k]; b.classList.toggle('on', k !== 'todo'); } if (ctx) liveParams(); }
  const GUARD = { nan: 0, mudo: 0, rehaciendo: false };
  async function audioRehace(por) { if (GUARD.rehaciendo) return; GUARD.rehaciendo = true; toast('AUDIO', 'se trabó (' + por + ') · lo rearmo, un segundo', 1); try { const era = playing; if (era) stopPlay(); for (const f of F) { try { if (f.au) unbuild(f); } catch (e) { f.au = null; } } try { await ctx.close(); } catch (e) {} ctx = null; if (era) await startPlay(); activos(); liveParams(); } catch (e) {} GUARD.rehaciendo = false; GUARD.nan = 0; GUARD.mudo = 0; }
  let GPK = -200, GBAD = 0; setInterval(() => { if (!ctx || !an || !playing) return; const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let e = 0; for (const x of d) { if (!Number.isFinite(x)) { GBAD++; return; } e += x * x; } GPK = Math.max(GPK, 10 * Math.log10(e / d.length + 1e-12)); }, 100); // mira la salida 10 veces por segundo y guarda lo más fuerte
  setInterval(() => { if (!ctx || !playing || GUARD.rehaciendo) { GPK = -200; GBAD = 0; return; } if (ctx.state === 'suspended' || ctx.state === 'interrupted') { ctx.resume().catch(() => {}); return; }
    const bad = GBAD > 3, db = GPK; GPK = -200; GBAD = 0;
    if (bad) { if (++GUARD.nan >= 2) audioRehace('valor roto'); return; } GUARD.nan = 0;
    const deberia = F.some((f) => f.au && !f._off && !f.mu && !f.esp && bzX(f) > .2 && bVol(barrioDe(f)) > .05);
    if (deberia && db < -75) { if (++GUARD.mudo >= 8) audioRehace('silencio'); } else GUARD.mudo = 0; }, 1000); // cada segundo: ¿suena lo que debería sonar?
  function stopPlay() { despierto(false);
    playing = false; clearInterval(timer); for (const f of F) if (f.ty === 'acido') acidParams(f, false);
    for (const f of F) { stopDrone(f); f.dz = null; } liveParams(); duApply();
    live.forEach((s) => { try { s.onended = null; s.stop(); } catch (e) {} }); live.clear(); paintUI();
  }
  $('play').addEventListener('click', () => (playing ? stopPlay() : startPlay()));
  /* LOOP en WAV: graba exactamente 1, 2, 4 u 8 compases desde el próximo compás, listos para repetir sin corte */
  const LP = { on: null };
  let REC = null, recDst = null, recBlob = null, recT0 = 0, recTm = 0; const TOMA = { sp: null, ch: [], n: 0 }, TMAX = 5 * 60, MMAX = matchMedia('(pointer:coarse)').matches ? 2 * 60 : 3 * 60;
  async function guardarArchivo(blob, name, tit) {
    let dl = null; try { if (window.claude && window.claude.use) dl = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))]); } catch (e) {}
    if (dl) { try { await dl.save({ filename: name, data: blob }); return true; } catch (e) { const c = e && e.code; if (c === 'declined') return false; if (c === 'rate_limited') { toast(tit, 'espera un momento y vuelve a tocar', 1); return false; } } }
    const file = new File([blob], name, { type: blob.type }); try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return true; } } catch (e) { if (e && e.name === 'AbortError') return false; }
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true;
  }
  function wav(L, R, sr) { const n = L.length, b = new ArrayBuffer(44 + n * 4), v = new DataView(b), s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 4, true);
    let o = 44; for (let i = 0; i < n; i++) { v.setInt16(o, Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), true); v.setInt16(o + 2, Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), true); o += 4; } return new Blob([b], { type: 'audio/wav' }); }
  /* ===== MÁSTER: EQ hacia una curva de referencia, pegamento, ancho con graves al centro, limitador true-peak y loudness (BS.1770) ===== */
  const MST = (() => {
    const tick = () => new Promise((r) => setTimeout(r, 0));
    let T0 = 0; const yieldIf = async (i) => { if ((i & 16383) === 0 && performance.now() - T0 > 8) { await tick(); T0 = performance.now(); } };
    function bq(type, f0, sr, Q, gdb) { // coeficientes RBJ
      const A = Math.pow(10, (gdb || 0) / 40), w = 2 * Math.PI * f0 / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * Q), sA = 2 * Math.sqrt(A) * al; let b0, b1, b2, a0, a1, a2;
      if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
      else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
      else if (type === 'ls') { b0 = A * ((A + 1) - (A - 1) * c + sA); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - sA); a0 = (A + 1) + (A - 1) * c + sA; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - sA; }
      else { b0 = A * ((A + 1) + (A - 1) * c + sA); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - sA); a0 = (A + 1) - (A - 1) * c + sA; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - sA; }
      return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
    }
    function filt(x, k, out) { const y = out || new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const [b0, b1, b2, a1, a2] = k; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } return y; }
    // loudness integrada BS.1770-4 con compuertas (ventanas de 400 ms, 75 % de traslape)
    function lufs(L, R, sr) {
      const kw = (fc, Q) => { const K = Math.tan(Math.PI * fc / sr), a0 = 1 + K / Q + K * K; return [K, a0, (1 - K / Q + K * K) / a0, 2 * (K * K - 1) / a0]; };
      const [K1, a01, a21, a11] = kw(1681.974450955533, .7071752369554196), Vh = Math.pow(10, 3.999843853973347 / 20), Vb = Math.pow(Vh, .4996667741545416), Q1 = .7071752369554196;
      const s1 = [(Vh + Vb * K1 / Q1 + K1 * K1) / a01, 2 * (K1 * K1 - Vh) / a01, (Vh - Vb * K1 / Q1 + K1 * K1) / a01, a11, a21];
      const [, , a22, a12] = kw(38.13547087602444, .5003270373238773), s2 = [1, -2, 1, a12, a22];
      const kl = filt(filt(L, s1), s2), kr = filt(filt(R, s1), s2), W = Math.round(.4 * sr), H = Math.round(.1 * sr), z = [];
      const hs = []; for (let i = 0; i + H <= kl.length; i += H) { let s = 0; for (let j = i; j < i + H; j++) s += kl[j] * kl[j] + kr[j] * kr[j]; hs.push(s); } // bloques de 100 ms; cada ventana de 400 ms suma 4
      for (let k = 0; k + 4 <= hs.length; k++) z.push((hs[k] + hs[k + 1] + hs[k + 2] + hs[k + 3]) / W);
      const ld = (q) => -0.691 + 10 * Math.log10(q || 1e-12); let g = z.filter((q) => ld(q) > -70); if (!g.length) return -70;
      const rel = ld(g.reduce((s, q) => s + q, 0) / g.length) - 10; g = g.filter((q) => ld(q) > rel); return g.length ? ld(g.reduce((s, q) => s + q, 0) / g.length) : -70;
    }
    // true peak: sobremuestreo ×4 con sinc enventanado (solo donde la muestra ya está cerca); el loop es circular
    const OS = 4, TAPS = 12, PH = (() => { const p = []; for (let ph = 1; ph < OS; ph++) { const h = []; let s = 0; for (let k = -TAPS / 2 + 1; k <= TAPS / 2; k++) { const t = k - ph / OS, w = .5 + .5 * Math.cos(Math.PI * t / (TAPS / 2 + 1)), v = (t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)) * w; h.push(v); s += v; } p.push(h.map((v) => v / s)); } return p; })();
    function tpAt(x, i) { let m = Math.abs(x[i]); for (const h of PH) { let v = 0; for (let k = 0; k < TAPS; k++) { let j = i + k - TAPS / 2 + 1; if (j < 0) j += x.length; else if (j >= x.length) j -= x.length; v += x[j] * h[k]; } const a = Math.abs(v); if (a > m) m = a; } return m; }
    function truePeak(L, R, lo) { let m = 0, sp = 0; for (let i = 0; i < L.length; i++) sp = Math.max(sp, Math.abs(L[i]), Math.abs(R[i])); const th = Math.max(lo || 0, sp * .5); for (let i = 0; i < L.length; i++) { if (Math.abs(L[i]) >= th) m = Math.max(m, tpAt(L, i)); if (Math.abs(R[i]) >= th) m = Math.max(m, tpAt(R, i)); } return Math.max(m, sp); }
    const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), un = (d) => Math.pow(10, d / 20);
    function rmsBand(M, sr, type, f, Q) { const y = filt(M, bq(type, f, sr, Q)); let s = 0; for (let i = 0; i < y.length; i++) s += y[i] * y[i]; return 10 * Math.log10(s / y.length + 1e-15); }
    function balance(L, R, sr) { const M = new Float32Array(L.length); for (let i = 0; i < M.length; i++) M[i] = (L[i] + R[i]) / 2; const mid = rmsBand(M, sr, 'bp', 1000, .6), lo = rmsBand(M, sr, 'bp', 70, .9), hi = rmsBand(M, sr, 'bp', 8000, .7); return { graves: lo - mid, agudos: hi - mid }; }
    function corr(L, R) { let a = 0, b = 0, c = 0; for (let i = 0; i < L.length; i++) { a += L[i] * R[i]; b += L[i] * L[i]; c += R[i] * R[i]; } return a / Math.sqrt(b * c + 1e-20); }
    function medir(L, R, sr) { const lu = lufs(L, R, sr), tp = truePeak(L, R); let s = 0, n = 0; const h = Math.round(sr * 3); for (let i = 0; i < L.length; i++) { s += L[i] * L[i] + R[i] * R[i]; n += 2; } const bal = balance(L, R, sr); return { lufs: +lu.toFixed(1), tp: +db(tp).toFixed(2), plr: +(db(tp) - lu).toFixed(1), corr: +corr(filt(L, bq('hp', 300, sr, .7)), filt(R, bq('hp', 300, sr, .7))).toFixed(2), graves: +bal.graves.toFixed(1), agudos: +bal.agudos.toFixed(1) }; }
    // limitador de lookahead con gain compartida L/R; techo en true peak
    async function limitar(L, R, sr, ceil) {
      const n = L.length, W = Math.max(8, Math.round(.0015 * sr)), req = new Float32Array(n), c = un(ceil), th = c * .5;
      for (let i = 0; i < n; i++) { await yieldIf(i); const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); let p = a; if (a > th) p = Math.max(tpAt(L, i), tpAt(R, i)); req[i] = p > c ? c / p : 1; }
      const h = new Float32Array(n), dq = new Int32Array(n + 2 * W + 2); let qh = 0, qt = 0; // mínimo deslizante en [i-W, i+W]
      for (let j = 0; j < n + W; j++) { await yieldIf(j); if (j < n) { while (qt > qh && req[dq[qt - 1]] >= req[j]) qt--; dq[qt++] = j; } const i = j - W; if (i < 0) continue; while (dq[qh] < i - W) qh++; h[i] = req[dq[qh]]; }
      const rc = 1 - Math.exp(-1 / (.08 * sr)); let g = 1; for (let i = 0; i < n; i++) { g = h[i] < g ? h[i] : g + (h[i] - g) * rc; h[i] = g; }
      let s = 0; const out = req; for (let i = 0; i < n; i++) { s += h[i]; if (i >= W) s -= h[i - W]; out[i] = s / Math.min(i + 1, W); }
      let gr = 1; for (let i = 0; i < n; i++) { L[i] *= out[i]; R[i] *= out[i]; if (out[i] < gr) gr = out[i]; } return -db(gr);
    }
    // pegamento: compresor RMS lento, enlazado, máximo ~3 dB
    async function pegar(L, R, sr) { const n = L.length, at = Math.exp(-1 / (.012 * sr)), rl = Math.exp(-1 / (.16 * sr)), rmsA = Math.exp(-1 / (.03 * sr)); let e = 0, gs = 0;
      let tot = 0; for (let i = 0; i < n; i++) tot += L[i] * L[i] + R[i] * R[i]; const thr = 10 * Math.log10(tot / (2 * n) + 1e-15) + 3, ratio = 2;
      let mx = 0; for (let i = 0; i < n; i++) { await yieldIf(i); e = rmsA * e + (1 - rmsA) * (L[i] * L[i] + R[i] * R[i]) / 2; const lv = 10 * Math.log10(e + 1e-15), over = lv - thr, want = over > 0 ? Math.min(3, over * (1 - 1 / ratio)) : 0; gs = want > gs ? at * gs + (1 - at) * want : rl * gs + (1 - rl) * want; const g = un(-gs); L[i] *= g; R[i] *= g; if (gs > mx) mx = gs; } return mx; }
    async function masterizar(L0, R0, sr, cfg) { T0 = performance.now();
      const vueltas = cfg.lineal ? 1 : 3, n0 = L0.length, n = n0 * vueltas, L = new Float32Array(n), R = new Float32Array(n); for (let k = 0; k < vueltas; k++) { L.set(L0, k * n0); R.set(R0, k * n0); } // el loop se procesa en vuelta para que el corte siga sin costura; una toma, de corrido
      const antes = medir(L0, R0, sr), b = antes; const pasos = [];
      // 1. EQ: corte de subgraves, y estante de agudos/graves hacia una curva de referencia (con topes para no forzar)
      const hiBoost = Math.max(0, Math.min(6, (-8 - b.agudos) * .5)), loAdj = Math.max(-3, Math.min(3, (8 - b.graves) * .4)), pres = Math.min(2, hiBoost * .4);
      const eq = [bq('hp', 28, sr, .7), bq('ls', 90, sr, .7, loAdj), bq('peak', 280, sr, .9, -1.2), bq('peak', 3500, sr, .8, pres), bq('hs', 7500, sr, .7, hiBoost)];
      for (const k of eq) { filt(L, k, L); filt(R, k, R); await tick(); }
      pasos.push('EQ: agudos +' + hiBoost.toFixed(1) + ' dB, graves ' + (loAdj >= 0 ? '+' : '') + loAdj.toFixed(1) + ' dB');
      // 2. pegamento
      const grC = await pegar(L, R, sr); pasos.push('pegamento: hasta ' + grC.toFixed(1) + ' dB');
      // 3. ancho: graves (<120 Hz) al centro; agudos se abren sin perder compatibilidad mono
      { const lo = bq('lp', 120, sr, .707), hp = bq('hp', 700, sr, .7); const S = new Float32Array(n), M = new Float32Array(n); for (let i = 0; i < n; i++) { M[i] = (L[i] + R[i]) / 2; S[i] = (L[i] - R[i]) / 2; } const Slo = filt(S, lo), Mh = filt(M, hp), D = Math.round(.011 * sr), w = cfg.ancho;
        for (let i = 0; i < n; i++) { const s = (S[i] - Slo[i]) * (1 + w * .6) + (i >= D ? Mh[i - D] : 0) * w * .22; L[i] = M[i] + s; R[i] = M[i] - s; } await tick(); pasos.push('ancho ' + Math.round(w * 100) + '% · graves en mono'); }
      // 4. volumen a la meta + limitador true-peak (varias vueltas hasta acertar)
      let gain = cfg.lufs - lufs(L, R, sr), grL = 0; const Lb = L.slice(), Rb = R.slice();
      const T = un(cfg.tp + 1.2), kn = .72 * T, kw = T - kn; let clip = 0; // recorte suave de las puntas (como hacen en club con el kick), antes del limitador
      const cl = (x) => { const a = Math.abs(x); if (a <= kn) return x; const y = kn + kw * Math.tanh((a - kn) / kw); if (a > y) clip = Math.max(clip, db(a / y)); return x < 0 ? -y : y; };
      for (let it = 0; it < 4; it++) { const g = un(gain); clip = 0; for (let i = 0; i < n; i++) { L[i] = cl(Lb[i] * g); R[i] = cl(Rb[i] * g); } grL = await limitar(L, R, sr, cfg.tp - .15); const lu = lufs(L, R, sr); if (Math.abs(lu - cfg.lufs) < .2) break; gain += cfg.lufs - lu; }
      if (clip + grL > 7) { gain -= (clip + grL - 7) * .85; const g = un(gain); clip = 0; for (let i = 0; i < n; i++) { L[i] = cl(Lb[i] * g); R[i] = cl(Rb[i] * g); } grL = await limitar(L, R, sr, cfg.tp - .15); } // no aplastar: si pide más de ~6 dB, se queda un poco más bajo
      { const tp = truePeak(L, R); if (db(tp) > cfg.tp) { const k = un(cfg.tp - .05) / tp; for (let i = 0; i < n; i++) { L[i] *= k; R[i] *= k; } } }
      pasos.push((clip > .3 ? 'puntas recortadas ' + clip.toFixed(1) + ' dB · ' : '') + 'limitador ' + grL.toFixed(1) + ' dB');
      const Lo = cfg.lineal ? L : L.slice(n0, 2 * n0), Ro = cfg.lineal ? R : R.slice(n0, 2 * n0); return { L: Lo, R: Ro, antes, despues: medir(Lo, Ro, sr), pasos, limita: +grL.toFixed(1) };
    }
    function wav24(L, R, sr) { const n = L.length, b = new ArrayBuffer(44 + n * 6), v = new DataView(b), s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
      s(0, 'RIFF'); v.setUint32(4, 36 + n * 6, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 6, true); v.setUint16(32, 6, true); v.setUint16(34, 24, true); s(36, 'data'); v.setUint32(40, n * 6, true);
      const M = 8388607, put = (o, x) => { const d = (Math.random() - Math.random()) / M; let q = Math.round(Math.max(-1, Math.min(1, x + d)) * M); if (q > M) q = M; if (q < -M) q = -M; v.setUint8(o, q & 255); v.setUint8(o + 1, (q >> 8) & 255); v.setUint8(o + 2, (q >> 16) & 255); };
      let o = 44; for (let i = 0; i < n; i++) { put(o, L[i]); put(o + 3, R[i]); o += 6; } return new Blob([b], { type: 'audio/wav' }); }
    return { masterizar, medir, wav24, lufs, truePeak };
  })();
  const CRCT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function zip(files) { const parts = [], cen = []; let off = 0; const enc = new TextEncoder(), d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff;
    for (const f of files) { const nm = enc.encode(f.name), u = f.data; let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRCT[(c ^ u[i]) & 255] ^ (c >>> 8); c = (c ^ 0xffffffff) >>> 0;
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, c, true); h.setUint32(18, u.length, true); h.setUint32(22, u.length, true); h.setUint16(26, nm.length, true); parts.push(h.buffer, nm, u);
      const ce = new DataView(new ArrayBuffer(46)); ce.setUint32(0, 0x02014b50, true); ce.setUint16(4, 20, true); ce.setUint16(6, 20, true); ce.setUint16(12, dt, true); ce.setUint16(14, dd, true); ce.setUint32(16, c, true); ce.setUint32(20, u.length, true); ce.setUint32(24, u.length, true); ce.setUint16(28, nm.length, true); ce.setUint32(42, off, true); cen.push(ce.buffer, nm); off += 30 + nm.length + u.length; }
    const cs = cen.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true); return new Blob([...parts, ...cen, e.buffer], { type: 'application/zip' }); }
  async function stemsZip() { const S = LP.stems; if (!S || !LP.ult) return; LP.busyZ = true; paintMaster(); await new Promise((r) => setTimeout(r, 30));
    try { const bpm = Math.round(BR.bpm), cb = BAR.length ? barrioCam() : null, nom = cb ? bNombre(cb).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '', base = 'lienzo-' + (nom ? nom + '-' : '') + bpm + 'bpm-' + S.nb + 'c', files = [], usados = [], nota = notaDe(0).replace(/\s/g, '');
      const wb = async (L, R) => new Uint8Array(await MST.wav24(L, R, S.sr).arrayBuffer());
      let PK = 0; for (const [L, R] of S.SB) for (let i = 0; i < L.length; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > PK) PK = a; } const G = PK > .89 ? .89 / PK : 1, gdb = -20 * Math.log10(G); // los stems llegan calientes antes del máster: se bajan todos juntos lo mismo, sin cambiar el balance
      files.push({ name: base + '/00-mezcla.wav', data: await wb(LP.ult.L, LP.ult.R) }); if (LP.ma) files.push({ name: base + '/00-master-' + LP.ma.k + '.wav', data: await wb(LP.ma.L, LP.ma.R) });
      for (let k = 0; k < STEMS.length; k++) { const [L, R] = S.SB[k]; let pk = 0; for (let i = 0; i < L.length; i++) { const a = Math.abs(L[i]) + Math.abs(R[i]); if (a > pk) pk = a; } if (pk < 1e-4) continue; usados.push(STEMS[k]); const Lg = G < 1 ? L.map((x) => x * G) : L, Rg = G < 1 ? R.map((x) => x * G) : R; files.push({ name: base + '/' + String(k + 1).padStart(2, '0') + '-' + STEMS[k] + '.wav', data: await wb(Lg, Rg) }); await new Promise((r) => setTimeout(r, 0)); }
      if (S.g0 !== undefined) { try { files.push({ name: base + '/' + base + '.mid', data: midiArchivo(S.g0, S.nb, cb ? bNombre(cb) : 'LIENZO') }); } catch (e) {} }
      files.push({ name: base + '/LEEME.txt', data: new TextEncoder().encode('Lienzo sonoro · ' + bpm + ' BPM · ' + S.nb + ' compases · tono ' + nota + '\nWAV 24-bit, ' + S.sr + ' Hz, todos empiezan en el mismo compás: arrástralos juntos al inicio.\nLos stems son la mezcla antes del máster (sin el pegamento ni el limitador final)' + (G < 1 ? ', bajados ' + gdb.toFixed(1) + ' dB todos juntos para que ninguno sature' : '') + '.\nEl eco y las cuerdas que nacen entre figuras van en EFECTOS.\n' + (S.g0 !== undefined ? '\nABLETON\n1. Pon el set a ' + BR.bpm.toFixed(2) + ' BPM.\n2. Arrastra todos los WAV juntos al compás 1, cada uno a su pista de audio. Warp apagado: ya están exactos al tempo.\n3. Arrastra el .mid: una pista MIDI por figura, con su nombre.\n   Batería en notas GM para un Drum Rack: 36 kick · 37 rim · 38 caja · 39 clap · 42 hat · 46 hat abierto · 49 crash · 51 ride · 56 cencerro · 60-63 bongó y conga · 70 shaker.\n   Las figuras con tono siguen la progresión de la canción; el bajo y el ácido van como guía (la nota raíz de cada compás).\n4. Tono: ' + nota + '.\n' : '')) });
      const z = zip(files); window.__stems = { lag: LP.lag, n: usados.length, usados, bytes: z.size, archivos: files.map((f) => f.name) }; const ok = await guardarArchivo(z, base + '-stems.zip', 'STEMS'); if (ok) toast('STEMS', usados.length + ' pistas · ' + base + '-stems.zip', 1); }
    catch (e) { toast('STEMS', 'no se pudo armar el archivo', 1); }
    LP.busyZ = false; paintMaster(); }
  function loopWav(nb) { // una sola captura: mezcla + 6 familias en el mismo bloque de audio, así todo calza a la muestra
    if (LP.on) return; if (!ctx || !playing) return toast('LOOP', 'dale PLAY primero', 1);
    const sr = ctx.sampleRate, bar = STEP * 16, t0 = start + Math.ceil((ctx.currentTime + .15 - start) / bar) * bar, t1 = t0 + nb * bar, need = Math.round((t1 - t0) * sr), NS = STEMS.length, CH = 2 + NS * 2;
    const BUF = Array.from({ length: CH }, () => new Float32Array(need)), mg = ctx.createChannelMerger(CH), sp = ctx.createScriptProcessor(4096, CH, 1), z = ctx.createGain(); z.gain.value = 0; const spl = [];
    const conecta = (src, k) => { const s2 = ctx.createChannelSplitter(2); src.connect(s2); s2.connect(mg, 0, k); s2.connect(mg, 1, k + 1); spl.push([src, s2]); };
    conecta(recOut, 0); STEMS.forEach((s, k) => conecta(STD[s].g, 2 + 2 * k));
    let got = 0; LP.stems = null; LP.on = { nb, t0, t1 }; toast('LOOP', nb + (nb > 1 ? ' compases' : ' compás') + ' desde el próximo · no cambies nada', 1); paintLoop();
    sp.onaudioprocess = (e) => { if (!LP.on) return; const pt = e.playbackTime, len = e.inputBuffer.length, i0 = Math.round((pt - t0) * sr);
      for (let c = 0; c < CH; c++) { const a = e.inputBuffer.getChannelData(c), d = BUF[c]; for (let k = 0; k < len; k++) { const j = i0 + k; if (j >= 0 && j < need) d[j] = a[k]; } } if (i0 + len > got) got = Math.min(need, i0 + len);
      if (i0 + len >= need) { const ok = got >= need * .98; LP.on = null; sp.onaudioprocess = null; try { for (const [src, s2] of spl) src.disconnect(s2); mg.disconnect(); sp.disconnect(); z.disconnect(); } catch (er) {} paintLoop();
        if (!ok) return toast('LOOP', 'no salió completo, intenta otra vez', 1);
        const L = BUF[0], R = BUF[1], SB = STEMS.map((s, k) => [BUF[2 + 2 * k], BUF[3 + 2 * k]]);
        { // el máster del motor (pegamento, recorte) tarda unos ms: se mide y la mezcla se corre en vuelta para que caiga justo en el compás, como los stems
          const n = need, W = Math.min(n, Math.round(sr * 1.5)), M = new Float32Array(n); for (const [a, b] of SB) for (let i = 0; i < n; i++) M[i] += a[i] + b[i];
          const dX = new Float32Array(n), dM = new Float32Array(n); for (let i = 0; i < n; i++) { const j = (i + n - 1) % n; dX[i] = L[i] + R[i] - L[j] - R[j]; dM[i] = M[i] - M[j]; }
          let best = -Infinity, lag = 0; for (let q = 0; q <= Math.round(sr * .03); q++) { let s = 0; for (let i = 0; i < W; i++) s += dX[(i + q) % n] * dM[i]; if (s > best) { best = s; lag = q; } } LP.lag = lag;
          if (lag) { const a = L.slice(), b = R.slice(); for (let i = 0; i < n; i++) { L[i] = a[(i + lag) % n]; R[i] = b[(i + lag) % n]; } } }
        const d = new Date(), p2 = (x) => String(x).padStart(2, '0'), name = 'lienzo-loop-' + Math.round(BR.bpm) + 'bpm-' + nb + 'c-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.wav';
        const bl = MST.wav24(L, R, sr); window.__loopBytes = bl.size; LP.ult = { blob: bl, name, L, R, sr }; LP.ma = null; LP.stems = { SB, sr, nb, ok: true, g0: Math.round((t0 - start) / STEP) }; if (LP.abl) { LP.abl = false; setTimeout(stemsZip, 60); } toast('LOOP LISTO', nb + ' c · ' + Math.round(BR.bpm) + ' BPM · mezcla, máster y stems', 1); paintLoop(); paintMaster(); } };
    mg.connect(sp); sp.connect(z); z.connect(ctx.destination);
  }

  const METAS = { streaming: { n: 'STREAMING', d: 'Spotify, YouTube · −14 LUFS', lufs: -14, tp: -1, ancho: .5 }, club: { n: 'CLUB', d: 'DJ y parlantes grandes · −8 LUFS', lufs: -8, tp: -.8, ancho: .4 } };
  const AB = { src: null, k: null };
  function abStop() { if (AB.src) { try { AB.src.stop(); AB.src.disconnect(); } catch (e) {} AB.src = null; } AB.k = null; if (escG && ctx) escG.gain.setTargetAtTime(1, ctx.currentTime, .02); }
  function abPlay(k) { if (!ctx || !LP.ma) return; const same = AB.k === k; abStop(); if (same) return paintMaster(); const L = k === 'antes' ? LP.ult.L : LP.ma.L, R = k === 'antes' ? LP.ult.R : LP.ma.R, b = ctx.createBuffer(2, L.length, LP.ult.sr); b.getChannelData(0).set(L); b.getChannelData(1).set(R);
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(ctx.destination); escG.gain.setTargetAtTime(0, ctx.currentTime, .02); s.start(); AB.src = s; AB.k = k; paintMaster(); }
  async function masterTap(k) { if (!LP.ult || LP.busy) return; abStop(); LP.busy = k; paintMaster();
    try { await new Promise((r) => setTimeout(r, 30)); const c = Object.assign({ lineal: !!LP.ult.toma }, METAS[k]), r = await MST.masterizar(LP.ult.L, LP.ult.R, LP.ult.sr, c); LP.ma = Object.assign(r, { k, name: LP.ult.name.replace('.wav', '-master-' + k + '.wav') }); window.__master = { antes: r.antes, despues: r.despues, pasos: r.pasos }; }
    catch (e) { toast('MÁSTER', 'no se pudo, intenta otra vez', 1); }
    LP.busy = null; paintMaster(); }
  function paintMaster() { const el = $('mst'); if (!el) return; el.textContent = ''; if (!LP.ult) return;
    const t = document.createElement('div'); t.className = 'rt'; t.textContent = LP.ult.toma ? 'MÁSTER · la toma completa, lista para publicar' + (LP.ult.corta ? ' · el WAV guarda los primeros 5 min' : '') : 'MÁSTER · el loop queda listo para publicar o tocar'; el.append(t);
    if (LP.ult.larga) { const w = document.createElement('div'); w.className = 'rt'; w.style.color = 'var(--ink)'; w.textContent = 'el máster llega hasta ' + MMAX / 60 + ' min en este equipo para que no se trabe · graba tomas más cortas o usa LOOP (el WAV sin máster sí está)'; el.append(w); return; }
    const g = document.createElement('div'); g.className = 'mg2'; for (const k of Object.keys(METAS)) { const b = document.createElement('button'); b.dataset.ma = k; b.className = LP.ma && LP.ma.k === k ? 'on' : ''; b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = LP.busy === k ? 'MASTERIZANDO…' : METAS[k].n; b.lastChild.textContent = METAS[k].d; b.disabled = !!LP.busy; b.addEventListener('click', () => masterTap(k)); g.append(b); } el.append(g);
    if (LP.stems && LP.stems.ok) { const z = document.createElement('button'); z.id = 'stz'; z.textContent = LP.busyZ ? 'ARMANDO STEMS…' : '↓ STEMS POR FAMILIA · ZIP'; z.disabled = !!LP.busyZ; z.title = 'kick, bajos, percusión, acordes, melodía y efectos en WAV 24, alineados'; z.addEventListener('click', stemsZip); el.append(z); }
    if (!LP.ma) return; const a = LP.ma.antes, d = LP.ma.despues, f = (v, u) => (v > 0 ? '+' : '') + v.toFixed(1) + (u || '');
    const rows = [['VOLUMEN', f(a.lufs, ' LUFS'), f(d.lufs, ' LUFS')], ['PICO REAL', f(a.tp, ' dB'), f(d.tp, ' dB')], ['DINÁMICA', a.plr.toFixed(1) + ' dB', d.plr.toFixed(1) + ' dB'], ['ESTÉREO', a.corr > .985 ? 'casi mono' : 'abierto ' + Math.round((1 - a.corr) * 100) + '%', d.corr > .985 ? 'casi mono' : 'abierto ' + Math.round((1 - d.corr) * 100) + '%'], ['AGUDOS', f(a.agudos, ' dB'), f(d.agudos, ' dB')]];
    const tb = document.createElement('div'); tb.className = 'mtab'; for (const [n, x, y] of [['', 'ANTES', 'DESPUÉS'], ...rows]) for (const [i, v] of [n, x, y].entries()) { const s = document.createElement('span'); s.textContent = v; if (i === 2 && n) s.className = 'dp'; tb.append(s); } el.append(tb);
    const ps = document.createElement('div'); ps.className = 'rt'; ps.style.letterSpacing = '.03em'; ps.textContent = LP.ma.pasos.join(' · ') + (METAS[LP.ma.k].lufs < d.lufs - .5 ? ' · se quedó en ' + d.lufs.toFixed(1) + ' para no aplastar el sonido' : ''); el.append(ps);
    const r = document.createElement('div'); r.className = 'rg'; for (const [k, tx] of [['antes', '▶ ANTES'], ['despues', '▶ DESPUÉS']]) { const b = document.createElement('button'); b.textContent = AB.k === k ? '■ ' + tx.slice(2) : tx; b.className = AB.k === k ? 'on' : ''; b.addEventListener('click', () => abPlay(k)); r.append(b); }
    const sv = document.createElement('button'); sv.id = 'mstsave'; sv.textContent = '↓ GUARDAR MÁSTER'; sv.addEventListener('click', async () => { abStop(); paintMaster(); const ok = await guardarArchivo(MST.wav24(LP.ma.L, LP.ma.R, LP.ult.sr), LP.ma.name, 'MÁSTER'); if (ok) toast('MÁSTER', 'guardado · ' + LP.ma.name, 1); }); r.append(sv); el.append(r); }
  function paintLoop() { const p = $('recp'); if (!p) return; for (const x of p.querySelectorAll('[data-lp]')) { const nb = +x.dataset.lp; x.classList.toggle('on', !!(LP.on && LP.on.nb === nb)); x.textContent = LP.on && LP.on.nb === nb ? 'GRABANDO…' : nb + (nb > 1 ? ' COMPASES' : ' COMPÁS'); } const g = $('lpsave'); if (g) { g.style.display = LP.ult ? '' : 'none'; if (LP.ult) g.textContent = '↓ ' + (LP.ult.toma ? 'TOMA ' + LP.ult.name.split('-')[3] : LP.ult.name.split('-')[3]) + ' SIN MÁSTER · WAV 24'; } { const a = $('recaud'); if (a) { a.style.display = recBlob && !REC ? '' : 'none'; if (recBlob) a.textContent = (recBlob.type.includes('video') ? '↓ VIDEO · ' : '↓ AUDIO LIVIANO · ') + recBlob.dur + ' · ' + (recBlob.type.includes('video') ? (recBlob.type.includes('mp4') ? 'MP4' : 'WEBM') : recBlob.type.includes('mp4') ? 'M4A' : 'WEBM'); } } { const t = $('recgo'); if (t) t.textContent = REC ? '■ PARAR GRABACIÓN' : '● GRABAR LO QUE SUENA'; } }
  { const b = document.createElement('button'); b.id = 'rec'; $('play').before(b); setTimeout(recPaint, 0);
    const p = document.createElement('div'); p.id = 'recp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Grabar');
    const t1 = document.createElement('button'); t1.className = 'rl'; t1.textContent = '● GRABAR LO QUE SUENA'; t1.addEventListener('click', () => { p.classList.remove('on'); recTap(); });
    const lb = document.createElement('div'); lb.className = 'rt'; lb.textContent = 'LOOP EN WAV · empieza en el próximo compás';
    const g = document.createElement('div'); g.className = 'rg'; for (const nb of [1, 2, 4, 8]) { const x = document.createElement('button'); x.dataset.lp = nb; x.addEventListener('click', () => loopWav(nb)); g.append(x); }
    const ra = document.createElement('button'); ra.id = 'recaud'; ra.className = 'rl'; ra.style.display = 'none'; ra.addEventListener('click', () => recShare());
    const sv = document.createElement('button'); sv.id = 'lpsave'; sv.className = 'rl'; sv.style.display = 'none'; sv.addEventListener('click', async () => { if (!LP.ult) return; const ok = await guardarArchivo(LP.ult.blob || MST.wav24(LP.ult.L, LP.ult.R, LP.ult.sr), LP.ult.name, LP.ult.toma ? 'TOMA' : 'LOOP'); if (ok) toast('LOOP', 'guardado sin máster', 1); });
    const ab = document.createElement('button'); ab.className = 'rl rabl'; ab.id = 'recabl'; ab.textContent = '▣ ABLETON · 8 COMPASES · MIDI + STEMS'; ab.addEventListener('click', () => { if (!ctx || !playing) return toast('ABLETON', 'dale PLAY primero', 1); LP.abl = true; loopWav(8); p.classList.remove('on'); });
    const ms = document.createElement('div'); ms.id = 'mst'; t1.id = 'recgo'; p.append(t1, ra, lb, g, ab, sv, ms); $('stage').append(p); paintLoop(); paintMaster();
    b.addEventListener('click', (e) => { e.stopPropagation(); if (REC) return recTap(); const on = !p.classList.contains('on'); hojaCierra(p); p.classList.toggle('on', on); if (on) { paintLoop(); paintMaster(); } }); document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== b) p.classList.remove('on'); }); }

  /* ---------- agregar, quitar, cambiar ---------- */

  /* ===== TU VOZ: graba 2 s y la vuelve instrumento ===== */
  const VKEY = 'lienzo-voz', VSR = 22050; let vozRec = null, vozFile = false, vozT0 = 0;
  const MAXS = 800; // MIS SONIDOS: un set de ~20 canciones con sus recortes
  const SKEY = 'lienzo-sonidos', SMPA = {}; let SMPL = []; try { SMPL = JSON.parse(localStorage.getItem(SKEY) || '[]').filter((s) => s && /^s[a-z0-9]{1,14}$/.test(s.id) && typeof s.b === 'string').slice(0, MAXS); } catch (e) {}
  smpIdbCarga();
  function smpDB() { return new Promise((ok, no) => { try { const r = indexedDB.open('lienzo-sonidos', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); }
  let SMPIDB = false; // ¿ya se leyó lo guardado en IndexedDB? (antes de eso no se escribe encima)
  function smpIdbCarga() { smpDB().then((db) => { const q = db.transaction('s').objectStore('s').get('lista'); q.onsuccess = () => { SMPIDB = true; const l = Array.isArray(q.result) ? q.result.filter((s) => s && /^s[a-z0-9]{1,14}$/.test(s.id) && typeof s.b === 'string') : []; const nuevos = l.filter((s) => !SMPL.some((x) => x.id === s.id)); if (nuevos.length) { SMPL = SMPL.concat(nuevos).slice(0, MAXS); for (const s of nuevos) { delete SMPA[s.id]; smpLimpia(s.id); } try { paintSnd(); } catch (e) {} } if (!l.length && SMPL.length) smpGuarda(); }; q.onerror = () => { SMPIDB = true; }; }).catch(() => { SMPIDB = true; }); }
  const smpGuarda = () => { const txt = JSON.stringify(SMPL); let ok = false; if (SMPIDB || !window.indexedDB) smpDB().then((db) => { db.transaction('s', 'readwrite').objectStore('s').put(SMPL, 'lista'); }).catch(() => {}); else setTimeout(smpGuarda, 400);
    try { if (txt.length < 1200000) { localStorage.setItem(SKEY, txt); ok = true; } else localStorage.removeItem(SKEY); } catch (e) { try { localStorage.removeItem(SKEY); } catch (er) {} }
    if (!ok && !window.indexedDB) { toast('SONIDOS', 'no hay espacio en este navegador: borra alguno', 1); return false; } return true; };
  const vozEnc = (a) => { const n = Math.floor(a.length / 2), q = new Int16Array(n); for (let i = 0; i < n; i++) q[i] = Math.max(-32767, Math.min(32767, Math.round((a[2 * i] + a[2 * i + 1]) * 16383))); let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const SMPR = {}; const vozDec2 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const q = new Int16Array(u.buffer, 0, u.length >> 1), n = q.length >> 1, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = q[2 * i] / 32767; R[i] = q[2 * i + 1] / 32767; } return [L, R]; };
  const vozDec = (s, r) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const q = new Int16Array(u.buffer, 0, u.length >> 1); if (r === 44100) { const a = new Float32Array(q.length); for (let i = 0; i < q.length; i++) a[i] = q[i] / 32767; return a; } const a = new Float32Array(q.length * 2); for (let i = 0; i < q.length; i++) { const x = q[i] / 32767, y = i + 1 < q.length ? q[i + 1] / 32767 : x; a[2 * i] = x; a[2 * i + 1] = (x + y) / 2; } return a; };
  function smpArr(id) { if (SMPA[id]) return SMPA[id]; try { if (id === '_') { const s = localStorage.getItem(VKEY); return s ? (SMPA._ = vozDec(s)) : null; } const e = SMPL.find((q) => q.id === id); if (e && e.s === 2) { const [L, R] = vozDec2(e.b); SMPR[id] = R; return (SMPA[id] = L); } return e ? (SMPA[id] = vozDec(e.b, e.r)) : null; } catch (e) { return null; } }
  const smpE = (id) => (id ? SMPL.find((q) => q.id === id) : null);
  const GOLR = ['kick', 'clap', 'hats', 'perc', 'bateria'];
  function nbDe(e) { if (!e || e.k !== 'compas' || !e.o) return 1; if (e._nb) return e._nb; // compases que dura (1, 2, 4 u 8) y su tempo de origen
    const by = Math.floor(e.b.length * 3 / 4), dur = by / 2 / (e.s === 2 ? 2 : 1) / (e.r || 44100); let nb = [1, 2, 4, 8].includes(e.nb) ? e.nb : 0, bpm = e.bpm >= 60 && e.bpm <= 200 ? e.bpm : 0;
    if (!nb && bpm) nb = [1, 2, 4, 8].reduce((a, c) => (Math.abs(c * 240 / bpm - dur) < Math.abs(a * 240 / bpm - dur) ? c : a), 1);
    if (!nb) nb = [1, 2, 4, 8].reduce((a, c) => (Math.abs(c * 240 / dur - 128) < Math.abs(a * 240 / dur - 128) ? c : a), 1);
    e._bpm = e.be && bpm ? bpm : nb * 240 / Math.max(.2, dur - .02); e._nb = nb; return nb; } // el Traductor deja 20 ms de margen en cada compás
  const pcMenor = (k, maj) => ((((maj ? k - 3 : k) % 12) + 12) % 12);
  function tonoDif(e) { if (!e || !Number.isFinite(e.key) || GOLR.includes(e.rol)) return 0; const d = ((pcMenor(BR.key, BR.maj) - pcMenor(e.key, e.maj)) % 12 + 12) % 12; return d > 5 ? d - 12 : d; } // semitonos para que suene en el tono de tu canción
  function cmpDe(f) { const e = f && f.ty === 'tuvoz' ? smpE(f.smp) : null; if (!e || !e.c || e.k !== 'compas' || !e.o) return null; nbDe(e);
    return { cmp: 1, est: Math.max(.5, Math.min(2, e._bpm / (BR.bpm || 124))), gol: GOLR.includes(e.rol) ? 1 : 0, st: f.st || 0 }; }
  const crudoF = (f) => !!(f && f.ty === 'tuvoz' && f.smp && (() => { const e = smpE(f.smp); return e && e.c; })());
  const tonoF = (f) => conTono(f.ty) && !(f.ty === 'tuvoz' && (() => { const e = smpE(f.smp); return e && e.c && !(e.f0 > 0); })());
  function micDe(f) { if (f && f.ty === 'tuvoz') { const e = smpE(f.smp); const a = smpArr(f.smp || '_'); setMic(a, e && e.c ? (+e.f0 || 0) : undefined, !!(e && e.c), f.smp ? SMPR[f.smp] : null); } } // el motor usa la grabación de esta figura
  function smpLimpia(id) { const k = '#' + (id || ''); for (const o of [cache, SRC, PL, WB, TBUF, RQ]) for (const x of Object.keys(o)) if (x.includes('tuvoz') && (id ? x.includes(k) : !x.includes('#'))) delete o[x]; }
  function vozGuardar(a) { try { const n = Math.floor(a.length / 2), q = new Int16Array(n); for (let i = 0; i < n; i++) q[i] = Math.max(-32767, Math.min(32767, Math.round((a[2 * i] + a[2 * i + 1]) * 16383))); let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); localStorage.setItem(VKEY, btoa(s)); } catch (e) {} }
  function vozCargarSin() { try { const s = localStorage.getItem(VKEY); if (!s) return; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const q = new Int16Array(u.buffer, 0, u.length >> 1), a = new Float32Array(q.length * 2); for (let i = 0; i < q.length; i++) { const x = q[i] / 32767, y = i + 1 < q.length ? q[i + 1] / 32767 : x; a[2 * i] = x; a[2 * i + 1] = (x + y) / 2; } setMic(a); } catch (e) {} }
  const vozHay = () => { try { return !!localStorage.getItem(VKEY); } catch (e) { return false; } };
  function vozLimpia(raw, sr) { // al ritmo del motor, sin silencios, nivel parejo
    const k = sr / SR, n = Math.floor(raw.length / k), a = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * k, j = p | 0, f = p - j; a[i] = (raw[j] || 0) + ((raw[j + 1] || 0) - (raw[j] || 0)) * f; }
    let dc = 0; for (let i = 0; i < n; i++) dc += a[i]; dc /= n || 1; for (let i = 0; i < n; i++) a[i] -= dc;
    const W = 441, rms = []; let mx = 0; for (let i = 0; i + W <= n; i += W) { let e = 0; for (let j = 0; j < W; j++) e += a[i + j] * a[i + j]; e = Math.sqrt(e / W); rms.push(e); if (e > mx) mx = e; }
    if (mx < .004) return null;
    const th = Math.max(.003, mx * .1); let s = rms.findIndex((e) => e > th), e = rms.length - 1 - [...rms].reverse().findIndex((x) => x > th);
    s = Math.max(0, s * W - 220); e = Math.min(n, (e + 1) * W + 2205); const len = Math.min(e - s, Math.floor(SR * 1.8)); if (len < 2205) return null;
    const o = a.slice(s, s + len); let pk = 0; for (const x of o) pk = Math.max(pk, Math.abs(x)); const g = .9 / pk; for (let i = 0; i < len; i++) o[i] *= g * Math.min(1, i / 64, (len - i) / 441);
    return o;
  }
  let VDEST = null;
  function vozNueva(a, de) { const dest = VDEST; VDEST = null; const f0 = setMic(a);
    if (dest) { let id = dest.id; if (!id) { id = 's' + Date.now().toString(36); SMPL.unshift({ id, n: (dest.n || 'SONIDO ' + (SMPL.length + 1)).toUpperCase().slice(0, 20), b: vozEnc(a), t: Date.now() }); SMPL = SMPL.slice(0, MAXS); } else { const e = SMPL.find((q) => q.id === id); if (e) { e.b = vozEnc(a); e.t = Date.now(); } }
      SMPA[id] = a; smpGuarda(); smpLimpia(id); paintSnd(); if (dest.add) { window.__addSmpOn = 1; try { add('tuvoz'); } finally { window.__addSmpOn = 0; } const f = F[F.length - 1]; if (f && f.ty === 'tuvoz') { f.smp = id; const se = smpE(id); if (se && se.k === 'compas') { f.ed = { rows: { 0: { 0: 1 } }, all: true }; f.fr = nbDe(se); f.v = Math.max(0, BANK.tuvoz.findIndex((q) => q[1].modo === 'nota')); const td = tonoDif(se); if (td) setTimeout(() => toast(se.n, 'está en otro tono que tu canción: toca AJUSTAR TONO (' + (td > 0 ? '+' : '') + td + ')', 1), 900); } if (f.au) { unbuild(f); build(f); } save(); after(); } }
      const e = SMPL.find((q) => q.id === id); paintVoz(); return toast(e ? e.n : 'SONIDO', 'guardado en tus sonidos' + (f0 ? ' · afinado al tono' : ' · suena como ritmo'), 1); }
    vozGuardar(a); delete SMPA._; smpLimpia(null);
    paintVoz(); toast('TU VOZ', (de || 'grabada') + (f0 ? ' · afinada al tono' : ' · sin tono, suena como ritmo'), 1);
  }
  function grabarA(dest) { VDEST = dest; grabarVoz(); }
  function vozFin(raw, sr, de) { const a = vozLimpia(raw, sr); if (!a) { toast('TU VOZ', 'no se oyó nada, intenta más cerca', 1); paintVoz(); return; } vozNueva(a, de); }
  function vozArchivo() {
    let inp = $('vozin'); if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*,video/*'; inp.id = 'vozin'; inp.hidden = true; document.body.appendChild(inp);
      inp.addEventListener('change', async () => { const fl = inp.files && inp.files[0]; inp.value = ''; if (!fl) return; try { if (!ctx) await initAudio(); toast('TU VOZ', 'leyendo audio…', 1); const ab = await fl.arrayBuffer(), b = await new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); const n = Math.min(b.length, Math.floor(b.sampleRate * 6)), mono = new Float32Array(n); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / b.numberOfChannels; } vozFin(mono, b.sampleRate, 'cargada'); } catch (e) { toast('TU VOZ', 'no se pudo leer ese audio', 1); } }); }
    inp.click();
  }
  async function grabarVoz() {
    if (vozRec) return;
    const md = navigator.mediaDevices, pol = document.featurePolicy || document.permissionsPolicy;
    if (vozFile || !md || !md.getUserMedia || (pol && pol.allowsFeature && !pol.allowsFeature('microphone'))) { vozFile = true; paintVoz(); return vozArchivo(); }
    vozRec = { st: 'pide' }; paintVoz();
    let stream; try { if (!ctx) await initAudio(); stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { vozRec = null; vozFile = true; paintVoz(); toast('MICRÓFONO', 'aquí no se puede usar · toca ↑ AUDIO para elegir una grabación', 1); return; }
    try { if (ctx.state !== 'running') await ctx.resume(); } catch (e) {}
    const src = ctx.createMediaStreamSource(stream), sp = ctx.createScriptProcessor(4096, 1, 1), z = ctx.createGain(), bufs = [], sr = ctx.sampleRate, need = Math.floor(sr * 2);
    z.gain.value = 0; let got = 0;
    if (escG) escG.gain.setTargetAtTime(.2, ctx.currentTime, .05); // la música baja mientras hablas
    vozRec = { st: 'graba', t0: performance.now() }; vozT0 = performance.now(); paintVoz(); toast('HABLA', '2 segundos', 1);
    const fin = () => { if (!vozRec) return; vozRec = null; try { sp.disconnect(); src.disconnect(); z.disconnect(); } catch (e) {} stream.getTracks().forEach((t) => t.stop()); if (escG) escG.gain.setTargetAtTime(1, ctx.currentTime, .08); const raw = new Float32Array(got); let o = 0; for (const b of bufs) { raw.set(b.subarray(0, Math.min(b.length, got - o)), o); o += b.length; if (o >= got) break; } vozFin(raw, sr); };
    sp.onaudioprocess = (ev) => { if (!vozRec) return; const d = ev.inputBuffer.getChannelData(0); bufs.push(new Float32Array(d)); got = Math.min(need, got + d.length); if (got >= need) fin(); };
    src.connect(sp); sp.connect(z); z.connect(ctx.destination);
    setTimeout(fin, 2600); // por si el procesador se detiene
  }
  function paintVoz() { const b = $('grv'); if (!b) return; b.textContent = vozRec ? (vozRec.st === 'pide' ? '● …' : '● 2 s') : vozFile ? '↑ AUDIO' : vozHay() ? '● OTRA' : '● VOZ'; b.classList.toggle('on', !!vozRec); b.setAttribute('aria-label', vozFile ? 'Elegir una grabación de audio para TU VOZ' : 'Grabar 2 segundos de tu voz con el micrófono'); }
  vozCargarSin();
  function vozCargar() { delete SMPA._; smpLimpia(null); }
  /* DESHACER: antes de cada toque se guarda una foto del lienzo; ↶ vuelve a la anterior (hasta 60) */
  /* ---------- HISTORIAL: cada cambio guardado del estudio (figuras, canciones, escenas) es un paso. Un gesto largo (arrastrar, deslizar) cuenta como uno solo. Cambiar de escena o tocar en CABINA no son pasos ---------- */
  const HIST = [], REDO = []; let histCur = null, histT = 0, histIgn = 0;
  const histSnap = () => JSON.stringify(F.filter((f) => !f.in).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0)).map((f) => { const t = f.tw && isFinite(f.tw.x1) ? f.tw : null; return { k: f.k, ty: f.ty, x: t ? t.x1 : f.x, y: t ? t.y1 : f.y, v: f.v, s: f.s, r: f.r, vol: t && isFinite(t.v1) ? t.v1 : f.vol, fx: f.fx || '', mu: !!f.mu, col: f.col || null, fr: f.fr || 1, tz: tzSave(f), ed: edSave(f), sd: f.sd, smp: f.smp, st: f.st || undefined }; }));
  const ordena = (o) => (Array.isArray(o) ? o.map(ordena) : o && typeof o === 'object' ? Object.keys(o).sort().reduce((r, k) => { r[k] = ordena(o[k]); return r; }, {}) : o); // mismo estado = mismo texto, sin importar el orden en que se tocó
  const porK = (o) => { const r = {}; for (const z in o) r[z] = o[z].map((sc) => (sc ? Object.assign({}, sc, { F: (sc.F || []).slice().sort((a, b) => (String(a.k) < String(b.k) ? -1 : String(a.k) > String(b.k) ? 1 : 0)) }) : sc)); return r; }; /* el orden de las figuras dentro de una escena no es un cambio */
  const estSnap = () => { const o = {}; for (const z of Object.keys(ESCZ).sort()) if ((z === '' || BAR.some((b) => b.id === z)) && Array.isArray(ESCZ[z]) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; return '{"F":' + histSnap() + ',"bar":' + JSON.stringify(ordena(BAR)) + ',"esc":' + JSON.stringify(escPack(ordena(porK(o)))) + ',"escn":' + JSON.stringify(ordena(ESCN)) + ',"loop":' + JSON.stringify(ordena(LOOPZ)) + '}'; };
  const sinEsc = (x) => x.slice(0, x.indexOf(',"esc":')) + x.slice(x.indexOf(',"escn":'));
  function histFija(forzar) { clearTimeout(histT); histT = 0; if (histIgn) return; let s; try { s = estSnap(); } catch (e) { return; }
    if (histCur === null || (!forzar && (MODO === 'tocar' || window.__lzApplying))) { histCur = s; return paintUndo(); }
    if (s === histCur) return; if (Date.now() - ESCAPLICA < 2500 && sinEsc(s) === sinEsc(histCur)) { histCur = s; return; } /* al cambiar de escena, el ajuste de sus datos no es un paso */ HIST.push(histCur); if (HIST.length > 60) HIST.shift(); REDO.length = 0; histCur = s; paintUndo(); }
  const histMarca = () => { if (histIgn) return; clearTimeout(histT); histT = setTimeout(() => histFija(false), 450); };
  function histPush() { if (histT) histFija(true); }
  function histSuma(fn) { histIgn++; try { fn(); } finally { histIgn--; } clearTimeout(histT); histT = 0; histCur = estSnap(); paintUndo(); } // lo que termina de llegar se suma al último paso
  function histGrupo(fn) { histPush(); histIgn++; let r; try { r = fn(); } finally { histIgn--; } histFija(true); return r; } // varias cosas juntas = un solo paso // cierra el cambio anterior para que el nuevo sea su propio paso
  function estApply(s) { const q = JSON.parse(s); histIgn++;
    try { for (const e of F) if (e.in) { try { release(e, false, true); } catch (er) { e.in = null; } }
      BAR = Array.isArray(q.bar) ? q.bar.filter(barOk) : []; BCAM = undefined; BSEL = null; barGuarda();
      ESCZ = {}; { const u = escUnpack(q.esc) || {}; for (const z in u) if (Array.isArray(u[z])) ESCZ[z] = u[z].slice(0, 8); }
      for (const k in ESCN) delete ESCN[k]; Object.assign(ESCN, q.escn || {}); for (const k in ESCP) delete ESCP[k]; for (const k in LOOPZ) delete LOOPZ[k]; Object.assign(LOOPZ, q.loop || {});
      const pool = new Map(); for (const f of F) if (f.k && !pool.has(f.k)) pool.set(f.k, f); const usa = new Set(); sel.clear(); dsel = null;
      F = (q.F || []).filter((e) => e && TY.includes(e.ty)).map((e) => { let f = kOk(e.k) && pool.get(e.k);
        const igual = f && !usa.has(f) && f.ty === e.ty && f.v === e.v && f.s === e.s && f.r === e.r && (f.smp || null) === (e.smp || null) && JSON.stringify(f.sd || null) === JSON.stringify(e.sd || null);
        if (igual) { usa.add(f); const fx0 = f.fx || '', c0 = JSON.stringify(f.col || null); f.tw = null; f.mv = null; f.ob = null; Object.assign(f, { x: e.x, y: e.y, vol: e.vol, mu: !!e.mu, col: colOk(e.col), fr: e.fr || 1, tz: tzLoad(e.tz), ed: edLoad(e.ed), fx: e.fx || '' }); if (f.au && (fx0 !== f.fx || c0 !== JSON.stringify(f.col || null))) { try { applyFx(f.au, fxOf(f)); } catch (er) {} } return f; }
        f = mk(e.ty, e.x, e.y, e.v, e.s, e.r, e.vol); Object.assign(f, { fx: e.fx || '', mu: !!e.mu, col: colOk(e.col), fr: e.fr || 1, tz: tzLoad(e.tz), ed: edLoad(e.ed), sd: sdOk(e.sd), smp: smpOk(e.smp), st: stOk(e.st) }); if (kOk(e.k)) f.k = e.k; if (ctx && activo(f)) { build(f); startDrone(f); } return f; });
      for (const f of pool.values()) if (!usa.has(f)) { try { if (f.au) unbuild(f); } catch (er) {} }
      for (const k of ['a', 'b']) if (MZ[k] && !BAR.some((b) => b.id === MZ[k])) MZ[k] = null;
      escGuarda(); mzGuarda(); computeK(); barrioAplica(true); save(); clearTimeout(ESCSYNC); after(); try { paintSet(true); } catch (e) {} escFoco(); paintEsc(); if (ctx) liveParams();
    } finally { histIgn--; }
    clearTimeout(histT); histT = 0; histCur = estSnap(); paintUndo(); }
  function deshacer() { histFija(true); if (!HIST.length) return toast('DESHACER', 'no hay nada más para deshacer', 1); REDO.push(histCur); estApply(HIST.pop()); toast('DESHECHO', HIST.length ? 'quedan ' + HIST.length + ' pasos · ↷ lo rehace' : 'era el último paso · ↷ lo rehace', 1); }
  function rehacer() { histFija(true); if (!REDO.length) return toast('REHACER', 'no hay nada para rehacer', 1); HIST.push(histCur); estApply(REDO.pop()); toast('REHECHO', REDO.length ? 'quedan ' + REDO.length + ' para rehacer' : 'estás en lo último', 1); }
  function paintUndo() { const b = $('undo'); if (b) { b.disabled = !HIST.length; b.style.opacity = HIST.length ? '' : '.35'; } const r = $('redo'); if (r) r.hidden = !REDO.length; }
  function mapaAgranda() { if (!MAPA) MAPA = { w: Math.round(W), h: Math.round(H), r: +R.toFixed(2) }; const nw = Math.min(4000, Math.round(W * 2)), nh = Math.min(4000, Math.round(H * 2)); if (nw <= W && nh <= H) return toast('MAPA', 'ya está en el tamaño máximo', 1);
    const A0 = Object.assign({}, A), dx = (nw - W) / 2, dy = (nh - H) / 2, toW = (p, q) => [A0.x + p * A0.w + dx, A0.y + q * A0.h + dy], s0 = S;
    MAPA = { w: nw, h: nh, r: MAPA.r || +R.toFixed(2), grande: true }; mapaGuarda(); resize(); const toR = (wx, wy) => [c01((wx - A.x) / A.w), c01((wy - A.y) / A.h)];
    for (const f of F) { [f.x, f.y] = toR(...toW(f.x, f.y)); f.tw = null; f.mv = null; f.ob = null; if (f.tz) { f.tz.pts = f.tz.pts.map((p) => toR(...toW(p[0], p[1]))); f.tz.n = tzNotes(f.tz.pts); } }
    for (const d of DU) [d.x, d.y] = toR(...toW(d.x, d.y));
    for (const b of BAR) { b.x += dx; b.y += dy; } barGuarda();
    CAM.fit = false; CAM.s = Math.max(s0, Math.min(1, Math.max(RW / W, RH / H) * 1.6)); CAM.x = W / 2; CAM.y = H / 2; camAplica(); camGuarda(); computeK(); after(); if (ctx) liveParams();
    toast('MAPA', 'el doble de grande · lo de antes quedó al centro · arrastra el vacío para moverte', 1); }
  /* EDITOR DE PASOS: una fila por vuelta de la frase; lo que tocas queda fijo */
  const ED = { f: null };
  function edAbrir(f) { if (!f || !samp(f) || f.in) return toast('PASOS', 'esta figura no tiene pasos para editar', 1); ED.f = f; sel.clear(); sel.add(f.id); after(); $('edp').classList.add('on'); paintEd(); }
  function edCerrar() { ED.f = null; $('edp').classList.remove('on'); }
  function edToca(v, s) { const f = ED.f; if (!f) return; histPush(); const base = baseVuelta(f, v), cur = edAplicar(f, v, base).includes(s); f.ed = f.ed || { rows: {}, all: false }; const r = f.ed.rows[v] || (f.ed.rows[v] = {}); const nv = cur ? 0 : 1; if (!f.ed.all && (nv === 1) === base.includes(s)) delete r[s]; else r[s] = nv; if (!Object.keys(r).length) delete f.ed.rows[v]; if (!f.ed.all && !Object.keys(f.ed.rows).length) f.ed = null; save(); paintEd(); }
  function edTodo() { const f = ED.f; if (!f) return; histPush(); const fr = f.fr || 1, n = len(f); if (f.ed && f.ed.all) { f.ed.all = false; for (const v of Object.keys(f.ed.rows)) { const base = baseVuelta(f, +v), r = f.ed.rows[v]; for (const s of Object.keys(r)) if ((r[s] === 1) === base.includes(+s)) delete r[s]; else if (r[s] && typeof r[s] === 'object' && base.includes(+s)) {} if (!Object.keys(r).length) delete f.ed.rows[v]; } if (!Object.keys(f.ed.rows).length) f.ed = null; toast('PASOS', 'la posición vuelve a mandar en lo que no tocaste', 1); }
    else { const rows = {}; for (let v = 0; v < fr; v++) { const on = edAplicar(f, v, baseVuelta(f, v)), r = {}; for (let s = 0; s < n; s++) r[s] = on.includes(s) ? 1 : 0; rows[v] = r; } f.ed = { rows, all: true }; toast('TODO MÍO', 'el ritmo queda fijo · ahora la altura cambia la nota', 1); } save(); paintEd(); }
  function edBorrar() { const f = ED.f; if (!f || !f.ed) return; histPush(); f.ed = null; save(); paintEd(); toast('PASOS', 'volvió a automático', 1); }
  function edFrase(fr) { const f = ED.f; if (!f) return; histPush(); f.fr = fr; save(); paintUI(); paintEd(); }
  function paintEd() { const f = ED.f, p = $('edp'); if (!f || !p) return; if (!F.includes(f)) return edCerrar(); const fr = f.fr || 1, n = len(f), g = $('edg');
    $('edt').textContent = LBL[f.ty] + ' · ciclo ' + n + ' · frase ×' + fr + (f.ed && f.ed.all ? ' · TODO MÍO' : f.ed ? ' · con cambios' : ' · automático');
    g.textContent = ''; g.style.gridTemplateColumns = '22px repeat(' + n + ',1fr)';
    for (let v = 0; v < fr; v++) { const lb = document.createElement('span'); lb.className = 'edl'; lb.textContent = fr > 1 ? String(v + 1) : ''; g.append(lb); const base = baseVuelta(f, v), on = edAplicar(f, v, base), r = f.ed && f.ed.rows[v];
      for (let s = 0; s < n; s++) { const c = document.createElement('button'); c.className = 'edc' + (on.includes(s) ? ' on' : '') + (r && r[s] !== undefined && !(f.ed && f.ed.all) ? ' fijo' : '') + (s % 4 === 0 ? ' t' : ''); c.dataset.v = v; c.dataset.s = s; { const w = r && r[s]; if (w && typeof w === 'object' && w.v !== undefined) c.style.opacity = String(.35 + .65 * w.v); } c.setAttribute('aria-label', 'vuelta ' + (v + 1) + ', paso ' + (s + 1) + (on.includes(s) ? ', suena' : ', calla')); c.addEventListener('click', () => edToca(v, s)); g.append(c); } }
    $('edall').textContent = f.ed && f.ed.all ? 'SOLTAR (vuelve la posición)' : 'TODO MÍO'; $('edall').classList.toggle('on', !!(f.ed && f.ed.all)); $('edclr').disabled = !f.ed; $('edclr').style.opacity = f.ed ? '' : '.35';
    for (const b of p.querySelectorAll('[data-fr]')) b.classList.toggle('on', +b.dataset.fr === fr); }
  function edPlayhead(now) { const f = ED.f; if (!f || !playing) return; const g = stepQ.length ? (() => { let q = -1; for (const x of stepQ) if (x[0] <= now) q = x[2]; return q; })() : -1; if (g < 0) return; const v = fila(f, g), s = st(f, g); if (ED.ph === v * 100 + s) return; ED.ph = v * 100 + s; for (const c of document.querySelectorAll('#edg .edc.ph')) c.classList.remove('ph'); const c = document.querySelector('#edg .edc[data-v="' + v + '"][data-s="' + s + '"]'); if (c) c.classList.add('ph'); }
  { const p = document.createElement('div'); p.id = 'edp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Editar pasos');
    p.innerHTML = '<div class="edh"><span id="edt"></span><button id="edx" aria-label="Cerrar">LISTO</button></div><div id="edg"></div><div class="edr"><span class="edl2">FRASE</span><button data-fr="1">×1</button><button data-fr="2">×2</button><button data-fr="4">×4</button><button data-fr="8">×8</button></div><div class="edr"><button id="edall">TODO MÍO</button><button id="edclr">AUTOMÁTICO</button></div>';
    $('stage').append(p); $('edx').addEventListener('click', edCerrar); $('edall').addEventListener('click', edTodo); $('edclr').addEventListener('click', edBorrar); for (const b of p.querySelectorAll('[data-fr]')) b.addEventListener('click', () => edFrase(+b.dataset.fr)); }
  function add(ty) {
    histPush();
    if (F.length >= MAXT) return toast('LLENO', 'máximo ' + MAXT + ' figuras en el mapa', 1);
    let zb = barrioCam(); if (MODO === 'tocar' && BAR.length && !deckDe(zb)) zb = mzBar(MZ.xf < .5 ? 'a' : 'b'); const zf = enZona(zonaId(zb));
    if (zf.length >= MAXF) return toast('LLENO', 'máximo ' + MAXF + ' figuras ' + (zb ? 'por barrio' : 'fuera de los barrios'), 1);
    const same = zf.filter((f) => f.ty === ty); if (ty === 'acido' && zf.filter((f) => f.ty === 'acido').length >= MAXA) return toast('ÁCIDO', 'máximo ' + MAXA + (zb ? ' por barrio' : ''), 1);
    // la nueva suena distinta a sus hermanas: otro sonido, otro tamaño (otro ciclo) y otro giro; misma tonalidad y mismo reloj
    const n = same.length, used = new Set(same.map((f) => f.v)); let v = Math.floor(Math.random() * 20), tries = 0; while (used.has(v) && tries++ < 20) v = (v + 7) % 20; // cada vez sale una de las 20, al azar, distinta a sus hermanas
    const sizes = ty === 'bajo' ? [5, 3, 4, 2] : [5, 3, 1, 4, 6, 2], s = sizes[n % sizes.length];
    let bx = .5, by = .5, best = -1;
    { const hw = RW / (2 * S) || A.w / 2, hh = RH / (2 * S) || A.h / 2, cx = CAM.x == null ? A.x + A.w / 2 : CAM.x, cy = CAM.y == null ? A.y + A.h / 2 : CAM.y;
      for (let i = 0; i < 40; i++) { let wx, wy; if (zb) { const an = Math.random() * 2 * Math.PI, rr = zb.r * .72 * Math.sqrt(Math.random()); wx = zb.x + Math.cos(an) * rr; wy = zb.y + Math.sin(an) * rr; if (barrioEn(wx, wy) !== zb) continue; } else { wx = cx + (Math.random() - .5) * 1.4 * Math.min(hw, A.w / 2); wy = cy + (Math.random() - .5) * 1.2 * Math.min(hh, A.h / 2); if (barrioEn(wx, wy)) continue; }
        const x = Math.min(.97, Math.max(.03, (wx - A.x) / A.w)), y = Math.min(.97, Math.max(.03, (wy - A.y) / A.h)); let md = 9e9; for (const f of zf) md = Math.min(md, Math.hypot((f.x - x) * A.w, (f.y - y) * A.h)); if (md > best) { best = md; bx = x; by = y; } } }
    const f = mk(ty, bx, by, v, s, n * 3, n ? .8 : 1); if (MODO === 'tocar' && playing) f.esp = true; F.push(f); if (ctx && activo(f)) { build(f); startDrone(f); }
    sel.clear(); sel.add(f.id); after(); toast(LBL[ty] + ' ' + idOf(f), BANK[ty][v][0]);
    if (ty === 'tuvoz' && !vozHay() && !window.__addSmpOn) toast('TU VOZ', 'toca ● VOZ y habla, canta o haz un sonido · 2 s', 1);
  }
  function dupSel() {
    histPush();
    if (dsel || !sel.size) return; const src = F.filter((f) => sel.has(f.id) && !f.in), nu = [];
    for (const o of src) {
      const oz = enZona(zonaId(barrioDe(o))); if (F.length >= MAXT || oz.length >= MAXF) { toast('LLENO', 'máximo ' + MAXF + ' figuras por barrio', 1); break; }
      if (o.ty === 'acido' && oz.filter((f) => f.ty === 'acido').length >= MAXA) { toast('ÁCIDO', 'máximo ' + MAXA + ' por barrio', 1); continue; }
      const dx = 84 / A.w, x = o.x + dx <= .97 ? o.x + dx : o.x - dx, f = mk(o.ty, Math.min(.97, Math.max(.03, x)), o.y, o.v, o.s, o.r, o.vol); f.mu = o.mu; f.fx = o.fx || ''; f.col = o.col ? { c: o.col.c, a: o.col.a } : null; f.fr = o.fr || 1; f.smp = o.smp; F.push(f); nu.push(f); if (ctx) { build(f); startDrone(f); }
    }
    if (!nu.length) return; sel.clear(); for (const f of nu) sel.add(f.id); after();
  }
  let TODO_ULT = null;
  function removeSel() {
    if (dsel) { histPush(); return removeDu(); }
    if (!sel.size) return;
    { const vivas = F.filter((f) => !f.in); if (BAR.length && vivas.length && vivas.every((f) => sel.has(f.id))) return borrarTodo(); }
    histPush(); const gone = F.filter((f) => sel.has(f.id)); for (const e of F) if (e.in && sel.has(e.in)) release(e, false, true); for (const f of gone) unbuild(f);
    F = F.filter((f) => !sel.has(f.id)); sel.clear(); escOlvida(new Set(gone.map((f) => f.k).filter(Boolean))); save(); after(); toast('BORRADAS', gone.length + (gone.length === 1 ? ' figura' : ' figuras') + ' · también de sus escenas · ↶ las devuelve', 1);
  }
  function escOlvida(ks) { if (!ks.size) return; let n = 0; for (const z in ESCZ) for (const sc of ESCZ[z] || []) if (sc && Array.isArray(sc.F)) { const a = sc.F.length; sc.F = sc.F.filter((q) => !ks.has(q.k)); n += a - sc.F.length; } if (n) escGuarda(); }
  function barEscala(b, nr) { if (!b || !(nr > 20)) return; const k = nr / b.r; if (Math.abs(k - 1) < 1e-3) return; const fs = F.filter((f) => !f.in && barrioDe(f) === b);
    for (const f of fs) { const [x, y] = px(f); f.x = c01((b.x + (x - b.x) * k - A.x) / A.w); f.y = c01((b.y + (y - b.y) * k - A.y) / A.h); if (f.tw) f.tw = null; }
    b.r = nr; b.x = Math.max(nr + 4, Math.min(W - nr - 4, b.x)); b.y = Math.max(nr + 4, Math.min(H - nr - 4, b.y));
    for (const sc of ESCZ[b.id] || []) for (const q of (sc && sc.F) || []) { if (isFinite(q.rx)) q.rx = +(q.rx * k).toFixed(1); if (isFinite(q.ry)) q.ry = +(q.ry * k).toFixed(1); }
    escGuarda(); }
  function borrarCancion(b) { if (!b) return; histPush(); const z = b.id, gone = F.filter((f) => enZ(f, z)); for (const e of F) if (e.in && gone.some((g) => g.id === e.in)) { try { release(e, false, true); } catch (er) { e.in = null; } }
    for (const f of gone) { try { if (f.au) unbuild(f); } catch (er) {} } F = F.filter((f) => !gone.includes(f)); sel.clear(); dsel = null;
    BAR = BAR.filter((q) => q !== b); delete ESCZ[z]; delete ESCN[z]; delete ESCP[z]; delete LOOPZ[z]; for (const k of ['a', 'b']) if (MZ[k] === z) MZ[k] = null; BCAM = undefined; BSEL = null;
    barGuarda(); escGuarda(); mzGuarda(); barrioAplica(true); save(); after(); try { paintSet(true); } catch (e) {} paintEsc(); toast('CANCIÓN BORRADA', bNombre(b) + ' y sus ' + gone.length + ' figuras · ↶ la devuelve', 1); }
  function borrarTodo() { try { TODO_ULT = lzSnap('ANTES DE BORRAR TODO'); rspGuardar(true); } catch (e) {} for (const e of F) { try { if (e.au) unbuild(e); } catch (er) {} } const n = F.length, nb = BAR.length;
    F = []; sel.clear(); dsel = null; BAR = []; BCAM = undefined; BSEL = null; MZ.a = null; MZ.b = null; for (const k in ESCZ) delete ESCZ[k]; for (const k in ESCN) delete ESCN[k]; for (const k in ESCP) delete ESCP[k]; for (const k in LOOPZ) delete LOOPZ[k];
    barGuarda(); escGuarda(); mzGuarda(); barrioAplica(true); save(); after(); paintSet(true); paintEsc(); if (MODO === 'tocar') try { vista('estudio', true); } catch (e) {}
    toast('BORRADO TODO', n + ' figuras y ' + nb + (nb === 1 ? ' canción' : ' canciones') + ' · ↶ lo devuelve · también queda en RESPALDOS', 1); }
  function nextSound() {
    const fs = F.filter((f) => sel.has(f.id)); if (!fs.length) return;
    for (const f of fs) { f.v = (f.v + 1) % 20; if (f.ty === 'acido' && f.au) acidPreset(f); if (f.ty === 'drone') startDrone(f); }
    after();
  }
  function grow(dir) { for (const f of F) if (sel.has(f.id)) f.vol = Math.max(.2, Math.min(2, +(f.vol + dir * .15).toFixed(2))); after(); }
  function nextCycle(f) { const order = f.ty === 'bajo' ? [5, 3, 2, 1, 0, 4] : [5, 3, 2, 1, 0, 4, 6, 7], i = order.indexOf(szi(f)); f.s = order[(i + 1) % order.length]; f.r = rot(f); after(); toast(LBL[f.ty], 'ciclo de ' + len(f) + ' pasos' + (slow(f) > 1 ? ' · ' + slow(f) + ' veces más lento' : '')); }
  function turn(dir) { for (const f of F) if (sel.has(f.id)) f.r = rot({ ...f, r: f.r + dir }); after(); }
  function after() { computeK(); liveParams(); save(); paintUI(); }

  /* ---------- código: efectos que se escriben, para todo o para las figuras elegidas ---------- */
  const FXW = { eco: [.4, 3], sala: [.4], filtro: [800], pasaaltos: [400], sucio: [3], trituradora: [6], corte: [8], paneo: [2], vibra: [4], anillo: [220], resuena: [4], fase: [.5], vocal: [1], chorro: [.25], pliegue: [3], radio: [.6] };
  const FXL = { eco: [[0, 1], [1, 8]], sala: [[0, 1]], filtro: [[60, 18000]], pasaaltos: [[30, 12000]], sucio: [[1, 20]], trituradora: [[2, 12]], corte: [[1, 32]], paneo: [[.25, 16]], vibra: [[.25, 32]], anillo: [[20, 4000]], resuena: [[.25, 32]], fase: [[.125, 16]], vocal: [[.125, 16]], chorro: [[.125, 16]], pliegue: [[1, 8]], radio: [[0, 1]] };
  function parseFx(src) { // lenguaje propio y cerrado: solo estas palabras con números, nada más se ejecuta
    const out = [], re = /([a-zñáéíóú]+)\s*(?:\(([^)]*)\))?/gi; let mm;
    while ((mm = re.exec(src))) {
      const w = mm[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (w === 'limpiar' || w === 'nada') return [];
      if (!FXW[w]) throw new Error("no conozco '" + mm[1] + "'");
      let raw = (mm[2] || '').trim(); if (/^0,\d+$/.test(raw)) raw = raw.replace(',', '.');
      const given = raw ? raw.split(',').map((s) => Number(s.trim())) : []; if (given.some((v) => !Number.isFinite(v))) throw new Error("número raro en '" + mm[1] + "'");
      out.push([w, FXW[w].map((d, i) => Math.max(FXL[w][i][0], Math.min(FXL[w][i][1], given[i] == null ? d : given[i])))]); if (out.length >= 6) break;
    }
    return out;
  }
  const fxText = (list) => list.map(([n, a]) => n + '(' + a.join(',') + ')').join('.');
  function stage(name, a) {
    const i = ctx.createGain(), o = ctx.createGain(), nodes = [i, o], oscs = [], bar = STEP * 16, t0 = playing ? start + Math.ceil((ctx.currentTime - start) / bar) * bar : ctx.currentTime;
    const lfo = (type, hz, depth, param) => { const os = ctx.createOscillator(), g = ctx.createGain(); os.type = type; os.frequency.value = hz; g.gain.value = depth; os.connect(g); g.connect(param); os.start(t0); oscs.push(os); nodes.push(g); };
    if (name === 'eco') { const d = ctx.createDelay(2), fb = ctx.createGain(), wet = ctx.createGain(); d.delayTime.value = STEP * a[1]; fb.gain.value = .45; wet.gain.value = a[0]; i.connect(o); i.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(o); nodes.push(d, fb, wet); }
    else if (name === 'sala') { const wet = ctx.createGain(); wet.gain.value = a[0] * 2.4; i.connect(o); i.connect(wet); wet.connect(sin || o); nodes.push(wet); } // la sala es una sola para todo el lienzo: cada figura le manda su parte (antes cada una tenía su propia sala y en la cabina pesaba)
    else if (name === 'filtro' || name === 'pasaaltos') { const f = ctx.createBiquadFilter(); f.type = name === 'filtro' ? 'lowpass' : 'highpass'; f.frequency.value = a[0]; f.Q.value = 1.2; i.connect(f); f.connect(o); nodes.push(f); }
    else if (name === 'sucio' || name === 'trituradora') {
      const sh = ctx.createWaveShaper(), c = new Float32Array(4097), k = a[0], q = Math.pow(2, a[0]) / 2;
      for (let n = 0; n < 4097; n++) { const x = n / 2048 - 1; c[n] = name === 'sucio' ? Math.tanh(k * x) / Math.tanh(k) : Math.round(x * q) / q; }
      sh.curve = c; i.connect(sh); sh.connect(o); nodes.push(sh);
    }
    else if (name === 'corte') { o.gain.value = .5; i.connect(o); lfo('square', a[0] / bar, .5, o.gain); }
    else if (name === 'vibra') { o.gain.value = .55; i.connect(o); lfo('sine', a[0] / bar, .45, o.gain); }
    else if (name === 'paneo' && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); i.connect(pn); pn.connect(o); nodes.push(pn); lfo('sine', a[0] / bar, .9, pn.pan); }
    else if (name === 'anillo') { const g = ctx.createGain(), os = ctx.createOscillator(), dry = ctx.createGain(); g.gain.value = 0; os.frequency.value = a[0]; os.connect(g.gain); os.start(); oscs.push(os); dry.gain.value = .2; o.gain.value = 1.3; i.connect(g); g.connect(o); i.connect(dry); dry.connect(o); nodes.push(g, dry); }
    else if (name === 'resuena') { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 13; f.frequency.value = 900; o.gain.value = .55; i.connect(f); f.connect(o); nodes.push(f); lfo('sine', a[0] / bar, 2400, f.detune); }
    else if (name === 'fase') { let p = i; for (let q = 0; q < 4; q++) { const ap = ctx.createBiquadFilter(); ap.type = 'allpass'; ap.frequency.value = 420 + q * 520; ap.Q.value = .9; p.connect(ap); p = ap; nodes.push(ap); lfo('sine', a[0] / bar, 2000, ap.detune); } o.gain.value = .7; p.connect(o); i.connect(o); }
    else if (name === 'vocal') { const dry = ctx.createGain(); dry.gain.value = .12; i.connect(dry); dry.connect(o); nodes.push(dry); for (const [fq, dep, gn] of [[520, 900, 2.6], [1500, -800, 2.2]]) { const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = 7; g.gain.value = gn; i.connect(b); b.connect(g); g.connect(o); nodes.push(b, g); lfo('sine', a[0] / bar, dep, b.detune); } }
    else if (name === 'chorro') { const d = ctx.createDelay(.05), fb = ctx.createGain(); d.delayTime.value = .0035; fb.gain.value = .8; o.gain.value = .6; i.connect(d); d.connect(fb); fb.connect(d); d.connect(o); i.connect(o); nodes.push(d, fb); lfo('sine', a[0] / bar, .0027, d.delayTime); }
    else if (name === 'pliegue') { const sh = ctx.createWaveShaper(), c = new Float32Array(4097); for (let n = 0; n < 4097; n++) c[n] = Math.sin((n / 2048 - 1) * a[0] * Math.PI / 2); sh.curve = c; sh.oversample = '2x'; i.connect(sh); sh.connect(o); nodes.push(sh); }
    else if (name === 'radio') { const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), sh = ctx.createWaveShaper(), c = new Float32Array(1025); hp.type = 'highpass'; hp.frequency.value = 300 + 500 * a[0]; lp.type = 'lowpass'; lp.frequency.value = 3400 - 1800 * a[0]; for (let n = 0; n < 1025; n++) { const x = n / 512 - 1; c[n] = Math.tanh(x * (1.5 + 3 * a[0])); } sh.curve = c; o.gain.value = 1.3; i.connect(hp); hp.connect(lp); lp.connect(sh); sh.connect(o); nodes.push(hp, lp, sh); }
    else i.connect(o);
    return { i, o, kill: () => { for (const os of oscs) try { os.stop(); os.disconnect(); } catch (e) {} for (const n of nodes) try { n.disconnect(); } catch (e) {} } };
  }
  function colList(col) {
    const c = colOk(col); if (!c) return []; const a = c.a;
    return [{ rojo: ['sucio', [1 + 11 * a]], azul: ['eco', [.2 + .7 * a, 3]], verde: ['resuena', [Math.max(.25, Math.min(32, 1 + 7 * a))]], blanco: ['sala', [.2 + .8 * a]], morado: ['trituradora', [Math.max(2, Math.round(12 - 9 * a))]], amarillo: ['corte', [Math.pow(2, 1 + Math.round(a * 4))]], naranja: ['fase', [.25 + 3.75 * a]], celeste: ['chorro', [.25 + 1.75 * a]], rosa: ['anillo', [Math.round(60 + 1100 * a * a)]], gris: ['radio', [a]], lima: ['paneo', [.5 + 7.5 * a]], cafe: ['pliegue', [1 + 5 * a]] }[c.c]];
  }
  const fxOf = (f) => { const bz = !f.col && barrioDe(f); let l = colList(f.col || (bz ? { c: bz.c, a: bz.a } : null)); try { if (f.fx) l = l.concat(parseFx(f.fx)); } catch (e) {} return l.slice(0, 6); };
  function killFx(t) { if (t.st) for (const s of t.st) s.kill(); t.st = []; }
  let BAR = [], BSEL = null, BDRAG = null; try { BAR = (JSON.parse(localStorage.getItem('lienzo-barrios') || '[]') || []).filter(barOk).slice(0, MAXB); } catch (e) {}
  function barOk(b) { if (b && b.n !== undefined && typeof b.n !== 'string') return false; if (b && typeof b.n === 'string') b.n = b.n.slice(0, 20); return b && typeof b.id === 'string' && isFinite(b.x) && isFinite(b.y) && b.r > 20 && b.r < 3000 && COLS[b.c] && b.a > 0 && b.a <= 1; }
  const barGuarda = () => { try { histMarca(); } catch (e) {} BARV++; try { localStorage.setItem('lienzo-barrios', JSON.stringify(BAR)); } catch (e) {} };
  const BARN = { rojo: 'SATURADO', azul: 'ECO', verde: 'RESPIRA', blanco: 'CATEDRAL', morado: 'DIGITAL ROTO', amarillo: 'CORTADO', naranja: 'FASE', celeste: 'CORO', rosa: 'METÁLICO', gris: 'RADIO VIEJA', lima: 'DE LADO A LADO', cafe: 'DOBLADO' };
  function barrioDe(f) { if (!BAR.length || !A) return null; const [x, y] = px(f); let best = null, bd = 1e9; for (const b of BAR) { const d = Math.hypot(x - b.x, y - b.y); if (d < b.r && d < bd) { bd = d; best = b; } } return best; }
  function barrioAplica(forzar) { for (const f of F) { const b = !f.col && barrioDe(f), k = b ? b.id + b.c + b.a : ''; if (forzar || f._bk !== k) { f._bk = k; if (f.au) { try { applyFx(f.au, fxOf(f)); } catch (e) {} } } } }
  function barrioNuevo() { if (BAR.length >= MAXB) return toast('BARRIOS', 'máximo ' + MAXB + ' en un mapa', 1); const cs = Object.keys(BARN), c = cs.find((q) => !BAR.some((b) => b.c === q)) || 'azul', b = { id: 'b' + Date.now().toString(36), x: CAM.x == null ? W / 2 : CAM.x, y: CAM.y == null ? H / 2 : CAM.y, r: Math.round(Math.min(W, H) * .22), c, a: .7 };
    Object.assign(b, { n: 'CANCIÓN ' + (BAR.length + 1), su: BR.pend || BR.su, key: BR.keyPend !== null ? BR.keyPend : BR.key, maj: BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 }); BAR.push(b); barGuarda(); BSEL = b.id; BCAM = b; barrioAplica(); save(); paintBar(); hojaCierra($('barp')); $('barp').classList.add('on'); toast('BARRIO ' + BARN[c], 'arrastra su nombre para moverlo · lo que entra toma su efecto', 1); }
  function paintBar(sinNombre) { const p = $('barp'); if (!p) return; { const ins = $('insp'); if (document.querySelector('.app').classList.contains('est') && ins && p.parentNode !== ins && p.classList.contains('on')) ins.prepend(p); } const b = BAR.find((q) => q.id === BSEL); if (!b) { p.classList.remove('on'); return; } p.querySelector('.bt').textContent = '◌ ' + bNombre(b) + ' · ' + F.filter((f) => barrioDe(f) === b).length + ' figuras · ' + (SUELOS[b.su] ? SUELOS[b.su].n : SU().n) + ' · efecto ' + BARN[b.c];
    { const nm = $('barnm'), vo = $('barvol'), ec = $('bareco'); if (nm && !sinNombre && document.activeElement !== nm) nm.value = b.n || ''; if (vo) { vo.value = Math.round(bVol(b) * 100); $('barvt').textContent = Math.round(bVol(b) * 100) + '%'; } if (ec) { ec.value = Math.round(bEco(b) * 100); $('baret').textContent = Math.round(bEco(b) * 100) + '%'; } }
    for (const x of p.querySelectorAll('[data-c]')) x.classList.toggle('on', x.dataset.c === b.c); for (const x of p.querySelectorAll('[data-a]')) x.classList.toggle('on', +x.dataset.a === b.a); }
  function applyFx(t, list) {
    killFx(t); try { t.fxIn.disconnect(); } catch (e) {}
    let prev = t.fxIn; for (const [n, a] of list) { const s = stage(n, a); prev.connect(s.i); prev = s.o; t.st.push(s); }
    prev.connect(t.fxOut);
  }
  const codei = $('codei');
  function runCode() {
    let list; try { list = parseFx(codei.value); } catch (e) { return toast('CÓDIGO', e.message, 1); }
    const txt = fxText(list), fs = F.filter((f) => sel.has(f.id));
    if (fs.length) { for (const f of fs) { f.fx = txt; if (f.au) applyFx(f.au, fxOf(f)); } }
    else { gfx = txt; try { localStorage.setItem('lienzo-fx', gfx); } catch (e) {} if (ctx) applyFx(MFX, list); }
    save(); codei.value = txt; codei.blur(); toast('CÓDIGO', (list.length ? 'puesto en ' : 'limpio en ') + (fs.length ? (fs.length === 1 ? LBL[fs[0].ty] : fs.length + ' figuras') : 'todo'));
  }
  function paintCode() {
    const fs = F.filter((f) => sel.has(f.id)); $('codet').textContent = fs.length === 0 ? 'TODO' : fs.length === 1 ? LBL[fs[0].ty] : fs.length + ' FIG.';
    if (document.activeElement !== codei) codei.value = fs.length === 0 ? gfx : fs.every((f) => (f.fx || '') === (fs[0].fx || '')) ? fs[0].fx || '' : '';
  }
  codei.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); runCode(); } });
  $('codeb').addEventListener('click', runCode);
  for (const w of [...Object.keys(FXW), 'limpiar']) {
    const b = document.createElement('button'); b.textContent = w; b.addEventListener('pointerdown', (e) => e.preventDefault());
    b.addEventListener('click', () => { if (w === 'limpiar') { codei.value = 'limpiar'; return runCode(); } const add = w + '(' + FXW[w].join(',') + ')'; codei.value = codei.value && codei.value !== 'limpiar' ? codei.value + '.' + add : add; codei.focus(); });
    $('words').append(b);
  }
  codei.addEventListener('focus', () => $('words').classList.add('on')); codei.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== codei) $('words').classList.remove('on'); }, 150));

  /* ---------- movimiento: escenas que viajan, lanzar con impulso, energía ---------- */
  let EN = 0, fisAcc = 0; try { EN = Math.max(-1, Math.min(1, +localStorage.getItem('lienzo-energia') || 0)); } catch (e) {}
  const ease = (u) => (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  function fisica(dt) {
    const tn = performance.now() / 1000, held = new Set(); let moved = false;
    for (const d of drags.values()) { if (d.fs) for (const q of d.fs) held.add(q.f); if (d.h) held.add(d.h); }
    soplarPaso(dt);
    if (MOT === 'billar' && BL.b.length) billar(dt);
    if (MOT === 'bandeja') { bandeja(dt, held); fisAcc += dt; if (fisAcc > .1) { fisAcc = 0; computeK(); liveParams(); } return; }
    for (const f of F) {
      if (f.tw) { const u = Math.min(1, (tn - f.tw.t0) / f.tw.dur), e = ease(u); f.x = f.tw.x0 + (f.tw.x1 - f.tw.x0) * e; f.y = f.tw.y0 + (f.tw.y1 - f.tw.y0) * e; f.vol = f.tw.v0 + (f.tw.v1 - f.tw.v0) * e; moved = true; if (u >= 1) { const th = f.tw.then; f.tw = th ? { x0: f.x, y0: f.y, v0: f.vol, x1: th.x1, y1: th.y1, v1: f.vol, t0: tn, dur: th.dur } : null; if (!th) save(); } continue; }
      if (f.mv && !held.has(f) && !f.in) {
        const [x, y] = px(f); let nx = x + f.mv.vx * dt, ny = y + f.mv.vy * dt; const k = Math.exp(-dt * 1.1); f.mv.vx *= k; f.mv.vy *= k;
        const x0 = A.x + .04 * A.w, x1 = A.x + .96 * A.w, y0 = A.y + .04 * A.h, y1 = A.y + .96 * A.h;
        if (nx < x0 || nx > x1) { f.mv.vx *= -.8; nx = Math.max(x0, Math.min(x1, nx)); bangs.push([nx, ny, performance.now()]); }
        if (ny < y0 || ny > y1) { f.mv.vy *= -.8; ny = Math.max(y0, Math.min(y1, ny)); bangs.push([nx, ny, performance.now()]); }
        if (bangs.length > 12) bangs.shift();
        f.x = c01((nx - A.x) / A.w); f.y = c01((ny - A.y) / A.h); moved = true;
        if (Math.hypot(f.mv.vx, f.mv.vy) < 14) { f.mv = null; save(); }
      }
    }
    if (EN && playing) {
      const act = F.filter((f) => !f.in && !f.mu && !f.tw && !f.mv && !held.has(f) && !f.ob); if (act.length > 1) {
        let cx = 0, cy = 0; for (const f of F) { if (f.in || f.mu) continue; const [x, y] = px(f); cx += x; cy += y; } const nA = F.filter((f) => !f.in && !f.mu).length; cx /= nA; cy /= nA;
        for (const f of act) {
          const [x, y] = px(f), dx = cx - x, dy = cy - y, dd = Math.hypot(dx, dy) || 1; let sp = 0;
          if (EN > 0 && dd > 46) sp = EN * Math.min(60, dd * .5); else if (EN < 0) sp = EN * 38;
          let nx = x + dx / dd * sp * dt, ny = y + dy / dd * sp * dt;
          if (EN > .25) { const j = (EN - .25) * 2.2; nx += (Math.random() - .5) * j; ny += (Math.random() - .5) * j; }
          f.x = Math.max(.06, Math.min(.94, (nx - A.x) / A.w)); f.y = Math.max(.06, Math.min(.94, (ny - A.y) / A.h)); moved = true;
        }
      }
    }
    if (LIVE.iman) { const k = 1 - Math.exp(-dt * 1.6); for (const f of F) { if (f.in || held.has(f) || f.tw) continue; f.x += (.5 - f.x) * k; f.y += (.5 - f.y) * k; moved = true; } } // imán: todas se juntan al centro
    fisAcc += dt; if (moved && fisAcc > .1) { fisAcc = 0; computeK(); liveParams(); }
  }
  function launch(f, vx, vy) {
    const sp = Math.hypot(vx, vy); if (sp < 380) return; const s = Math.min(1, 1400 / sp); vx *= s; vy *= s;
    if (orbN) { const sun = sunOf(f); if (sun) { const [sx, sy] = px(sun), [x, y] = px(f), cr = (x - sx) * vy - (y - sy) * vx, th = Math.atan2(y - sy, x - sx); f.ob = { s: sun.id, r: Math.max(24, Math.hypot(x - sx, y - sy)), th, t0: th, dir: cr >= 0 ? 1 : -1 }; return; } }
    f.mv = { vx, vy };
  }
  /* ---------- huella: cada golpe deja una marca que crece y se borra sola ---------- */
  let HU = [], hLast = 0, hTrail = 0;
  function huella(now) {
    const tn = performance.now() / 1000;
    if (playing) { let mx = hLast;
      for (const q of hits) { if (q[0] <= hLast || q[0] > now) continue; mx = Math.max(mx, q[0]); const f = F.find((o) => o.id === q[1]); if (!f || f.in || f.mu) continue; const [x, y] = px(f); HU.push([x, y, rad(f) + 6, tn, 0]); }
      hLast = mx; }
    if (tn - hTrail > .12) { hTrail = tn; for (const f of F) { if (f.in || !(f.mv || f.tw || f.ob)) continue; const [x, y] = px(f); HU.push([x, y, 1, tn, 1]); } }
    if (HU.length > 260) HU = HU.slice(-260);
    HU = HU.filter((h) => tn - h[3] < 7); g2.strokeStyle = INK; g2.fillStyle = INK; g2.lineWidth = 1;
    for (const h of HU) { const a = (tn - h[3]) / 7; g2.globalAlpha = (h[4] ? .14 : .1) * (1 - a); g2.beginPath(); if (h[4]) g2.fillRect(h[0] - .75, h[1] - .75, 1.5, 1.5); else { g2.arc(h[0], h[1], h[2] + 34 * Math.sqrt(a), 0, 2 * Math.PI); g2.stroke(); } }
    g2.globalAlpha = 1;
  }
  /* ---------- grabar lo que suena ---------- */
  const recMime = () => { if (!window.MediaRecorder) return null; for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']) if (MediaRecorder.isTypeSupported(t)) return t; return ''; };
  function recPaint() {
    { const v = $('vjrec'); if (v) { v.dataset.st = REC ? 'on' : recBlob ? 'listo' : ''; v.textContent = REC ? '■' : recBlob ? '↓' : '●'; } }
    const b = $('rec'); if (!b) return; const s = REC ? Math.floor((performance.now() - recT0) / 1000) : 0;
    b.dataset.st = REC ? 'on' : recBlob ? 'listo' : ''; b.textContent = REC ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : recBlob ? '↓ ' + recBlob.dur : '●';
    b.setAttribute('aria-label', REC ? 'Grabando: toca para parar' : recBlob ? 'Toca para guardar la grabación' : 'Grabar lo que suena');
  }
  function tomaLista() { const n = TOMA.n; if (n < TOMA.sr * .5) return; const L = new Float32Array(n), R = new Float32Array(n); let o = 0; for (const q of TOMA.ch) { for (let i = 0; i < q.length / 2; i++) { L[o + i] = q[2 * i] / 32767; R[o + i] = q[2 * i + 1] / 32767; } o += q.length / 2; } TOMA.ch = [];
    const sec = Math.round(n / TOMA.sr), d = new Date(), p2 = (x) => String(x).padStart(2, '0'), dur = Math.floor(sec / 60) + 'm' + p2(sec % 60) + 's';
    abStop(); LP.ult = { blob: null, name: 'lienzo-toma-' + Math.round(BR.bpm) + 'bpm-' + dur + '-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.wav', L, R, sr: TOMA.sr, toma: true, larga: sec > MMAX, corta: sec >= TMAX }; LP.ma = null; LP.stems = null; paintLoop(); paintMaster(); }
  function recStop() { if (REC && REC.state !== 'inactive') REC.stop(); clearInterval(recTm); }
  async function recShare() {
    const ext = recBlob.type.includes('video') ? (recBlob.type.includes('mp4') ? 'mp4' : 'webm') : recBlob.type.includes('mp4') ? 'm4a' : 'webm', d = new Date(), p2 = (n) => String(n).padStart(2, '0'), name = 'lienzo-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.' + ext, file = new File([recBlob], name, { type: recBlob.type });
    let dl = null; try { if (window.claude && window.claude.use) dl = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))]); } catch (e) {}
    if (dl) { try { await dl.save({ filename: name, data: recBlob }); recBlob = null; recPaint(); paintLoop(); } catch (e) { const c = e && e.code; if (c === 'declined') return; if (c === 'rate_limited') return toast('GRABAR', 'espera un momento y vuelve a tocar', 1); if (c === 'host_unavailable') return toast('GRABAR', 'ábrelo en el navegador para guardar', 1); } if (!recBlob) return; }
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); recBlob = null; recPaint(); paintLoop(); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const u = URL.createObjectURL(recBlob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); recBlob = null; recPaint(); paintLoop();
  }
  const vidMime = () => { if (!window.MediaRecorder) return null; for (const t of ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) if (MediaRecorder.isTypeSupported(t)) return t; return ''; };
  function recTap(kind) {
    if (REC) return recStop();
    if (recBlob && kind === 'video') return recShare();
    const vid = kind === 'video' && cv.captureStream, mt = vid ? vidMime() : recMime(); if (mt === null) return toast('GRABAR', 'este navegador no puede grabar', 1);
    if (!ctx || !playing) return toast('GRABAR', 'dale PLAY primero', 1);
    if (!recDst) { recDst = ctx.createMediaStreamDestination(); recOut.connect(recDst); }
    const ch = []; let r; try { const st = vid ? new MediaStream([...cv.captureStream(30).getVideoTracks(), ...recDst.stream.getAudioTracks()]) : recDst.stream; r = new MediaRecorder(st, mt ? Object.assign({ mimeType: mt, audioBitsPerSecond: 192000 }, vid ? { videoBitsPerSecond: 6000000 } : {}) : {}); } catch (e) { return toast('GRABAR', 'no se pudo empezar', 1); }
    r.ondataavailable = (e) => { if (e.data && e.data.size) ch.push(e.data); };
    if (!vid) { // en paralelo: el audio sin comprimir, para WAV 24 y máster
      const sp = ctx.createScriptProcessor(4096, 2, 1), z = ctx.createGain(); z.gain.value = 0; TOMA.ch = []; TOMA.n = 0; TOMA.sp = sp; TOMA.sr = ctx.sampleRate; const cap = TMAX * ctx.sampleRate;
      sp.onaudioprocess = (e) => { if (TOMA.n >= cap) return; const a = e.inputBuffer.getChannelData(0), b = e.inputBuffer.getChannelData(1), k = Math.min(a.length, cap - TOMA.n), q = new Int16Array(k * 2); for (let i = 0; i < k; i++) { q[2 * i] = Math.max(-32767, Math.min(32767, Math.round(a[i] * 32767))); q[2 * i + 1] = Math.max(-32767, Math.min(32767, Math.round(b[i] * 32767))); } TOMA.ch.push(q); TOMA.n += k; };
      recOut.connect(sp); sp.connect(z); z.connect(ctx.destination); TOMA.off = () => { try { recOut.disconnect(sp); sp.disconnect(); z.disconnect(); } catch (er) {} sp.onaudioprocess = null; TOMA.sp = null; }; }
    r.onstop = () => { const s = Math.round((performance.now() - recT0) / 1000); if (!vid && TOMA.off) { TOMA.off(); TOMA.off = null; tomaLista(); } recBlob = new Blob(ch, { type: r.mimeType || mt || (vid ? 'video/webm' : 'audio/webm') }); recBlob.dur = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); REC = null; window.__recBytes = recBlob.size; recPaint(); paintLoop(); if (!vid && $('recp')) { hojaCierra($('recp')); $('recp').classList.add('on'); } };
    r.start(1000); REC = r; recT0 = performance.now(); recTm = setInterval(() => { recPaint(); if (performance.now() - recT0 > 90 * 60 * 1000) recStop(); }, 500); recPaint(); paintLoop();
  }

  const CSSI = new Set(['kick', 'bajo', 'hat', 'perc', 'acorde', 'acido', 'stab', 'drone', 'bleep', 'voz', 'zap', 'organo', 'reese', 'wobble', 'super', 'tr808', 'sirena', 'hoover']);
  function icon(ty) {
    if (CSSI.has(ty)) { const ic = document.createElement('i'); ic.className = 'ic ' + ty; return ic; }
    const c = document.createElement('canvas'); c.className = 'ic cvi'; c.width = 32; c.height = 32; c.dataset.t = ty; setTimeout(() => { const g = c.getContext('2d'); g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#ecece5'; g.beginPath(); for (let i = 0; i <= 72; i++) { const th = i / 72 * 2 * Math.PI, r = 11.5 * Math.min(1.35, base(ty, th)); if (i) g.lineTo(16 + Math.cos(th) * r, 16 + Math.sin(th) * r); else g.moveTo(16 + Math.cos(th) * r, 16 + Math.sin(th) * r); } g.fill(); }, 0); return c;
  }
  const FAM = [['BÁSICOS', [['tu voz', ['tuvoz']], ['base', ['kick', 'bajo', 'hat', 'perc', 'acorde', 'acido', 'stab', 'drone', 'bleep', 'voz', 'zap']]]], ['BATERÍA', [['kicks', ['ktechno', 'krumble', 'khouse', 'kminimal', 'kclasico', 'kduro']], ['claps', ['palmada', 'clap808', 'clapgrande', 'palmas', 'clapgate', 'clapseco', 'palmasflam', 'claptrap', 'clapsnare', 'chasquido']], ['pista', ['rimshot', 'cencerro', 'shaker', 'pandereta', 'tom', 'crash', 'ride', 'snarebreak']], ['máquinas de ritmo', ['tr909', 'gated80']], ['boca', ['beatbox']]]], ['SINTES', [['clásicos', ['reese', 'wobble', 'super', 'tr808', 'sub', 'sirena', 'hoover', 'organo']], ['máquinas', ['piano', 'pad', 'dx7', 'moog', 'sh101', 'prophet', 'hammond', 'clavinet', 'vocoder', 'speak', 'arpegiador']]]], ['GÉNEROS', [['house y techno', ['cuerdas', 'garage', 'flauta', 'rave', 'campana']], ['bass y breaks', ['jungle', 'footwork', 'psy', 'hardstyle', 'synthwave']], ['latinos y África', ['dembow', 'guaracha', 'baile', 'logdrum']]]], ['ESTILOS', [['guitarras', ['llorona', 'surf', 'powerchord', 'palmmute', 'funkgtr', 'skank']], ['bajos', ['slap', 'bajo80', 'fretless', 'dub']], ['teclas y vientos', ['honky', 'rhodes', 'saxo', 'trompeta', 'metales', 'armonica', 'talkbox', 'gfunk']], ['voces', ['vozji', 'vozgrito', 'vozopera', 'vozulula', 'vozlamento', 'vozscat', 'vozcoro', 'vozyeah']]]], ['PAÍSES', [['1 · Ecuador', ['rondador', 'quena', 'pingullo', 'bombo', 'marimbae', 'cununo', 'guasa', 'bocina', 'churo', 'sanjuanito', 'bomba']], ['2 · Italia', ['mandolina', 'fisarmonica', 'tamburello', 'zampogna', 'launeddas']], ['3 · India', ['tabla', 'sitar', 'tanpura', 'bansuri', 'dhol']], ['4 · Japón', ['koto', 'taiko', 'shakuhachi', 'shamisen']], ['5 · Brasil', ['berimbau', 'cuica', 'surdo', 'agogo']], ['6 · Andes', ['charango', 'zampona', 'cajon']], ['7 · Colombia', ['gaita', 'guacharaca']], ['8 · Caribe', ['guira', 'conga', 'bongo', 'maracas', 'claves', 'timbales', 'steel']], ['9 · México y Centroamérica', ['marimba']], ['10 · Argentina', ['bandoneon']], ['11 · España', ['castanuelas', 'flamenca']], ['12 · África', ['kalimba', 'djembe', 'kora', 'talkingdrum']], ['13 · Medio Oriente', ['oud', 'darbuka', 'ney']], ['14 · China', ['erhu', 'guzheng', 'gong']], ['15 · Indonesia', ['gamelan']], ['16 · Irlanda', ['tinwhistle', 'bodhran']], ['17 · Australia', ['didgeridoo']], ['18 · Europa', ['handpan']]]], ['NATURALEZA', [['materiales', ['vidrio', 'madera', 'metal', 'goma', 'piedra', 'papel', 'bambu']], ['agua y clima', ['agua', 'gota', 'lluvia', 'viento', 'trueno', 'fuego', 'hielo', 'ola', 'granizo', 'cascada']], ['tierra y fuego', ['volcan', 'terremoto', 'geiser', 'cueva', 'hojas']], ['animales', ['grillo', 'rana', 'ballena', 'pajaro', 'abeja', 'lobo', 'gato', 'perro', 'vaca', 'gallo', 'buho', 'delfin', 'elefante', 'mono', 'cuervo', 'murcielago', 'mosquito', 'cigarra']], ['cuerpo', ['latido', 'respiracion', 'pisada', 'silbido', 'aplauso']]]], ['MUNDOS', [['ciudad y cine', ['metro', 'semaforo', 'alarma', 'ascensor', 'lavadora', 'teclado', 'reloj', 'braam', 'theremin', 'timbal', 'campanas']], ['calle', ['claxon', 'tren', 'obra', 'puerta', 'skate', 'monedas', 'spray']], ['espacio', ['pulsar', 'sputnik', 'gravitacional', 'jupiter', 'geiger', 'sonar', 'morse']], ['épocas', ['gramofono', 'cajamusica', 'radio40', 'cinta60', 'disco70', 'modem90']], ['imposibles', ['campanagigante', 'coro', 'cuerdainf', 'alreves', 'tamborgigante']], ['matemática', ['shepard', 'risset', 'fibonacci', 'primos', 'pi', 'fractal']]]], ['LOCOS', [['dibujos animados', ['resorte', 'tobogan', 'pato', 'pelota', 'burbuja', 'latigo', 'cremallera', 'achis', 'risa']], ['ciencia ficción', ['alien', 'ovni', 'cohete', 'monstruo']], ['máquinas locas', ['motosierra', 'telefono', 'glitch']], ['cosas de la casa', ['plastico', 'globo', 'tenedor', 'regla', 'liga', 'copa', 'botella', 'corcho']]]], ['EFECTOS', [['club', ['riser', 'bajada', 'impacto', 'tapestop', 'rewind', 'laser', 'scratch', 'airhorn', 'grito', 'ecomc']]]]];
  /* ---------- aro de colores: toca un color para ponerlo, desliza arriba o abajo para la intensidad, toca el mismo para quitarlo ---------- */
  const aro = document.createElement('div'); aro.id = 'aro'; aro.setAttribute('role', 'group'); aro.setAttribute('aria-label', 'Color de la figura: cada color es un efecto');
  const ARON = { rojo: 'Rojo: satura', azul: 'Azul: eco', verde: 'Verde: filtro que respira', blanco: 'Blanco: sala grande', morado: 'Morado: digital roto', amarillo: 'Amarillo: corta al ritmo', naranja: 'Naranja: fase que gira', celeste: 'Celeste: coro', rosa: 'Rosa: metálico', gris: 'Gris: radio vieja', lima: 'Lima: va de lado a lado', cafe: 'Café: doblado' };
  for (const c of COLK) { const b = document.createElement('button'); b.className = 'ac'; b.dataset.c = c; b.style.setProperty('--c', COLS[c]); b.setAttribute('aria-label', ARON[c]); b.title = ARON[c]; const fl = document.createElement('i'); b.append(fl); aro.append(b); }
  $('act').append(aro);
  let aroF = null, aroDrag = null, aroT = 0, aroOn = false;
  const aroSel = () => { if (dsel || sel.size !== 1) return null; const f = F.find((q) => sel.has(q.id)); return f && !f.in ? f : null; };
  function colSet(f, c, a) { f.col = c ? { c, a: Math.max(.05, Math.min(1, a)) } : null; if (f.au) { try { applyFx(f.au, fxOf(f)); } catch (e) {} } }
  function aroPaint() { const f = aroF; for (const b of aro.children) { const on = f && f.col && f.col.c === b.dataset.c; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.firstChild.style.height = (on ? Math.round(f.col.a * 100) : 0) + '%'; } }
  function aroPlace() {
    const f = aroSel(); if (f !== aroF) { aroF = f; aroPaint(); }
    if (!f && !sel.size) aroOn = false; const ver = !!f && aroOn; if (aro.classList.contains('on') !== ver) { aro.classList.toggle('on', ver); $('pal').style.display = ver ? 'none' : ''; }
    const cb = $('colb'); if (cb) { cb.style.display = f ? '' : 'none'; cb.setAttribute('aria-pressed', ver); const c = f && f.col && COLS[f.col.c]; cb.style.setProperty('--c', c || 'transparent'); }
  }
  aro.addEventListener('pointerdown', (e) => { histPush(); const b = e.target.closest('.ac'); if (!b || !aroF) return; e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); const f = aroF, had = f.col && f.col.c === b.dataset.c; aroDrag = { b, c: b.dataset.c, y0: e.clientY, a0: had ? f.col.a : .6, had, moved: false }; if (!had) { colSet(f, aroDrag.c, aroDrag.a0); aroPaint(); } });
  aro.addEventListener('pointermove', (e) => { if (!aroDrag || !aroF) return; const dy = aroDrag.y0 - e.clientY; if (Math.abs(dy) > 6) aroDrag.moved = true; if (!aroDrag.moved) return; const a = Math.max(.05, Math.min(1, aroDrag.a0 + dy / 140)); aroF.col = { c: aroDrag.c, a }; aroPaint(); const t = performance.now(); if (t - aroT > 90) { aroT = t; colSet(aroF, aroDrag.c, a); } });
  const aroUp = () => { if (!aroDrag || !aroF) { aroDrag = null; return; } if (!aroDrag.moved && aroDrag.had) colSet(aroF, null); else colSet(aroF, aroF.col ? aroF.col.c : aroDrag.c, aroF.col ? aroF.col.a : aroDrag.a0); aroDrag = null; aroPaint(); save(); };
  aro.addEventListener('pointerup', aroUp); aro.addEventListener('pointercancel', aroUp);
  /* ---------- modo en vivo: CORTE (mantener = solo kicks), SUBIDA (mantener sube el filtro; al soltar, drop en el compás), BAJÓN (toque; entra al compás) ---------- */
  function corte(on) { if (LIVE.cut === on) return; LIVE.cut = on; if (ctx) liveParams(); paintVivo(); }
  function subida(on) {
    if (!ctx || !playing || LIVE.up === on) return; LIVE.up = on; const t = ctx.currentTime;
    if (on) { LHP.frequency.cancelScheduledValues(t); LHP.frequency.setValueAtTime(Math.max(20, LHP.frequency.value), t); LHP.frequency.exponentialRampToValueAtTime(1200, t + STEP * 16 * 2); LHP.Q.cancelScheduledValues(t); LHP.Q.setValueAtTime(LHP.Q.value, t); LHP.Q.linearRampToValueAtTime(5, t + STEP * 16 * 2); }
    else LIVE.drop = true;
    paintVivo();
  }
  function bajon() { const nx = !(LIVE.bajonPend !== null ? LIVE.bajonPend : LIVE.bajon); if (playing) LIVE.bajonPend = nx; else { LIVE.bajon = nx; if (ctx) liveParams(); } paintVivo(); }
  const pads = document.createElement('div'); pads.id = 'pads'; pads.setAttribute('aria-label', 'Controles en vivo');
  for (const [id, tx, lb] of [['pcut', 'CORTE', 'Corte (tecla Q): mientras mantienes, suenan solo los kicks'], ['pup', 'SUBIDA', 'Subida (tecla W): mantén para subir; al soltar viene el drop en el compás'], ['pbaj', 'BAJÓN', 'Bajón (tecla E): quita kicks, bajos y percusión; toca otra vez para volver']]) { const b = document.createElement('button'); b.id = id; b.textContent = tx; b.setAttribute('aria-label', lb); pads.append(b); }
  const hold = (el, fn) => { el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); fn(true); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, () => fn(false)); };
  hold(pads.children[0], corte); hold(pads.children[1], subida); pads.children[2].addEventListener('click', bajon);
  function iman(on) { if (on === !!LIVE.iman) return; if (on) { LIVE.iman = new Map(F.map((f) => [f.id, [f.x, f.y]])); for (const f of F) { f.mv = null; f.ob = null; } } else { const t0 = performance.now() / 1000; for (const f of F) { const o = LIVE.iman.get(f.id); if (o) f.tw = { x0: f.x, y0: f.y, v0: f.vol, x1: o[0], y1: o[1], v1: f.vol, t0, dur: playing ? STEP * 8 : .4 }; } LIVE.iman = null; } paintVivo(); }
  function redoble(on) { if (on === !!LIVE.red) return; if (on) { let fs = F.filter((f) => f.au && !f.in && !f.mu && samp(f) && FPER.has(f.ty)); if (!fs.length) fs = F.filter((f) => f.au && !f.in && !f.mu && samp(f) && KICKS.has(f.ty)); LIVE.red = { gs: null, ids: new Set(fs.slice(0, 2).map((f) => f.id)) }; if (!fs.length) toast('REDOBLE', 'agrega percusión o un kick', 1); } else LIVE.red = null; paintVivo(); }
  function explosion() { // todas salen disparadas desde el centro y vuelven solas
    if (!F.length) return; const t0 = performance.now() / 1000, back = playing ? STEP * 16 : 1.2; let cx = 0, cy = 0, n = 0; for (const f of F) if (!f.in) { cx += f.x; cy += f.y; n++; } cx /= n || 1; cy /= n || 1;
    for (const f of F) { if (f.in) continue; const o = f.tw ? [f.tw.x1, f.tw.y1] : [f.x, f.y]; let dx = f.x - cx, dy = f.y - cy; const d = Math.hypot(dx, dy) || .01; if (d < .02) { const an = Math.random() * 6.283; dx = Math.cos(an); dy = Math.sin(an); } else { dx /= d; dy /= d; } f.mv = null; f.ob = null;
      const x1 = Math.max(.03, Math.min(.97, f.x + dx * (.28 + .1 * Math.random()))), y1 = Math.max(.03, Math.min(.97, f.y + dy * (.28 + .1 * Math.random())));
      f.tw = { x0: f.x, y0: f.y, v0: f.vol, x1, y1, v1: f.vol, t0, dur: .22, then: { x1: o[0], y1: o[1], dur: back } }; }
    if (ctx && playing) { if (!IMP) { const r = render('impacto', 1); IMP = ctx.createBuffer(2, r.L.length, SR); IMP.getChannelData(0).set(r.L); IMP.getChannelData(1).set(r.R); } const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = IMP; g.gain.value = .5; s.connect(g); g.connect(master); s.start(); s.onended = () => { try { g.disconnect(); } catch (e) {} }; FXV.push({ k: 'k', t0: ctx.currentTime, x: 0, y: 0, col: HOT }); }
    const b = $('pexp'); if (b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 220); }
  }
  function congelar(on) { if (on === !!LIVE.frz) return; LIVE.frz = on ? { gs: null } : null; paintVivo(); }
  function famTap(k, mode) { if (mode === 'solo') LIVE.solo = k; else if (mode === 'fin') { if (LIVE.solo === k) LIVE.solo = null; } else LIVE.fm[k] = LIVE.fm[k] ? 0 : 1; if (ctx) liveParams(); paintVivo(); }
  const pads2 = document.createElement('div'); pads2.className = 'pads2';
  for (const [id, tx, lb] of [['piman', 'IMÁN', 'Imán (tecla R): mientras mantienes, todas las figuras se juntan; al soltar vuelven'], ['pexp', 'EXPLOSIÓN', 'Explosión (tecla Y): toque = todas salen disparadas con un golpe y vuelven solas'], ['pfrz', 'CONGELAR', 'Congelar (tecla T): repite el último compás y lo va cortando; al soltar sigue normal'], ['pred', 'REDOBLE', 'Redoble (tecla U): mientras mantienes, la percusión se acelera en redoble']]) { const b = document.createElement('button'); b.id = id; b.textContent = tx; b.setAttribute('aria-label', lb); pads2.append(b); }
  hold(pads2.children[0], iman); pads2.children[1].addEventListener('pointerdown', (e) => { e.preventDefault(); explosion(); }); hold(pads2.children[2], congelar); hold(pads2.children[3], redoble); pads.append(pads2);
  const pads3 = document.createElement('div'); pads3.className = 'pads3';
  for (const [k, tx] of [['k', 'KICKS'], ['p', 'PERC'], ['b', 'BAJOS'], ['m', 'MELOD']]) { const b = document.createElement('button'); b.dataset.k = k; b.textContent = tx; b.setAttribute('aria-label', tx + ': toque = callar o volver; mantener = solo esta familia'); let tm = 0, solo = false;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); solo = false; tm = setTimeout(() => { solo = true; famTap(k, 'solo'); }, 350); });
    const up = () => { clearTimeout(tm); if (solo) famTap(k, 'fin'); else if (tm) famTap(k, 'tap'); tm = 0; solo = false; };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { clearTimeout(tm); if (solo) famTap(k, 'fin'); tm = 0; solo = false; }); pads3.append(b); }
  pads.append(pads3);
  $('stage').append(pads);
  function paintVivo() { const on = document.querySelector('.app').classList.contains('vivo'); $('viv').setAttribute('aria-pressed', on); $('pcut').classList.toggle('on', LIVE.cut); $('pup').classList.toggle('on', LIVE.up); $('pup').classList.toggle('pend', LIVE.drop); const bj = LIVE.bajonPend !== null ? LIVE.bajonPend : LIVE.bajon; $('pbaj').classList.toggle('on', LIVE.bajon); $('pbaj').classList.toggle('pend', LIVE.bajonPend !== null); $('pbaj').textContent = bj ? 'VOLVER' : 'BAJÓN'; $('piman').classList.toggle('on', !!LIVE.iman); $('pfrz').classList.toggle('on', !!LIVE.frz); $('pred').classList.toggle('on', !!LIVE.red); for (const b of document.querySelectorAll('.pads3 button')) { b.classList.toggle('off', !!LIVE.fm[b.dataset.k]); b.classList.toggle('on', LIVE.solo === b.dataset.k); } }
  { const vj = document.createElement('div'); vj.id = 'vjbar'; vj.innerHTML = '<button id="vjrec" aria-label="Grabar video del lienzo con el sonido">●</button><button id="vjx" aria-label="Salir de la pantalla VJ">×</button>'; $('stage').append(vj);
    const setVJ = (on) => { VJON = !!on; if (on && document.querySelector('.app').classList.contains('est')) { document.querySelector('.app').classList.add('vj'); modoEstudio(); } document.querySelector('.app').classList.toggle('vj', on); if (!on) setTimeout(modoEstudio, 70); try { if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {} setTimeout(() => { resize(); computeK(); }, 60); };
    const b = document.createElement('button'); b.id = 'vjb'; b.textContent = 'VJ'; b.setAttribute('aria-label', 'Pantalla VJ: solo el lienzo, para proyectar o grabar video'); b.addEventListener('click', () => setVJ(true)); $('play').before(b);
    $('vjx').addEventListener('click', () => setVJ(false)); $('vjrec').addEventListener('click', () => recTap('video'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.app').classList.contains('vj')) setVJ(false); });
    window.__setVJ = setVJ; }
  { const b = document.createElement('button'); b.id = 'viv'; b.textContent = 'VIVO'; b.setAttribute('aria-label', 'Modo en vivo: controles grandes para tocar'); b.addEventListener('click', () => { const app = document.querySelector('.app'); if (app.classList.contains('cel')) { app.classList.toggle('escn'); b.setAttribute('aria-pressed', app.classList.contains('escn')); return; } app.classList.toggle('vivo'); paintVivo(); paintUI(); }); $('play').before(b); }
  /* AVANZADO: lo experimental (motores, AUTO, VIVO) queda guardado hasta que lo pidas */
  { const ap = document.querySelector('.app'); let on = false; try { on = localStorage.getItem('lienzo-avanzado') === '1'; } catch (e) {} ap.classList.toggle('avz', on); const b = document.createElement('button'); b.id = 'avzb'; b.style.display = 'none'; b.addEventListener('click', () => { const v = !ap.classList.contains('avz'); ap.classList.toggle('avz', v); try { localStorage.setItem('lienzo-avanzado', v ? '1' : '0'); } catch (e) {} const mi = document.querySelector('#menup [data-to=avzb] b'); if (mi) mi.textContent = v ? 'AVANZADO ✓' : 'AVANZADO'; toast('AVANZADO', v ? 'MOTOR, AUTO y VIVO a la vista' : 'escondidos: lo esencial queda', 1); }); document.body.append(b); setTimeout(() => { const mi = document.querySelector('#menup [data-to=avzb] b'); if (mi && on) mi.textContent = 'AVANZADO ✓'; }, 0); }
  { const f = document.createElement('div'); f.id = 'fps'; f.setAttribute('aria-live', 'off'); document.body.append(f); }
  /* celular: barra de pestañas al alcance del pulgar */
  { const t = document.createElement('nav'); t.id = 'ctab'; t.setAttribute('aria-label', 'Estudio'); t.innerHTML = '<button data-c="son"><b>＋</b><span>SONIDOS</span></button><button data-c="pas"><b>▦</b><span>PASOS</span></button><button data-c="esc"><b>▤</b><span>ESCENAS</span></button><button data-c="rec" class="rec"><b>●</b><span>GRABAR</span></button>'; $('tray').before(t);
    t.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; const c = x.dataset.c, app = document.querySelector('.app');
      if (c === 'son') { const m = $('mas'); if (m) m.click(); } else if (c === 'pas') { const on = F.filter((f) => sel.has(f.id) && !f.in); if (on.length === 1 && samp(on[0])) $('pas').click(); else toast('PASOS', 'primero toca una figura', 1); }
      else if (c === 'esc') { app.classList.toggle('escn'); x.setAttribute('aria-pressed', app.classList.contains('escn')); } else if (c === 'rec') grabarA({ n: '', add: true }); }); }
  /* ---------- interfaz ---------- */
  for (let i = 0; i < 16; i++) $('steps').append(document.createElement('i'));
  for (const ty of TY) {
    const b = document.createElement('button'); b.className = 'tb'; b.dataset.t = ty; b.setAttribute('aria-label', 'Agregar ' + LBL[ty]);
    const ic = icon(ty); const lb = document.createElement('span'); lb.className = 'lb'; lb.textContent = LBL[ty];
    const id = document.createElement('span'); id.className = 'id'; b.append(ic, lb, id);
    b.addEventListener('click', () => add(ty)); $('tray').append(b);
  }
  $('act').addEventListener('pointerdown', histPush, true); $('pas').addEventListener('click', () => { const fs = F.filter((f) => sel.has(f.id) && !f.in); if (fs.length) edAbrir(fs[0]); }); $('del').addEventListener('click', () => { removeSel(); if (HIST.length) toast('QUITADA', 'toca ↶ para deshacer', 1); }); $('dup').addEventListener('click', dupSel); $('grv').addEventListener('click', () => { const f = F.find((q) => sel.has(q.id) && q.ty === 'tuvoz'); grabarA(f && f.smp ? { id: f.smp } : null); }); paintVoz();
  { const pl = document.createElement('button'); pl.className = 'tb'; pl.id = 'mas'; pl.textContent = '+'; pl.setAttribute('aria-label', 'Agregar una figura'); pl.setAttribute('aria-pressed', 'false'); $('tray').append(pl);
    const gr = document.createElement('div'); gr.id = 'masg'; gr.setAttribute('aria-label', 'Elige qué figura agregar');
    const tabs = document.createElement('div'); tabs.className = 'mt'; const grid = document.createElement('div'); grid.className = 'mg'; let fam = 0;
    const bus = document.createElement('input'); bus.id = 'busca'; bus.type = 'search'; bus.placeholder = 'buscar sonido: gato, 808, lluvia…'; bus.autocomplete = 'off'; bus.spellcheck = false; bus.setAttribute('aria-label', 'Buscar sonido');
    const rec = document.createElement('div'); rec.className = 'mr'; rec.setAttribute('aria-label', 'Recientes');
    let RECI = []; try { RECI = JSON.parse(localStorage.getItem('lienzo-recientes') || '[]').filter((t) => TY.includes(t)).slice(0, 10); } catch (e) {}
    const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const elegir = (ty) => { if (!document.querySelector('.app').classList.contains('est')) { gr.classList.remove('on'); pl.setAttribute('aria-pressed', 'false'); } RECI = [ty, ...RECI.filter((t) => t !== ty)].slice(0, 10); try { localStorage.setItem('lienzo-recientes', JSON.stringify(RECI)); } catch (e) {} paintRec(); add(ty); };
    const mbBtn = (ty) => { const b = document.createElement('button'); b.className = 'mb'; b.dataset.t = ty; b.draggable = true; const lb = document.createElement('span'); lb.textContent = LBL[ty]; b.append(icon(ty), lb); b.addEventListener('click', () => elegir(ty)); return b; };
    function paintRec() { rec.textContent = ''; rec.style.display = RECI.length ? '' : 'none'; const l = document.createElement('span'); l.textContent = 'RECIENTES'; rec.append(l); for (const ty of RECI) { const b = document.createElement('button'); b.dataset.t = ty; b.textContent = LBL[ty]; b.addEventListener('click', () => elegir(ty)); rec.append(b); } }
    function buscar() { const q = norm(bus.value.trim()); if (typeof bibTab === 'function') bibTab(BIBT); if (!q) { tabs.style.display = ''; return showFam(fam); } tabs.style.display = 'none'; grid.textContent = ''; let n = 0;
      const ns = paintRes(bres, q, norm);
      for (const [fn, grs] of FAM) for (const [gn, tys] of grs) for (const ty of tys) if (norm(LBL[ty]).includes(q) || norm(ty).includes(q) || norm(gn).includes(q) || norm(fn).includes(q)) { if (!n) { const gl = document.createElement('div'); gl.className = 'mgl'; gl.textContent = 'DEL LIENZO'; grid.append(gl); } grid.append(mbBtn(ty)); n++; }
      if (!n && !ns) { const e = document.createElement('div'); e.className = 'mgl'; e.textContent = 'nada con "' + bus.value.trim() + '"'; grid.append(e); } }
    window.__bibRe = () => { if (bus.value.trim()) paintRes(bres, norm(bus.value.trim()), norm); };
    bus.addEventListener('input', buscar); bus.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { const b = grid.querySelector('.mb'); if (b) b.click(); } });
    const snd = document.createElement('div'); snd.id = 'snd'; snd.innerHTML = '<div class="sndh"><span>GRABA UN SONIDO</span><input id="sndn" type="text" maxlength="20" placeholder="nombre (opcional)" autocomplete="off" spellcheck="false"><button id="sndg">● GRABAR 2 s</button></div><div id="sndl"></div>';
    const b2 = document.createElement('div'); b2.id = 'banco2'; const bres = document.createElement('div'); bres.id = 'bres'; const lz = document.createElement('div'); lz.id = 'biblz';
    const bt3 = document.createElement('div'); bt3.className = 'bt3'; bt3.setAttribute('role', 'tablist'); bt3.setAttribute('aria-label', 'De dónde vienen los sonidos');
    for (const [k, t, d] of [['lienzo', 'LIENZO', 'los sonidos que trae el Lienzo'], ['mios', 'MÍOS', 'los que grabas tú'], ['canciones', 'CANCIONES', 'los que vienen del Traductor']]) { const b = document.createElement('button'); b.dataset.bib = k; b.setAttribute('role', 'tab'); b.title = d; b.innerHTML = '<span></span><i></i>'; b.firstChild.textContent = t; b.addEventListener('click', () => bibTab(k)); bt3.append(b); }
    lz.append(rec, tabs, grid); gr.append(bus, bt3, bres, snd, b2, lz); paintRec();
    let BIBT = 'lienzo'; try { const v = localStorage.getItem('lienzo-bib'); if (['lienzo', 'mios', 'canciones'].includes(v)) BIBT = v; } catch (e) {}
    function bibTab(k) { BIBT = k; try { localStorage.setItem('lienzo-bib', k); } catch (e) {} const q = bus.value.trim(); [...bt3.children].forEach((b) => { b.setAttribute('aria-pressed', b.dataset.bib === k ? 'true' : 'false'); b.setAttribute('aria-selected', b.dataset.bib === k ? 'true' : 'false'); });
      bt3.hidden = !!q; bres.hidden = !q; snd.hidden = !!q || k !== 'mios'; b2.hidden = !!q || k !== 'canciones'; lz.hidden = !q && k !== 'lienzo'; }
    window.__bibTab = (k) => { if (bus.value) { bus.value = ''; buscar(); } bibTab(k); };
    window.__bibAbre = (k) => { window.__bibTab(k); if (!gr.classList.contains('on') && !document.querySelector('.app').classList.contains('est')) pl.click(); };
    window.__bibCuenta = (m, c) => { const b = bt3.children; b[1].lastChild.textContent = m || ''; b[2].lastChild.textContent = c || ''; };
    { const sg = snd.querySelector('#sndg'), sn = snd.querySelector('#sndn'); sg.addEventListener('click', () => { const n = sn.value.trim(); sn.value = ''; gr.classList.remove('on'); pl.setAttribute('aria-pressed', 'false'); grabarA({ n, add: true }); }); sn.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') sg.click(); }); }
    window.__addSmp = (id) => { if (!document.querySelector('.app').classList.contains('est')) { gr.classList.remove('on'); pl.setAttribute('aria-pressed', 'false'); } window.__addSmpOn = 1; try { add('tuvoz'); } finally { window.__addSmpOn = 0; } const f = F[F.length - 1]; if (f && f.ty === 'tuvoz') { f.smp = id; const se = smpE(id); if (se && se.k === 'compas') { f.ed = { rows: { 0: { 0: 1 } }, all: true }; f.fr = nbDe(se); f.v = Math.max(0, BANK.tuvoz.findIndex((q) => q[1].modo === 'nota')); const td = tonoDif(se); if (td) setTimeout(() => toast(se.n, 'está en otro tono que tu canción: toca AJUSTAR TONO (' + (td > 0 ? '+' : '') + td + ')', 1), 900); } if (f.au) { unbuild(f); build(f); } save(); after(); } };
    let showFam = (k) => { fam = k; [...tabs.children].forEach((t, i) => t.setAttribute('aria-pressed', i === k)); grid.textContent = ''; for (const [gn, tys] of FAM[k][1]) { const gl = document.createElement('div'); gl.className = 'mgl'; gl.textContent = gn; grid.append(gl); for (const ty of tys) { const b = document.createElement('button'); b.className = 'mb'; b.dataset.t = ty; b.draggable = true; const lb = document.createElement('span'); lb.textContent = LBL[ty]; b.append(icon(ty), lb); b.addEventListener('click', () => elegir(ty)); grid.append(b); } } };
    FAM.forEach(([n], k) => { const t = document.createElement('button'); t.textContent = n; t.addEventListener('click', () => showFam(k)); tabs.append(t); }); showFam(0); bibTab(BIBT);
    { const fs = document.createElement('select'); fs.className = 'mtsel'; fs.setAttribute('aria-label', 'Familia de sonidos'); FAM.forEach(([n], k) => { const o = document.createElement('option'); o.value = k; o.textContent = n; fs.append(o); }); fs.addEventListener('change', () => showFam(+fs.value)); tabs.before(fs); const sf = showFam; showFam = (k) => { sf(k); fs.value = k; }; } // un solo selector: menos botones a la vista
    $('stage').append(gr); pl.addEventListener('click', () => { const on = !gr.classList.contains('on'); hojaCierra(gr); gr.classList.toggle('on', on); pl.setAttribute('aria-pressed', on); if (on) { sel.clear(); paintUI(); bus.value = ''; buscar(); if (matchMedia('(pointer:fine)').matches) bus.focus(); } });
    cv.addEventListener('pointerdown', () => { if (document.querySelector('.app').classList.contains('est')) return; gr.classList.remove('on'); pl.setAttribute('aria-pressed', 'false'); }); }
  $('mut').addEventListener('click', sleepSel);
  { const b = document.createElement('button'); b.id = 'colb'; b.textContent = 'COLOR'; b.setAttribute('aria-label', 'Color de la figura: cada color es un efecto; toca para ver los colores'); b.addEventListener('click', () => { aroOn = !aroOn; aroPlace(); }); $('del').before(b); }
  $('tonb').addEventListener('click', () => { const fs = F.filter((f) => sel.has(f.id) && cmpDe(f) && tonoDif(smpE(f.smp))); if (!fs.length) return; const ok = fs[0].st === tonoDif(smpE(fs[0].smp)); for (const f of fs) f.st = ok ? 0 : tonoDif(smpE(f.smp)); save(); paintUI(); toast('TONO', ok ? 'vuelve a su tono original' : 'ahora suena en el tono de tu canción', 1); });
  $('fra').addEventListener('click', () => { const fs = F.filter((f) => sel.has(f.id) && samp(f)); if (!fs.length) return; const nx = { 1: 2, 2: 4, 4: 8, 8: 1 }[fs[0].fr || 1]; for (const f of fs) f.fr = nx; save(); paintUI(); });
  for (let i = 0; i < 8; i++) { const b = document.createElement('button'); b.textContent = String(i + 1); b.setAttribute('aria-label', 'Escena ' + (i + 1) + ': toque = guardar o cargar, mantener = guardar encima, mantener más = vaciar'); let tm = 0, tm2 = 0, held = false; b.addEventListener('pointerdown', () => { held = false; if (ESC[i]) b.classList.add('hold'); tm = setTimeout(() => { if (!ESC[i]) return; held = true; escSave(i); }, 700); tm2 = setTimeout(() => { if (!ESC[i]) return; held = true; b.classList.remove('hold'); escClear(i); }, 2000); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { clearTimeout(tm); clearTimeout(tm2); b.classList.remove('hold'); }); b.addEventListener('click', () => { if (!held) escTap(i); }); $('esc').append(b); } { const c = document.createElement('button'); c.id = 'cad'; c.textContent = 'CADENA'; c.setAttribute('aria-label', 'Set en cadena: toca para pasar sola de escena en escena cada 8, 16 o 32 compases; otra vez para apagar'); c.addEventListener('click', cadTap); $('esc').append(c); const a = document.createElement('button'); a.id = 'autob'; a.textContent = 'AUTO'; a.setAttribute('aria-label', 'AUTO: el lienzo arma y cambia la música solo, sin fin; toca otra vez para apagar'); a.addEventListener('click', () => autoSet(!AUTO.on)); $('esc').append(a); }
  $('esc').addEventListener('click', (e) => { const m = e.target.closest('em'); if (!m) return; e.stopPropagation(); e.preventDefault(); const b = m.closest('button'), i = [...$('esc').children].indexOf(b), q = ESC[i]; if (!q) return; const L = [4, 8, 16, 32], c = q.len || CAD || 16; q.len = L[(L.indexOf(c) + 1) % L.length]; escGuarda(); paintEsc(); }, true);
  paintEsc(); $('stage').append($('esc'));
  if (DUON) { const b = document.createElement('button'); b.className = 'tb du'; b.id = 'dub'; b.setAttribute('aria-label', 'Duende: aparece o se va'); const ic = document.createElement('i'); ic.className = 'ic du'; const lb = document.createElement('span'); lb.className = 'lb'; lb.textContent = 'DUENDE'; b.append(ic, lb); b.addEventListener('click', addDu); $('tray').append(b); }
  { const b = document.createElement('button'); b.id = 'sub'; b.setAttribute('aria-label', 'Suelo: elige el género de todo el lienzo; cambia al empezar el compás'); b.setAttribute('aria-haspopup', 'true');
    const p = hoja('sup', 'Elegir suelo'), g = document.createElement('div'); g.className = 'hg2'; for (const k of Object.keys(SUELOS)) { const x = document.createElement('button'); x.dataset.k = k; x.innerHTML = '<b></b><span></span>'; x.firstChild.textContent = SUELOS[k].n; x.lastChild.textContent = SUELOS[k].bpm + ' BPM'; x.addEventListener('click', () => { setSuelo(k); p.classList.remove('on'); }); g.append(x); } p.append(g);
    hojaBoton(b, p); $('suelo').append(b); }
  /* HOJAS: paneles que suben desde abajo, encima del lienzo; solo una abierta a la vez */
  function hoja(id, lb) { const p = document.createElement('div'); p.id = id; p.className = 'hoja'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', lb); $('stage').append(p); return p; }
  function hojaCierra(menos) { for (const id of ['sup', 'motp', 'tonp', 'misp', 'menup', 'recp', 'novp', 'barp'].concat(document.querySelector('.app').classList.contains('est') ? [] : ['masg'])) { const q = $(id); if (q && q !== menos && q.classList.contains('on')) { q.classList.remove('on'); if (id === 'masg') $('mas').setAttribute('aria-pressed', 'false'); } } }
  function hojaBoton(b, p) { b.addEventListener('click', (e) => { e.stopPropagation(); const on = !p.classList.contains('on'); hojaCierra(p); p.classList.toggle('on', on); paintSuelo(); paintMotor(); }); document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && !b.contains(e.target)) p.classList.remove('on'); }); }
  function tonoKey(nx) { try { localStorage.setItem('lienzo-tono', nx); } catch (e) {} if (playing) BR.keyPend = nx === BR.key ? null : nx; else BR.key = nx; paintTono(); }
  function tonoModo(nx) { try { localStorage.setItem('lienzo-modo', nx ? 'M' : 'm'); } catch (e) {} if (playing) BR.majPend = nx === BR.maj ? null : nx; else { BR.maj = nx; SCALE = nx ? SCM : SCm; for (const f of F) if (f.ty === 'acido' && f.au) acidParams(f, true); } paintTono(); }
  { const b = document.createElement('button'); b.id = 'ton'; b.setAttribute('aria-label', 'Tono y modo: toca para elegir la nota y si es menor (oscuro) o mayor (alegre); cambia al empezar el compás'); b.setAttribute('aria-haspopup', 'true');
    const p = document.createElement('div'); p.id = 'tonp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Elegir tono y modo');
    const g = document.createElement('div'); g.className = 'tg'; for (const [nm, k] of [...TONOS].sort((a, b2) => NOMBRES.indexOf(a[0]) - NOMBRES.indexOf(b2[0]))) { const x = document.createElement('button'); x.textContent = nm; x.dataset.k = k; x.addEventListener('click', () => tonoKey(k)); g.append(x); }
    const md = document.createElement('div'); md.className = 'tm'; for (const [tx, v] of [['MENOR · oscuro', 'm'], ['MAYOR · alegre', 'M']]) { const x = document.createElement('button'); x.textContent = tx; x.dataset.m = v; x.addEventListener('click', () => tonoModo(v === 'M')); md.append(x); }
    p.append(g, md); $('stage').append(p);
    b.addEventListener('click', (e) => { e.stopPropagation(); const on = !p.classList.contains('on'); hojaCierra(p); p.classList.toggle('on', on); paintTono(); }); document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== b) p.classList.remove('on'); });
    $('suelo').append(b); }
  { const b = document.createElement('button'); b.id = 'mod'; b.style.display = 'none'; $('ton').after(b); } // el modo vive dentro del botón ♪
  { const i = document.createElement('input'); i.id = 'esin'; i.type = 'text'; i.maxLength = 32; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'characters'); i.spellcheck = false; i.placeholder = 'escribe una palabra'; i.value = PAL0; i.setAttribute('aria-label', 'Palabra que se vuelve música'); i.style.display = 'none';
    i.addEventListener('input', () => { PAL0 = i.value.slice(0, 32); try { localStorage.setItem('lienzo-palabra', PAL0); } catch (e) {} }); i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }); $('stage').append(i); }
  function paintMotor() { { const p = $('motp'); if (p) for (const x of p.querySelectorAll('button[data-k]')) { x.classList.toggle('on', x.dataset.k === MOT); x.classList.toggle('pend', x.dataset.k === MOTpend); } } const b = $('mot'); if (!b) return; b.textContent = MOTpend ? '→ ' + MOTN[MOTpend] : MOTN[MOT]; b.classList.toggle('pend', !!MOTpend); b.classList.toggle('on', MOT !== 'red'); { const i = $('esin'); if (i) i.style.display = (MOTpend || MOT) === 'escribe' ? '' : 'none'; } const ob = $('orb'); if (ob) ob.style.display = 'none'; }
  function setMotor(k) { if (!MOTORES.includes(k)) return; if (k === 'bandeja') { bjSensor(); sel.clear(); after(); } if (k !== 'bandeja') for (const f of F) f.bv = null; if (k !== 'billar') BL.b = []; if (k === 'vida' && !VD.g.some((v) => v)) vidaSiembra(.3); if (k === 'soplar') soplarMic(); if (k === 'escribe') setTimeout(() => { const i = $('esin'); if (i) i.focus(); }, 50); try { localStorage.setItem('lienzo-motor', k); } catch (e) {} if (playing && k !== MOT) MOTpend = k; else { MOT = k; MOTpend = null; } paintMotor(); toast('MOTOR · ' + MOTN[k], k === 'soplar' ? 'sopla al micrófono: la música se abre; sin soplar se cierra' : k === 'escribe' ? 'escribe una palabra: vocales = melodía, consonantes = ritmo' : k === 'vida' ? 'cada compás nace una generación nueva · toca o arrastra en la cuadrícula para dar vida' : k === 'billar' ? 'desliza en el vacío para lanzar una bola · toca una bola para quitarla · máximo ' + BLMAX : k === 'trazo' ? 'dibuja en el vacío: la forma es la melodía · arriba agudo, abajo grave; más largo = más notas' : k === 'bandeja' ? 'inclina el celular: las figuras ruedan y suenan al chocar · izquierda grave, derecha agudo' : k === 'radar' ? 'el brazo hace sonar lo que toca · centro = grave, borde = agudo' : 'suena por cercanía, como siempre', 1); }
  { const b = document.createElement('button'); b.id = 'mot'; b.setAttribute('aria-label', 'Motor: la forma en que se toca la música; cambia al empezar el compás'); b.setAttribute('aria-haspopup', 'true');
    { const MOTD = { red: 'suenan por cercanía', radar: 'un brazo gira y las toca', bandeja: 'inclinas y chocan', trazo: 'dibujas la melodía', billar: 'lanzas bolas que rebotan', vida: 'células que nacen y mueren', escribe: 'una palabra se vuelve música', soplar: 'soplas y la música se abre' };
      const p = hoja('motp', 'Elegir motor'), g = document.createElement('div'); g.className = 'hg2'; for (const k of MOTORES) { const x = document.createElement('button'); x.dataset.k = k; x.innerHTML = '<b></b><span></span>'; x.firstChild.textContent = MOTN[k]; x.lastChild.textContent = MOTD[k]; x.addEventListener('click', () => { setMotor(k); p.classList.remove('on'); }); g.append(x); } p.append(g); hojaBoton(b, p); }
    $('mod').after(b); paintMotor(); }
  /* MIS LIENZOS: guardar con nombre (en tu cuenta si se puede, si no en este navegador), compartir con código y archivo */
  const LZURL = 'https://claude.ai/artifact/T6DYnYs8Le3noJDsb85XRp', LZK = 'lienzo-guardados'; let LDB = null, LUID = null, LZL = []; try { LZL = JSON.parse(localStorage.getItem(LZK) || '[]'); if (!Array.isArray(LZL)) LZL = []; } catch (e) {}
  /* NUBE: en Vercel las canciones se guardan con un código personal (sin cuentas ni claves); el mismo código en el celular y la compu = las mismas canciones */
  const NUBEK = 'lienzo-codigo', NUBEA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let NUBE = ''; try { NUBE = localStorage.getItem(NUBEK) || ''; } catch (e) {}
  const nubeFmt = (c) => c.replace(/(.{4})(?=.)/g, '$1-');
  function nubeDB(code) { const H = { 'x-codigo': code, 'content-type': 'application/json' }, u = (id) => '/api/canciones?id=' + encodeURIComponent(id);
    const pide = async (url, o) => { const r = await fetch(url, Object.assign({ headers: H, cache: 'no-store' }, o)); if (!r.ok) throw new Error('nube ' + r.status); return r.json(); };
    return { nube: true, collection: () => ({ get: async () => { const j = await pide('/api/canciones'); return { docs: (j.docs || []).filter((x) => x && x.id).map((x) => ({ id: x.id, data: () => ({ s: x }) })) }; },
      doc: (id) => ({ set: (o) => pide(u(id), { method: 'PUT', body: JSON.stringify(o) }), delete: () => pide(u(id), { method: 'DELETE' }) }) }) }; }
  function nubeUsa(code) { NUBE = code; try { if (code) localStorage.setItem(NUBEK, code); else localStorage.removeItem(NUBEK); } catch (e) {} if (code) { LDB = nubeDB(code); LUID = 'nube'; } else { LDB = null; LUID = null; } LZST = ''; paintNube(); paintMis(); if (code) lzSync(true); }
  function nubeCrear() { let c = ''; const r = new Uint32Array(12); crypto.getRandomValues(r); for (const x of r) c += NUBEA[x % NUBEA.length]; nubeUsa(c); nubeCopiar(); }
  function nubeEntrar() { const c = ($('nbin').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 12) return toast('CÓDIGO', 'son 12 letras o números (los guiones no importan)', 1); $('nbin').value = ''; nubeUsa(c); }
  async function nubeCopiar() { try { await navigator.clipboard.writeText(nubeFmt(NUBE)); toast('CÓDIGO', nubeFmt(NUBE) + ' · copiado: pégalo en el otro equipo', 1); } catch (e) { toast('CÓDIGO', nubeFmt(NUBE) + ' · escríbelo en el otro equipo', 1); } }
  function paintNube() { const b = $('lznube'); if (!b || window.claude) { if (b) b.style.display = 'none'; return; } b.textContent = '';
    const mk2 = (t, fn, id) => { const x = document.createElement('button'); x.textContent = t; if (id) x.id = id; x.addEventListener('click', fn); return x; };
    if (NUBE) { const c = document.createElement('span'); c.className = 'nbc'; c.textContent = 'CÓDIGO ' + nubeFmt(NUBE); b.append(c, mk2('COPIAR', nubeCopiar, 'nbcp'), mk2('QUITAR', () => { if (confirm('Este equipo deja de sincronizar. Tus canciones siguen aquí y en la nube. ¿Seguro?')) nubeUsa(''); }, 'nbx')); }
    else { const i = document.createElement('input'); i.id = 'nbin'; i.type = 'text'; i.maxLength = 16; i.placeholder = 'código de otro equipo'; i.autocomplete = 'off'; i.spellcheck = false; i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') nubeEntrar(); }); b.append(mk2('CREAR CÓDIGO', nubeCrear, 'nbnew'), i, mk2('USAR', nubeEntrar, 'nbok')); } }
  (async () => { try { if (!window.claude || !window.claude.use) { if (NUBE) { LDB = nubeDB(NUBE); LUID = 'nube'; paintMis(); lzSync(); } return; } const d = await window.claude.use('db'), u = await window.claude.use('user'); LDB = d; LUID = u ? await u.id() : null; paintMis(); lzSync(); } catch (e) {} })();
  let LZCUR = null, LZT = 0, LZST = ''; try { LZCUR = localStorage.getItem('lienzo-actual'); } catch (e) {}
  const vozDe = () => { try { return F.some((f) => f.ty === 'tuvoz') ? localStorage.getItem(VKEY) || undefined : undefined; } catch (e) { return undefined; } };
  const lzSnap = (n, id) => ({ v: 1, esc: (() => { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; return escPack(o); })(), id: id || 'lz' + Date.now().toString(36), n: (n || 'LIENZO').slice(0, 28), t: Date.now(), voz: vozDe(), snd: (() => { const u = new Set(F.map((f) => f.smp).filter(Boolean)); let tot = 0; return SMPL.filter((s) => u.has(s.id)).filter((s) => { if (s.c && (tot += s.b.length) > 600000) return false; return true; }).slice(0, 60); })(), bar: BAR, mapa: MAPA || { w: Math.round(W), h: Math.round(H), r: +R.toFixed(2) }, cam: { x: CAM.x, y: CAM.y, s: CAM.s, fit: CAM.fit }, oido: OIDO, su: BR.su, key: BR.key, maj: BR.maj, mot: MOT, rs: RSPD, pal: PAL0, F: JSON.parse(histSnap()) });
  /* ---------- RESPALDO: cada 2 minutos, si cambió algo, guarda una copia del set en el navegador (las últimas 30). En Chrome de la compu, además, en una carpeta tuya ---------- */
  const RSP = { db: null, ult: '', t: 0, n: 0, dir: null, perm: '' };
  function rspDB() { if (RSP.db) return Promise.resolve(RSP.db); return new Promise((ok, no) => { try { const r = indexedDB.open('lienzo-respaldo', 1); r.onupgradeneeded = () => { r.result.createObjectStore('r', { keyPath: 't' }); r.result.createObjectStore('k'); }; r.onsuccess = () => { RSP.db = r.result; ok(RSP.db); }; r.onerror = () => no(r.error); } catch (e) { no(e); } }); }
  const rspTx = (st, m, fn) => rspDB().then((db) => new Promise((ok, no) => { const tx = db.transaction(st, m), o = tx.objectStore(st), r = fn(o); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error); }));
  const rspHuella = (s) => { const c = Object.assign({}, s, { t: 0, id: '', cam: null }); const j = JSON.stringify(c); let h = 0; for (let i = 0; i < j.length; i++) h = (Math.imul(h, 31) + j.charCodeAt(i)) | 0; return j.length + ':' + h; };
  async function rspGuardar(forzar) { if (!F.length && !BAR.length) return; let s; try { s = lzSnap('RESPALDO'); } catch (e) { return; } const h = rspHuella(s); if (!forzar && h === RSP.ult) return; RSP.ult = h;
    try { await rspTx('r', 'readwrite', (o) => o.put({ t: Date.now(), n: BAR.length, f: F.length, s })); const ks = await rspTx('r', 'readonly', (o) => o.getAllKeys()); if (ks && ks.length > 30) await rspTx('r', 'readwrite', (o) => { for (const k of ks.slice(0, ks.length - 30)) o.delete(k); }); RSP.t = Date.now(); RSP.n = Math.min(30, (ks || []).length); } catch (e) {}
    await rspCarpetaEscribe(s); paintRsp(); }
  async function rspCarpetaEscribe(s) { if (!RSP.dir || RSP.perm !== 'granted') return; try { const d = new Date(), p2 = (x) => String(x).padStart(2, '0'), txt = JSON.stringify(s); for (const nm of ['lienzo-respaldo.json', 'lienzo-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '.json']) { const fh = await RSP.dir.getFileHandle(nm, { create: true }), w = await fh.createWritable(); await w.write(txt); await w.close(); } RSP.tc = Date.now(); } catch (e) { RSP.perm = ''; } }
  async function rspCarpeta() { if (!window.showDirectoryPicker) return toast('RESPALDO', 'la carpeta automática funciona en Chrome de la compu · aquí usa ↓ ARCHIVO', 1); try { const d = await window.showDirectoryPicker({ id: 'lienzo', mode: 'readwrite' }); RSP.dir = d; RSP.perm = 'granted'; await rspTx('k', 'readwrite', (o) => o.put(d, 'dir')); await rspGuardar(true); toast('RESPALDO', 'cada 2 minutos se guarda en la carpeta ' + d.name, 1); } catch (e) {} paintRsp(); }
  async function rspCarpetaVuelve() { try { const d = await rspTx('k', 'readonly', (o) => o.get('dir')); if (!d) return; RSP.dir = d; RSP.perm = await d.queryPermission({ mode: 'readwrite' }); if (RSP.perm !== 'granted') document.addEventListener('pointerdown', async () => { try { RSP.perm = await d.requestPermission({ mode: 'readwrite' }); paintRsp(); } catch (e) {} }, { once: true, capture: true }); } catch (e) {} paintRsp(); } // al abrir, la compu pide permiso de nuevo en el primer toque
  async function paintRsp() { const el = $('lzres'); if (!el) return; let ks = []; try { ks = await rspTx('r', 'readonly', (o) => o.getAllKeys()) || []; } catch (e) {} const hace = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'recién' : m < 60 ? 'hace ' + m + ' min' : 'hace ' + Math.round(m / 60) + ' h'; };
    el.textContent = (ks.length ? 'respaldo ' + hace(ks[ks.length - 1]) + ' · ' + ks.length + ' copias en este navegador' : 'aún sin respaldos') + (RSP.dir ? ' · carpeta ' + RSP.dir.name + (RSP.perm === 'granted' ? '' : ' (toca para reactivar)') : ''); const cb = $('lzcarp'); if (cb) cb.classList.toggle('on', !!RSP.dir && RSP.perm === 'granted'); }
  async function rspLista() { const L = $('lzrl'); if (!L) return; if (L.classList.contains('on')) { L.classList.remove('on'); return; } let rs = []; try { rs = await rspTx('r', 'readonly', (o) => o.getAll()) || []; } catch (e) {} L.textContent = ''; L.classList.add('on'); if (!rs.length) { L.textContent = 'todavía no hay respaldos'; return; }
    for (const r of rs.reverse()) { const d = new Date(r.t), row = document.createElement('div'), b1 = document.createElement('button'), b2 = document.createElement('button'), sp = document.createElement('span'); sp.textContent = d.toLocaleDateString() + ' ' + d.toLocaleTimeString().slice(0, 5) + ' · ' + r.n + ' canciones · ' + r.f + ' figuras'; b1.textContent = 'VOLVER AQUÍ'; let arm = 0; b1.addEventListener('click', () => { if (Date.now() - arm > 3000) { arm = Date.now(); b1.textContent = '¿SEGURO?'; return; } lzApply(r.s); L.classList.remove('on'); toast('RESPALDO', 'volviste al ' + sp.textContent.split(' · ')[0] + ' · ↶ deshace', 1); }); b2.textContent = '↓'; b2.setAttribute('aria-label', 'Bajar este respaldo como archivo'); b2.addEventListener('click', () => guardarArchivo(new Blob([JSON.stringify(r.s)], { type: 'application/json' }), 'lienzo-respaldo-' + r.t + '.json', 'RESPALDO')); row.append(sp, b1, b2); L.append(row); } }
  setInterval(() => rspGuardar(), 120000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') rspGuardar(); }); setTimeout(() => { rspCarpetaVuelve(); rspGuardar(); }, 4000);
  function lzApply(s) { if (!s || !Array.isArray(s.F)) return toast('LIENZO', 'ese archivo no es un lienzo', 1); histPush(); window.__lzApplying = true; setTimeout(() => { window.__lzApplying = false; }, 0);
    if (s.mapa && s.mapa.w >= 100 && s.mapa.h >= 100 && s.mapa.w <= 5000 && s.mapa.h <= 5000) { MAPA = { w: +s.mapa.w, h: +s.mapa.h, r: +s.mapa.r || undefined, grande: !!s.mapa.grande }; mapaGuarda(); CAM = Object.assign({ x: null, y: null, s: null, fit: true }, s.cam && isFinite(s.cam.x) ? s.cam : {}); resize(); camGuarda(); } if (s.oido && OIDOS[s.oido] !== undefined) setOido(s.oido); BAR = Array.isArray(s.bar) ? s.bar.filter(barOk).slice(0, MAXB) : []; BCAM = undefined; MZ.dom = null; BSEL = null; barGuarda();
    for (const e of F) { try { if (e.au) unbuild(e); } catch (er) {} } sel.clear(); dsel = null;
    F = s.F.filter((q) => q && TY.includes(q.ty)).slice(0, MAXT).map((q) => { const f = mk(q.ty, c01(+q.x || .5), c01(+q.y || .5), ((q.v | 0) % 20 + 20) % 20, q.s | 0, q.r | 0, Math.max(.2, Math.min(2, +q.vol || 1))); Object.assign(f, { fx: typeof q.fx === 'string' ? q.fx.slice(0, 120) : '', mu: !!q.mu, col: colOk(q.col), fr: [1, 2, 4, 8].includes(q.fr) ? q.fr : 1, tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: sdOk(q.sd), smp: smpOk(q.smp), st: stOk(q.st) }); if (kOk(q.k)) f.k = q.k; if (ctx) { build(f); startDrone(f); } return f; });
    if (SUELOS[s.su]) setSuelo(s.su); if (TONOS.some((t) => t[1] === s.key)) tonoKey(s.key); tonoModo(!!s.maj); if (MOTORES.includes(s.mot)) { if (playing && s.mot !== MOT) MOTpend = s.mot; else MOT = s.mot; paintMotor(); } if ([1, 2, .5].includes(s.rs)) RSPD = s.rs; if (typeof s.pal === 'string') { PAL0 = s.pal.slice(0, 32); const i = $('esin'); if (i) i.value = PAL0; }
    if (Array.isArray(s.snd)) { let n = 0; for (const q of s.snd) if (q && /^s[a-z0-9]{1,14}$/.test(q.id) && typeof q.b === 'string' && q.b.length < 1200000 && !SMPL.some((x) => x.id === q.id)) { SMPL.unshift(Object.assign({ id: q.id, n: String(q.n || 'SONIDO').slice(0, 20), b: q.b, t: q.t || Date.now() }, q.c ? Object.assign({ c: 1, f0: +q.f0 || 0 }, q.r === 44100 ? { r: 44100 } : {}, q.s === 2 ? { s: 2 } : {}) : {})); n++; } if (n) { SMPL = SMPL.slice(0, MAXS); smpGuarda(); paintSnd(); } }
    if (typeof s.voz === 'string' && s.voz.length < 400000) { try { localStorage.setItem(VKEY, s.voz); vozCargar(); } catch (e) {} }
    escCarga(s.esc); lzActual(s.id && s.n ? s.id : null); computeK(); barrioAplica(true); save(); after(); if (ctx) liveParams(); toast('ABIERTO', (s.n || 'lienzo') + ' · ↶ para volver al anterior', 1); }
  function lzActual(id) { LZCUR = id; try { if (id) localStorage.setItem('lienzo-actual', id); else localStorage.removeItem('lienzo-actual'); } catch (e) {} paintMis(); }
  async function lzSube(s) { if (!LDB || !LUID) return false; try { await LDB.collection('data/users/' + LUID).doc(s.id).set({ s }); return true; } catch (e) { return false; } }
  function lzAuto() { if (!LZCUR || window.__lzApplying) return; clearTimeout(LZT); LZST = 'cambios sin guardar…'; paintMisSt(); LZT = setTimeout(async () => { const k = LZL.findIndex((x) => x.id === LZCUR); if (k < 0) return lzActual(null); const s = lzSnap(LZL[k].n, LZCUR); LZL.splice(k, 1); LZL.unshift(s); lzGuardaLocal(); const ok = await lzSube(s); LZST = ok ? (LDB && LDB.nube ? 'guardada en la nube · la abres en el otro equipo' : 'guardada en tu cuenta · la abres en cualquier equipo') : 'guardada en este navegador'; paintMisSt(); paintMis(); }, 2500); }
  function paintMisSt() { const st = $('lzcur'); if (!st) return; const c = LZL.find((x) => x.id === LZCUR); st.textContent = c ? '♪ ' + c.n + ' · ' + (LZST || (LDB && LUID ? (LDB.nube ? 'se guarda sola en la nube' : 'se guarda sola en tu cuenta') : 'se guarda sola en este navegador')) : 'este lienzo no tiene nombre · ponle uno y se guarda solo'; const mi = document.querySelector('#menup [data-to=mis] span'); if (mi) mi.textContent = c ? 'canción actual: ' + c.n : 'guardar, abrir y pasar a otro equipo'; }
  const lzGuardaLocal = () => { try { localStorage.setItem(LZK, JSON.stringify(LZL.slice(0, 40))); } catch (e) { toast('GUARDAR', 'no hay espacio en este navegador: borra alguno', 1); } };
  async function lzGuardar() { const inp = $('lzn'), nm = inp.value.trim().toUpperCase(), cur = LZL.find((x) => x.id === LZCUR);
    const n = nm || (cur ? cur.n : 'CANCIÓN ' + (LZL.length + 1)), s = lzSnap(n, nm || !cur ? null : cur.id); LZL = [s, ...LZL.filter((x) => x.id !== s.id)].slice(0, 60); lzGuardaLocal(); inp.value = ''; lzActual(s.id);
    const enCuenta = await lzSube(s); LZST = enCuenta ? (LDB && LDB.nube ? 'guardada en la nube · la abres en el otro equipo' : 'guardada en tu cuenta · la abres en cualquier equipo') : 'guardada en este navegador'; toast('GUARDADO', n + (enCuenta ? (LDB.nube ? ' · en la nube' : ' · en tu cuenta') : ' · en este navegador'), 1); paintMis(); }
  async function lzSync(aviso) { if (!LDB || !LUID) return; let nueva = null; try { const q = await LDB.collection('data/users/' + LUID).get(); let cambios = 0; for (const d of q.docs) { const s = d.data() && d.data().s; if (!s || !s.id) continue; const k = LZL.findIndex((x) => x.id === s.id); if (k < 0) { LZL.push(s); cambios++; } else if ((s.t || 0) > (LZL[k].t || 0)) { LZL[k] = s; cambios++; if (s.id === LZCUR && LZST !== 'cambios sin guardar…') nueva = s; } else if ((s.t || 0) < (LZL[k].t || 0)) lzSube(LZL[k]); }
    for (const s of LZL) if (!q.docs.some((d) => d.id === s.id)) lzSube(s); // lo que se guardó sin conexión sube ahora
    LZL.sort((a, b) => b.t - a.t); if (cambios) lzGuardaLocal(); if (nueva) { lzApply(nueva); toast('ACTUALIZADA', nueva.n + ' · trae lo que hiciste en el otro equipo', 1); } if (LDB.nube) { LZST = ''; if (aviso) toast('NUBE', cambios ? cambios + (cambios === 1 ? ' canción llegó' : ' canciones llegaron') + ' de la nube' : 'conectado · tus canciones se sincronizan', 1); } paintMis(); } catch (e) { if (LDB && LDB.nube) { LZST = 'sin conexión con la nube · se guarda aquí y sube después'; paintMisSt(); if (aviso) toast('NUBE', String(e.message).includes('503') ? 'falta conectar el almacenamiento en Vercel' : 'no se pudo conectar · revisa internet', 1); } } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') lzSync(); });
  async function lzBorrar(id) { if (id === LZCUR) lzActual(null); LZL = LZL.filter((x) => x.id !== id); lzGuardaLocal(); if (LDB && LUID) { try { await LDB.collection('data/users/' + LUID).doc(id).delete(); } catch (e) {} } paintMis(); }
  async function lzCompartir() { if (!LDB) return toast('COMPARTIR', 'aquí no se puede con código: usa ↓ ARCHIVO', 1); const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = ''; for (let i = 0; i < 6; i++) code += A[Math.floor(Math.random() * A.length)];
    const s = lzSnap('COMPARTIDO'); try { await LDB.doc('compartidos/' + code).set({ s }); } catch (e) { return toast('COMPARTIR', 'solo el dueño del lienzo crea códigos: usa ↓ ARCHIVO', 1); }
    const txt = 'Abre ' + LZURL + ' · toca ▤ y escribe el código ' + code; try { await navigator.clipboard.writeText(txt); } catch (e) {} const c = $('lzcode'); if (c) c.textContent = 'CÓDIGO ' + code + ' · copiado para pegar'; toast('COMPARTIR', 'código ' + code + ' · el texto con el link quedó copiado', 1); }
  async function lzAbrirCodigo() { const code = ($('lzc').value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) return toast('CÓDIGO', 'son 6 letras o números', 1); if (!LDB) return toast('CÓDIGO', 'aquí no se puede abrir con código: pide el archivo', 1);
    try { const d = await LDB.doc('compartidos/' + code).get(); if (!d.exists) return toast('CÓDIGO', 'no existe ese código', 1); lzApply(d.data().s); $('misp').classList.remove('on'); } catch (e) { toast('CÓDIGO', 'no se pudo abrir, intenta otra vez', 1); } }
  function lzArchivo() { const s = lzSnap('ARCHIVO'), d = new Date(), p2 = (x) => String(x).padStart(2, '0'); guardarArchivo(new Blob([JSON.stringify(s)], { type: 'application/json' }), 'lienzo-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.lienzo.json', 'ARCHIVO'); }
  function lzSubir() { let i = $('lzfile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.id = 'lzfile'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i); i.addEventListener('change', async () => { const f = i.files && i.files[0]; i.value = ''; if (!f) return; try { const o = JSON.parse(await f.text()); if (pqEs(o)) pqImportar(o); else lzApply(o); $('misp').classList.remove('on'); } catch (e) { toast('ARCHIVO', 'no se pudo leer ese archivo', 1); } }); } i.click(); }
  function paintMis() { const L = $('lzlist'); if (!L) return; L.textContent = ''; const fmt = (t) => { const d = new Date(t), p2 = (x) => String(x).padStart(2, '0'); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
    if (!LZL.length) { const e = document.createElement('div'); e.className = 'lze'; e.textContent = 'todavía no guardas ninguno'; L.append(e); }
    for (const s of LZL) { const r = document.createElement('div'); r.className = 'lzr' + (s.id === LZCUR ? ' cur' : ''); const n = document.createElement('span'); n.textContent = (s.id === LZCUR ? '● ' : '') + s.n + ' · ' + fmt(s.t) + ' · ' + (s.F ? s.F.length : 0); const a = document.createElement('button'); a.textContent = 'ABRIR'; a.addEventListener('click', () => { lzApply(s); $('misp').classList.remove('on'); }); const x = document.createElement('button'); x.textContent = '×'; x.setAttribute('aria-label', 'Borrar ' + s.n); x.addEventListener('click', () => lzBorrar(s.id)); r.append(n, a, x); L.append(r); }
    { const r = $('lzsh'); if (r) r.parentNode.style.display = LDB && LDB.doc ? '' : 'none'; } const st = $('lzst'); if (st) st.textContent = LDB && LUID ? (LDB.nube ? 'sincronizado: el celular y la compu con este código ven las mismas canciones' : 'tus canciones están en tu cuenta: celular y compu ven las mismas') : (window.claude ? 'aquí se guardan solo en este navegador · para pasarlas a otro equipo usa ↓ ARCHIVO' : 'solo en este equipo · CREAR CÓDIGO para verlas también en el otro'); paintMisSt(); { const g = $('lzg'), i = $('lzn'); if (g && i) g.textContent = i.value.trim() || !LZCUR ? 'NUEVA CANCIÓN' : 'GUARDAR YA'; } }
  { const b = document.createElement('button'); b.id = 'mis'; b.textContent = '▤'; b.setAttribute('aria-label', 'Mis lienzos: guardar, abrir y compartir'); $('suelo').append(b);
    const p = document.createElement('div'); p.id = 'misp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Mis lienzos');
    p.innerHTML = '<div id="lzcur"></div><div class="lzrow"><input id="lzn" type="text" maxlength="28" placeholder="nombre para una canción nueva" autocomplete="off" spellcheck="false"><button id="lzg">GUARDAR</button></div><div id="lzst" class="lzs"></div><div id="lznube" class="lzrow"></div><div id="lzlist"></div><div class="lzrow"><button id="lzsh">COMPARTIR CON CÓDIGO</button><input id="lzc" type="text" maxlength="6" placeholder="código" autocomplete="off" spellcheck="false"><button id="lzo">ABRIR</button></div><div id="lzcode" class="lzs"></div><div class="lzrow"><button id="lzd">↓ ARCHIVO</button><button id="lzu">↑ ABRIR ARCHIVO</button></div><div class="lzrow"><button id="lzr">RESPALDOS</button><button id="lzcarp">CARPETA AUTOMÁTICA</button></div><div id="lzres" class="lzs"></div><div id="lzrl"></div>';
    $('stage').append(p); $('lzn').addEventListener('input', paintMis); for (const i of p.querySelectorAll('input')) i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') (i.id === 'lzc' ? lzAbrirCodigo : lzGuardar)(); });
    $('lzg').addEventListener('click', lzGuardar); $('lzsh').addEventListener('click', lzCompartir); $('lzo').addEventListener('click', lzAbrirCodigo); $('lzd').addEventListener('click', lzArchivo); $('lzu').addEventListener('click', lzSubir); $('lzr').addEventListener('click', rspLista); $('lzcarp').addEventListener('click', rspCarpeta); paintNube();
    b.addEventListener('click', (e) => { e.stopPropagation(); const on = !p.classList.contains('on'); hojaCierra(p); p.classList.toggle('on', on); if (on) { paintMis(); lzSync(); paintRsp(); } }); document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== b && !e.target.closest('#menup')) p.classList.remove('on'); }); paintMis(); }
  { const b = document.createElement('button'); b.id = 'menu'; b.textContent = '⋯'; b.setAttribute('aria-label', 'Más: pantalla VJ, mis lienzos'); b.setAttribute('aria-haspopup', 'true'); $('play').before(b);
    const p = document.createElement('div'); p.id = 'menup'; p.setAttribute('role', 'menu'); p.setAttribute('aria-label', 'Más');
    for (const [id, t, d] of [['mis', 'CANCIONES', 'guardar, abrir y pasar a otro equipo'], ['rxb', 'RADIOGRAFÍA', 'mide choques, tensión, ritmo y balance de la canción'], ['barn', 'NUEVA CANCIÓN AQUÍ', 'una canción vacía donde estás mirando'], ['mapx', 'AGRANDAR MAPA', 'el doble de espacio · lo de ahora queda al centro'], ['vjb', 'VJ', 'solo el lienzo, para proyectar o grabar video'], ['cdb', 'CÓDIGO { }', 'efectos escritos (solo en computadora)'], ['novb', 'NOVEDADES', 'qué cambió en cada versión'], ['modb', 'MODO COMPLETO', 'VIVO, VJ, máster y stems también aquí'], ['avzb', 'AVANZADO', 'muestra MOTOR, AUTO y VIVO: otras formas de tocar']]) { const x = document.createElement('button'); x.dataset.to = id; x.setAttribute('role', 'menuitem'); x.innerHTML = '<b></b><span></span>'; x.firstChild.textContent = t; x.lastChild.textContent = d; x.addEventListener('click', () => { p.classList.remove('on'); setTimeout(() => $(id).click(), 0); }); p.append(x); }
    $('stage').append(p); b.addEventListener('click', (e) => { e.stopPropagation(); const on = !p.classList.contains('on'); hojaCierra(p); p.classList.toggle('on', on); }); document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== b) p.classList.remove('on'); }); }
  { const p = hoja('barp', 'Barrio'); p.innerHTML = '<div class="bt"></div><input id="barnm" type="text" maxlength="20" placeholder="nombre de la canción" autocomplete="off" spellcheck="false"><div class="bl">VOLUMEN <span id="barvt"></span></div><input id="barvol" type="range" min="0" max="150" value="100" aria-label="Volumen del barrio"><div class="bl">ECO <span id="baret"></span></div><input id="bareco" type="range" min="0" max="100" value="0" aria-label="Eco del barrio"><div class="bl">EFECTO</div><div class="bc"></div><div class="bl">TAMAÑO <span id="bartt"></span></div><input id="bartam" type="range" min="0" max="100" value="30" aria-label="Tamaño de la canción: arrastra para agrandarla o achicarla con sus figuras"><div class="bl">FUERZA</div><div class="br"><button data-a=".35">SUAVE</button><button data-a=".7">MEDIA</button><button data-a="1">FUERTE</button></div><div class="br"><button id="barx">BORRAR CANCIÓN</button><button id="barok">LISTO</button></div>';
    const bc = p.querySelector('.bc'); for (const c of Object.keys(BARN)) { const x = document.createElement('button'); x.dataset.c = c; x.style.setProperty('--c', COLS[c]); x.textContent = BARN[c]; bc.append(x); }
    const cur = () => BAR.find((q) => q.id === BSEL), cambia = () => { barGuarda(); barrioAplica(); save(); paintBar(); };
    { const tam = $('bartam'), aR = (v) => 40 * Math.pow(72.5, v / 100), aV = (r) => Math.max(0, Math.min(100, 100 * Math.log(r / 40) / Math.log(72.5))); /* 40 a 2900: mucho más grande que antes (máx. ~ 230) */
      const pinta = (b) => { if (!b) return; tam.value = Math.round(aV(b.r)); $('bartt').textContent = '×' + (b.r / 200).toFixed(1); };
      tam.addEventListener('pointerdown', () => histPush()); tam.addEventListener('change', () => { const b = cur(); if (b) try { camVuela(b); } catch (e) {} }); /* al soltar, la cámara encuadra la canción */
      tam.addEventListener('input', () => { let b = cur(); if (!b) return; let nr = Math.round(aR(+tam.value));
        if ((b.x - nr < 0 || b.y - nr < 0 || b.x + nr > W || b.y + nr > H) && (W < 4000 || H < 4000) && nr * 2 > Math.min(W, H) * .9) { try { mapaAgranda(); } catch (e) {} b = cur(); if (!b) return; } /* no cabe: el mapa crece solo */
        nr = Math.max(40, Math.min(nr, Math.floor(Math.min(W, H) / 2) - 6, 2900)); barEscala(b, nr); pinta(b); cambia(); });
      new MutationObserver(() => { if (p.classList.contains('on')) pinta(cur()); }).observe(p, { attributes: true, attributeFilter: ['class'] }); }
    p.addEventListener('click', (e) => { const b = cur(), x = e.target.closest('button'); if (!b || !x) return; if (x.dataset.c) { b.c = x.dataset.c; cambia(); } else if (x.dataset.a) { b.a = +x.dataset.a; cambia(); } else if (x.id === 'barx') { if (Date.now() - (+x.dataset.arm || 0) > 3000) { x.dataset.arm = Date.now(); x.textContent = '¿BORRAR ' + bNombre(b) + ' ENTERA?'; setTimeout(() => { x.textContent = 'BORRAR CANCIÓN'; }, 3000); return; } x.dataset.arm = 0; x.textContent = 'BORRAR CANCIÓN'; p.classList.remove('on'); borrarCancion(b); } else if (x.id === 'barok') { BSEL = null; p.classList.remove('on'); } });
    { const nm = $('barnm'), vo = $('barvol'), ec = $('bareco'); let tg = 0; const guarda = () => { clearTimeout(tg); tg = setTimeout(() => { barGuarda(); save(); }, 400); };
      nm.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') nm.blur(); }); nm.addEventListener('input', () => { const b = cur(); if (!b) return; b.n = nm.value.toUpperCase().slice(0, 20); guarda(); paintBar(true); paintMz(); });
      vo.addEventListener('input', () => { const b = cur(); if (!b) return; b.vol = +vo.value / 100; liveParams(); guarda(); paintBar(true); paintMz(); });
      ec.addEventListener('input', () => { const b = cur(); if (!b) return; b.eco = +ec.value / 100; liveParams(); guarda(); paintBar(true); paintMz(); }); }
    document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== cv) { if (p.classList.contains('on')) { p.classList.remove('on'); BSEL = null; } } });
    const nbb = document.createElement('button'); nbb.id = 'barn'; nbb.style.display = 'none'; nbb.addEventListener('click', barrioNuevo); document.body.append(nbb); }

  /* ---------- SET: cada barrio es una canción. CREAR suena el barrio donde estás; TOCAR suenan el deck A y el B ---------- */
  let MODO = 'crear', BCAM; try { if (localStorage.getItem('lienzo-uso') === 'tocar') MODO = 'tocar'; } catch (e) {}
  const MZ = { a: null, b: null, xf: 0, ayuda: true, bpm: null, dom: null, bar: 0, esp: { a: false, b: false }, d: { a: { eq: [1, 1, 1], fl: 0 }, b: { eq: [1, 1, 1], fl: 0 } }, ag: { a: 1, b: 1 } };
  try { const q = JSON.parse(localStorage.getItem('lienzo-mezcla') || 'null'); if (q) { if (typeof q.a === 'string') MZ.a = q.a; if (typeof q.b === 'string') MZ.b = q.b; if (q.xf >= 0 && q.xf <= 1) MZ.xf = +q.xf; MZ.ayuda = q.ayuda !== false; } } catch (e) {}
  const mzGuarda = () => { try { localStorage.setItem('lienzo-mezcla', JSON.stringify({ a: MZ.a, b: MZ.b, xf: MZ.xf, ayuda: MZ.ayuda })); } catch (e) {} };
  function barrioEn(x, y) { let best = null, bd = 1e9; for (const b of BAR) { const d = Math.hypot(x - b.x, y - b.y); if (d < b.r && d < bd) { bd = d; best = b; } } return best; }
  const barrioCam = () => (CAM.x == null ? null : barrioEn(CAM.x, CAM.y));
  const zonaId = (b) => (b ? b.id : '');
  const enZona = (z) => F.filter((q) => !q.in && zonaId(barrioDe(q)) === z);
  const bNombre = (b) => (b && b.n) || (b ? BARN[b.c] : '—');
  const bVol = (b) => (b && isFinite(b.vol) ? Math.max(0, Math.min(1.5, +b.vol)) : 1), bEco = (b) => (b && isFinite(b.eco) ? Math.max(0, Math.min(1, +b.eco)) : 0);
  const mzBar = (k) => BAR.find((q) => q.id === MZ[k]) || null;
  const deckDe = (b) => (!b ? null : b.id === MZ.a ? 'a' : b.id === MZ.b ? 'b' : null);
  const bEtiqueta = (b) => { const k = MODO === 'tocar' && deckDe(b); return (k ? k.toUpperCase() + ' · ' : '◌ ') + bNombre(b); };
  function deckCalla(f) { if (MODO !== 'tocar' || f.ty === 'acido') return false; const k = deckDe(barrioDe(f)); if (!k) return false; { const o = k === 'a' ? 'b' : 'a'; if (MZ.esp[o] || !mzBar(o)) return false; } try { if (CUE.modo !== 'no' && CUE.on[k]) return false; if (CP.on) return false; } catch (e) {} return k === 'a' ? MZ.xf >= .999 : MZ.xf <= .001; }
  function activo(f) { if (f.in || !BAR.length) return true; const b = barrioDe(f); if (MODO === 'tocar') return !!deckDe(b); return zonaId(b) === zonaId(barrioCam()); }
  function activos() { let cambio = false; for (const f of F) { if (f.in) continue; const on = activo(f); f._off = !on; if (!ctx) continue; if (on && !f.au) { build(f); startDrone(f); if (playing && f.ty !== 'acido') JQ.push(() => { try { if (f.au) abuf(f); } catch (e) {} }); cambio = true; } else if (!on && f.au) { unbuild(f); cambio = true; } } if (cambio) { computeK(); liveParams(); } }
  // canal del barrio: graves / medios / agudos, filtro (izquierda = oscuro, derecha = fino), volumen y eco
  function bzMk(a) { const e = [0, 1, 2, 3].map(() => ctx.createBiquadFilter()); e[0].type = 'lowshelf'; e[0].frequency.value = 220; e[1].type = 'peaking'; e[1].frequency.value = 1100; e[1].Q.value = .8; e[2].type = 'highshelf'; e[2].frequency.value = 3800; e[3].type = 'lowpass'; e[3].frequency.value = 20000; e[3].Q.value = .75; e[0].connect(e[1]); e[1].connect(e[2]); e[2].connect(e[3]); a.bz = e; a.bzv = [0, 0, 0, 20000, 'lowpass']; a.xg = ctx.createGain(); a.xgv = 1; e[3].connect(a.xg); a.cf = ctx.createBiquadFilter(); a.cf.type = 'lowpass'; a.cf.frequency.value = 20000; a.cue = ctx.createGain(); a.cue.gain.value = 0; a.cuev = 0; e[3].connect(a.cf); a.cf.connect(a.cue); if (CUE.bus) a.cue.connect(CUE.bus); }
  const mzGraves = (k) => { const b = mzBar(k); return !!b && F.some((f) => !f.in && !f.mu && barrioDe(f) === b && (KICKS.has(f.ty) || FBAJ.has(f.ty) || f.ty === 'bajo' || f.ty === 'tr808' || f.ty === 'sub')); };
  const mzChoque = () => MZ.xf > .06 && MZ.xf < .94 && mzGraves('a') && mzGraves('b');
  const mzDebil = () => (MZ.xf < .5 ? 'b' : 'a');
  function bzG(f) { const b = barrioDe(f); let g = bVol(b); if (MODO === 'tocar' && BAR.length) { const k = deckDe(b); if (!k) return 0; if (MZ.ayuda) g *= MZ.ag[k] || 1; } return g; } // nivel del canal (sin crossfader)
  function bzX(f) { if (f.esp) return 0; if (MODO !== 'tocar' || !BAR.length) return 1; const k = deckDe(barrioDe(f)); if (!k || MZ.esp[k]) return 0; const o = k === 'a' ? 'b' : 'a'; if (MZ.esp[o] || !mzBar(o)) return 1; // el otro deck todavía no entra: este suena entero, nunca quedan los dos callados
    const g = k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf); return CP.capa !== null && CP.on ? capaG(f, k) : g; } // crossfader y lo que espera la frase
  function cueDe(f) { if (CUE.modo === 'no' || MODO !== 'tocar') return 0; const k = deckDe(barrioDe(f)); return k && CUE.on[k] ? (f.ty === 'acido' ? MIX.acido * Math.pow(f.vol, 1.5) : 1) : 0; }
  const bzEco = (f) => bEco(barrioDe(f)) * .9;
  function bzSet(f, t) { const a = f.au; if (!a || !a.bz) return; let eq = [0, 0, 0], fl = 0;
    if (MODO === 'tocar') { const k = deckDe(barrioDe(f)); if (k) { const d = MZ.d[k]; eq = d.eq.map((on) => (on ? 0 : -40)); fl = d.fl; if (MZ.ayuda && k === mzDebil() && mzChoque()) eq[0] = -40; } }
    { const x = bzX(f), c = cueDe(f); if (a.xg && a.xgv !== x) { a.xg.gain.setTargetAtTime(x, t, .015); a.xgv = x; } if (a.cue && a.cuev !== c) { a.cue.gain.setTargetAtTime(c, t, .02); a.cuev = c; } }
    for (let i = 0; i < 3; i++) if (a.bzv[i] !== eq[i]) { a.bz[i].gain.setTargetAtTime(eq[i], t, .012); a.bzv[i] = eq[i]; }
    const ty = fl > .02 ? 'highpass' : 'lowpass', fq = fl < -.02 ? 20000 * Math.pow(160 / 20000, -fl) : fl > .02 ? 20 * Math.pow(5000 / 20, fl) : 20000;
    if (a.bzv[4] !== ty) { a.bz[3].type = ty; a.bzv[4] = ty; } if (Math.abs(a.bzv[3] - fq) > fq * .01) { a.bz[3].frequency.setTargetAtTime(fq, t, .02); a.bz[3].Q.setTargetAtTime(Math.abs(fl) > .02 ? 1.5 : .75, t, .05); a.bzv[3] = fq; } }
  function mzAuto() { const e = (k) => { const b = mzBar(k); let s = 0; if (b) for (const f of F) if (!f.in && !f.mu && barrioDe(f) === b) s += MIX[f.ty] * Math.pow(f.vol, 1.5) * bVol(b); return s; }, ea = e('a'), eb = e('b');
    if (ea > 0 && eb > 0) { const m = Math.sqrt(ea * eb); MZ.ag.a = Math.max(.6, Math.min(1.5, Math.sqrt(m / ea))); MZ.ag.b = Math.max(.6, Math.min(1.5, Math.sqrt(m / eb))); } else MZ.ag = { a: 1, b: 1 }; }
  function mzCompas(bar, when) { MZ.bar = bar; try { cpCompas(bar); } catch (e) {} if (bar % 8) { let pr = false; for (const k of ['a', 'b']) if (MZ.esp[k] && (k === 'a' ? MZ.xf < .5 : MZ.xf > .5)) { MZ.esp[k] = false; pr = true; } if (pr) setTimeout(() => { liveParams(); paintMz(); }, Math.max(0, (when - ctx.currentTime) * 1000)); return; } /* lo pediste con el crossfader: entra ya, en el 1 del compás */ let ch = false; for (const k of ['a', 'b']) if (MZ.esp[k]) { MZ.esp[k] = false; ch = true; } for (const f of F) if (f.esp) { f.esp = false; ch = true; } if (ch) setTimeout(() => { liveParams(); paintMz(); }, Math.max(0, (when - ctx.currentTime) * 1000)); }
  function mzCarga(k, id) { const o = k === 'a' ? 'b' : 'a'; if (MZ[o] === id) MZ[o] = MZ[k]; MZ[k] = id; MZ.esp[k] = !!playing; MZ.esp[o] = MZ.esp[o] && !!MZ[o]; MZ.d[k] = { eq: [1, 1, 1], fl: 0 }; MZ.dom = null; mzGuarda(); activos(); liveParams(); paintMz(); const b = mzBar(k); if (b) toast('DECK ' + k.toUpperCase(), bNombre(b) + (playing ? ' · entra al inicio de la frase' : ''), 1); if (VISTA === 'cabina') setTimeout(() => { try { cabEncuadre(); } catch (e) {} }, 40); }
  function mzModo(m) { if (m === 'tocar' && !BAR.length) return toast('TOCAR', 'primero arma tus canciones: ⋯ → NUEVO BARRIO', 1); MODO = m; try { localStorage.setItem('lienzo-uso', m); } catch (e) {}
    if (m === 'tocar') { if (!mzBar('a') && !mzBar('b')) MZ.a = (barrioCam() || BAR[0]).id; if (MZ.b === MZ.a) MZ.b = null; for (const k of ['a', 'b']) if (!mzBar(k)) { MZ[k] = null; MZB[k] = true; } MZ.dom = null; MZ.esp = { a: false, b: false }; mzGuarda(); hojaCierra($('mz')); try { if (RX.on) rxPon(false); } catch (e) {} }
    else { for (const f of F) f.esp = false; MZ.esp = { a: false, b: false }; BCAM = undefined; }
    $('mz').classList.toggle('on', m === 'tocar'); document.querySelector('.app').classList.toggle('tocar', m === 'tocar'); activos(); liveParams(); paintMz(); paintSuelo(); toast(m === 'tocar' ? 'TOCAR' : 'CREAR', m === 'tocar' ? 'suenan el deck A y el B · el crossfader pasa de uno al otro' : 'suena el barrio donde estás · cada barrio es una canción', 1); }
  function mzTempo(d) { const base = MZ.bpm || SU().bpm || 124; MZ.bpm = Math.max(60, Math.min(190, Math.round(base) + d)); if (!playing) { BR.bpm = MZ.bpm; BR.tk = Math.round(BR.bpm); setStep(60 / BR.bpm / 4); } paintMz(); paintSuelo(); }
  function mzTecla(k, e) { const cut = { 1: ['a', 0], 2: ['a', 1], 3: ['a', 2], 7: ['b', 0], 8: ['b', 1], 9: ['b', 2] }[k]; if (cut) { if (!e.repeat) { const d = MZ.d[cut[0]]; d.eq[cut[1]] = d.eq[cut[1]] ? 0 : 1; liveParams(); paintMz(); } return true; }
    if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); MZ.xf = Math.max(0, Math.min(1, Math.round((MZ.xf + (k === 'ArrowRight' ? .1 : -.1)) * 10) / 10)); mzGuarda(); liveParams(); paintMz(); return true; } return false; }
  function mzTick() { activos(); paintEsc(); paintSet(); try { if (document.querySelector('.app').classList.contains('est')) { if (VISTA === 'set') paintSetP(); else paintCanc(); } } catch (e) {} if (MODO === 'crear') { const cb = barrioCam(); if (cb !== BCAM) { if (BCAM && BAR.includes(BCAM)) { BCAM.su = BR.pend || BR.su; BCAM.key = BR.keyPend !== null ? BR.keyPend : BR.key; BCAM.maj = BR.majPend !== null ? BR.majPend : BR.maj; barGuarda(); } BCAM = cb; if (cb) { if (SUELOS[cb.su]) setSuelo(cb.su); if (typeof cb.key === 'number') tonoKey(cb.key); if (typeof cb.maj === 'boolean') tonoModo(cb.maj); liveParams(); } return; }
      if (cb) { const su = BR.pend || BR.su, key = BR.keyPend !== null ? BR.keyPend : BR.key, maj = BR.majPend !== null ? BR.majPend : BR.maj; if (cb.su !== su || cb.key !== key || cb.maj !== maj) { if (cb.su !== su) delete cb.bpm; cb.su = su; cb.key = key; cb.maj = maj; barGuarda(); save(); } } return; }
    if (!BAR.length) return mzModo('crear'); mzAuto(); try { cpTick(); } catch (e) {} const dom = MZ.xf < .5 ? MZ.a : MZ.b, b = BAR.find((q) => q.id === dom);
    if (b && dom !== MZ.dom) { const primera = MZ.dom === null; MZ.dom = dom; MZ.domBar = MZ.bar; if (MZ.ayuda) { if (SUELOS[b.su]) { setSuelo(b.su); MZ.bpm = bpmCan(b) || SUELOS[b.su].bpm; } if (typeof b.key === 'number') tonoKey(b.key); if (typeof b.maj === 'boolean') tonoModo(b.maj); if (!primera) toast('MANDA ' + bNombre(b), 'tempo y tono van hacia ella, de a poco', 1); } }
    liveParams(); paintMz(); }
  function mzLugar() { const p = $('mz'), est = document.querySelector('.app').classList.contains('est'); if (!p) return; const dest = est ? document.body : $('stage'); if (p.parentNode !== dest) dest.append(p); p.classList.toggle('flot', est); if (est) flotPon(); }
  /* ---------- TRES ESPACIOS: ESTUDIO (crear, celular y compu) · SET (el lienzo visto como set) · CABINA (tocar, solo compu) ---------- */
  let VISTA = 'estudio', pintaSeg = () => {}; try { const v = localStorage.getItem('lienzo-vista'); if (['estudio', 'set', 'cabina'].includes(v)) VISTA = v; } catch (e) {}
  const vistaGuarda = () => { try { localStorage.setItem('lienzo-vista', VISTA); } catch (e) {} };
  function vista(v, quieto) { const app = document.querySelector('.app'); if (app.classList.contains('cel') && v !== 'estudio') { if (!quieto) toast(v === 'set' ? 'SET' : 'CABINA', 'en la compu · aquí se crea', 1); v = 'estudio'; }
    if (v === 'cabina' && !BAR.length) { toast('CABINA', 'primero arma canciones en ESTUDIO', 1); v = VISTA === 'cabina' ? 'estudio' : VISTA; }
    const antes = VISTA; VISTA = v; vistaGuarda(); if (v === 'cabina') { if (MODO !== 'tocar') mzModo('tocar'); } else if (MODO === 'tocar') mzModo('crear'); VISTA = v; vistaGuarda(); pintaSeg();
    if (v === 'set' && antes !== 'set') { try { setVistaEntra(); } catch (e) {} } if (v === 'cabina') setTimeout(() => { try { cabEncuadre(); } catch (e) {} }, 60); if (v !== 'set' && antes === 'set') { try { setVistaSale(); } catch (e) {} }
    try { paintSet(true); paintEsc(); } catch (e) {} if (!quieto && antes !== v) toast(v.toUpperCase(), v === 'estudio' ? 'creas la canción donde estás' : v === 'set' ? 'rueda Camelot · orden · energía' : 'deck A, deck B y la mezcla', 1); }
  /* ---------- CDJ: cada deck tiene su lista para cargar canciones; arriba las que mezclan bien (Camelot + tempo). En pantalla grande los paneles flotan y se acomodan ---------- */
  const MZB = { a: false, b: false }; // lista abierta en cada deck
  const recoBien = (x, y) => camVecino(x, y) > 0 && dTempo(setDatos(x), setDatos(y)) <= 6;
  function mzOrden(k) { const o = mzBar(k === 'a' ? 'b' : 'a'), yo = mzBar(k); const L = BAR.map((b) => ({ b, c: o && o !== b ? costoPaso(setDatos(o), setDatos(b)) : 0, bien: !!(o && o !== b && recoBien(o, b)) })); if (o) L.sort((x, y) => (x.b === o) - (y.b === o) || y.bien - x.bien || x.c - y.c); return { L, o, yo }; }
  function mzReco() { const manda = MZ.xf < .5 ? 'a' : 'b', libre = manda === 'a' ? 'b' : 'a', lista = !mzBar(libre), base = lista ? mzBar(manda) : mzBar(libre); if (!base) return null; const usados = new Set([MZ.a, MZ.b]); let mejor = null; for (const b of BAR) { if (usados.has(b.id)) continue; const c = costoPaso(setDatos(base), setDatos(b)) - (recoBien(base, b) ? 1 : 0); if (!mejor || c < mejor.c) mejor = { b, c, k: libre, ya: lista }; } return mejor; } // deck libre vacío: cárgala ya · si no: la que viene después
  function mzInfo(el, b) { const i = el.querySelector('.mzi'); if (!i) return; const sg = b ? b.id + b.key + b.maj + b.su + bEnergia(b) : ''; if (i.dataset.sg === sg) return; i.dataset.sg = sg; if (!b) { i.innerHTML = '<span class=\"mzvac\">toca una canción de la lista</span>'; return; } const cm = camelot(b), d = setDatos(b); i.innerHTML = '<i class=\"cmk\" style=\"background:' + cm.col + '\">' + cm.code + '</i><span>' + d.bpm + ' BPM</span><span class=\"mze5\">' + [1, 2, 3, 4, 5].map((n) => '<i class=\"' + (n <= d.e ? 'on' : '') + '\" style=\"height:' + (n * 2 + 2) + 'px\"></i>').join('') + '</span>'; }
  function mzLista(el, k) { const box = el.querySelector('.mzb'); if (!box) return; const abierta = MZB[k] || !mzBar(k); box.classList.toggle('on', abierta); if (!abierta) return; const { L, o, yo } = mzOrden(k), sg = L.map((q) => q.b.id + q.bien + q.b.key + q.b.su).join() + MZ.a + MZ.b; if (box.dataset.sg === sg) return; box.dataset.sg = sg; box.textContent = '';
    if (!L.length) { box.innerHTML = '<span class=\"mzvac\">arma canciones en CREAR</span>'; return; }
    for (const q of L) { const b = q.b, cm = camelot(b), en = deckDe(b), y = document.createElement('button'); y.className = 'mzbi' + (q.bien ? ' bien' : '') + (en ? ' en' : ''); y.dataset.load = b.id; y.disabled = b === yo; y.setAttribute('role', 'option'); y.innerHTML = '<i style=\"background:' + cm.col + '\">' + cm.code + '</i><b></b><span>' + setDatos(b).bpm + '</span><em>' + (en ? en.toUpperCase() : q.bien ? '★' : '') + '</em>'; y.querySelector('b').textContent = bNombre(b); y.title = q.bien ? 'mezcla bien con ' + bNombre(o) + ': tono vecino y tempo parecido' : ''; box.append(y); } }
  const FLOT = { pos: {}, min: {} }; try { Object.assign(FLOT, JSON.parse(localStorage.getItem('lienzo-flot') || '{}')); } catch (e) {} FLOT.pos = FLOT.pos || {}; FLOT.min = FLOT.min || {};
  const flotGuarda = () => { try { localStorage.setItem('lienzo-flot', JSON.stringify(FLOT)); } catch (e) {} };
  function flotBase(k, w, h) { const st = $('stage').getBoundingClientRect(), vw = innerWidth, vh = innerHeight; if (k === 'a') return [Math.max(8, st.left + 10), Math.max(64, vh - h - 14)]; if (k === 'b') return [vw - w - 14, Math.max(64, vh - h - 14)]; return [Math.round(st.left + 10 + 312 + Math.max(0, (vw - 14 - 312 - (st.left + 10 + 312) - w) / 2)), Math.max(64, vh - h - 14)]; }
  function flotPon() { const p = $('mz'); if (!p || !p.classList.contains('flot')) return; p.classList.toggle('unido', !!FLOT.unido); if (FLOT.unido) return flotUnido(p); for (const pn of p.querySelectorAll('.mzp')) { const k = pn.dataset.p, w = pn.offsetWidth || 300, h = pn.offsetHeight || 300; pn.classList.toggle('min', !!FLOT.min[k]); let [x, y] = FLOT.pos[k] || flotBase(k, w, h); x = Math.max(0, Math.min(innerWidth - Math.min(w, 120), x)); y = Math.max(0, Math.min(innerHeight - 34, y)); pn.style.left = x + 'px'; pn.style.top = y + 'px'; } }
  function flotUnido(p) { const ord = ['a', 'x', 'b'].map((k) => p.querySelector('.mzp[data-p=' + k + ']')), ws = ord.map((pn) => pn.offsetWidth || 300), W = ws.reduce((a, b) => a + b, 0), hs = ord.map((pn) => pn.offsetHeight || 300), H = Math.max(...hs); let [gx, gy] = FLOT.upos || [Math.round((innerWidth - W) / 2), innerHeight - H - 12]; gx = Math.max(0, Math.min(innerWidth - Math.min(W, 200), gx)); gy = Math.max(0, Math.min(innerHeight - 34, gy)); let x = gx; ord.forEach((pn, i) => { pn.classList.toggle('min', !!FLOT.min[pn.dataset.p]); pn.style.left = x + 'px'; pn.style.top = gy + 'px'; x += ws[i]; }); }
  { let FD = null; document.addEventListener('pointerdown', (e) => { const g = e.target.closest && e.target.closest('#mz.flot .mzgr'); if (!g || e.target.closest('button')) return; const pn = g.closest('.mzp'); e.preventDefault(); if (FLOT.unido) { const a = $('mz').querySelector('.mzp[data-p=a]'); FD = { grupo: true, pn, id: e.pointerId, dx: e.clientX - a.offsetLeft, dy: e.clientY - a.offsetTop }; } else FD = { pn, id: e.pointerId, dx: e.clientX - pn.offsetLeft, dy: e.clientY - pn.offsetTop }; try { g.setPointerCapture(e.pointerId); } catch (er) {} pn.classList.add('drag'); });
    document.addEventListener('pointermove', (e) => { if (!FD || FD.id !== e.pointerId) return; let x = Math.max(0, Math.min(innerWidth - 120, e.clientX - FD.dx)), y = Math.max(0, Math.min(innerHeight - 34, e.clientY - FD.dy));
      if (FD.grupo) { FLOT.upos = [x, y]; flotPon(); return; }
      const w = FD.pn.offsetWidth, h = FD.pn.offsetHeight, M = 18; for (const o of $('mz').querySelectorAll('.mzp')) { if (o === FD.pn) continue; const r = { l: o.offsetLeft, t: o.offsetTop, r: o.offsetLeft + o.offsetWidth, b: o.offsetTop + o.offsetHeight }, vert = y < r.b && y + h > r.t, hor = x < r.r && x + w > r.l; if (vert && Math.abs(x - r.r) < M) x = r.r; else if (vert && Math.abs(x + w - r.l) < M) x = r.l - w; if (hor && Math.abs(y - r.b) < M) y = r.b; else if (hor && Math.abs(y + h - r.t) < M) y = r.t - h; if ((Math.abs(x - r.r) < 1 || Math.abs(x + w - r.l) < 1) && Math.abs(y - r.t) < M) y = r.t; } // imán: se pegan de lado y se alinean
      FD.pn.style.left = x + 'px'; FD.pn.style.top = y + 'px'; FLOT.pos[FD.pn.dataset.p] = [x, y]; });
    const fin = (e) => { if (!FD || FD.id !== e.pointerId) return; FD.pn.classList.remove('drag'); FD = null; flotGuarda(); }; document.addEventListener('pointerup', fin); document.addEventListener('pointercancel', fin);
    document.addEventListener('dblclick', (e) => { const g = e.target.closest && e.target.closest('#mz.flot .mzgr'); if (!g || e.target.closest('button')) return; if (FLOT.unido) delete FLOT.upos; else delete FLOT.pos[g.closest('.mzp').dataset.p]; flotGuarda(); flotPon(); }); // doble clic en la barra: vuelve a su lugar
    addEventListener('resize', () => { try { flotPon(); } catch (er) {} }); }
  let LUD = -60; function mzLoud() { const el = $('mzlu'); if (!el || !an || !playing) { if (el) el.textContent = '—'; return; } const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; const db = 10 * Math.log10(e / d.length + 1e-9); LUD = LUD + (db - LUD) * .25; el.textContent = Math.round(LUD) + ' dB'; const w = Math.max(0, Math.min(1, (LUD + 30) / 30)); const bar = el.parentNode.querySelector('i'); bar.style.width = Math.round(w * 100) + '%'; bar.classList.toggle('alto', LUD > -6); }
  function cabEncuadre() { const bs = [mzBar('a'), mzBar('b')].filter(Boolean); if (!bs.length) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of bs) { x0 = Math.min(x0, b.x - b.r); y0 = Math.min(y0, b.y - b.r - 30); x1 = Math.max(x1, b.x + b.r); y1 = Math.max(y1, b.y + b.r); } const s = Math.min(RW / (x1 - x0 + 160), (RH * .62) / (y1 - y0 + 120)); navIr((x0 + x1) / 2, (y0 + y1) / 2 + (y1 - y0) * .25, Math.max(Sfit * .5, Math.min(s, Sfit * 4))); }
  function paintMz() { const p = $('mz'); if (!p || !p.classList.contains('on')) return; mzLugar(); const falta = playing ? 8 - (MZ.bar % 8) : 0;
    for (const k of ['a', 'b']) { const b = mzBar(k), d = MZ.d[k], el = p.querySelector('.mzd[data-k=' + k + ']'); el.querySelector('.mzn').textContent = b ? bNombre(b) + (MZB[k] ? ' ▴' : ' ▾') : 'CARGAR CANCIÓN ▾'; el.classList.toggle('vacio', !b); mzInfo(el, b); mzLista(el, k); el.style.setProperty('--c', b ? COLS[b.c] : 'var(--mute)');
      el.querySelectorAll('[data-q]').forEach((x) => { const i = +x.dataset.q, auto = i === 0 && MZ.ayuda && d.eq[0] && k === mzDebil() && mzChoque(); x.classList.toggle('off', !d.eq[i] || auto); x.classList.toggle('auto', !!auto); });
      const fl = el.querySelector('[data-fl]'); if (document.activeElement !== fl) fl.value = Math.round(d.fl * 100); const vo = el.querySelector('[data-vol]'); if (document.activeElement !== vo) vo.value = Math.round(bVol(b) * 100); const ec = el.querySelector('[data-eco]'); if (document.activeElement !== ec) ec.value = Math.round(bEco(b) * 100);
      const g = b ? (k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf)) : 0; el.querySelector('.mzv i').style.width = Math.round(g * 100) + '%';
      el.querySelector('.mzw').textContent = MZ[k] && LOOPZ[MZ[k]] !== undefined && !MZ.esp[k] ? '⟳ LOOP ' + (LOOPZ[MZ[k]] + 1) + ' · ' + ((escArr(MZ[k])[LOOPZ[MZ[k]]] || {}).n || '') : MZ.esp[k] ? 'ENTRA EN ' + falta + (falta === 1 ? ' COMPÁS' : ' COMPASES') : !b ? 'vacío · toca el nombre de un barrio' : (MZ.xf < .5) === (k === 'a') ? 'MANDA' : ''; el.classList.toggle('esp', !!MZ.esp[k]); el.querySelector('.mzq').classList.toggle('on', CUE.modo !== 'no' && !!CUE.on[k]); { const z = MZ[k], ar = z ? escArr(z) : [], mx = Math.max(1, ...ar.map((q) => (q ? q.F.length : 0))), vivo = z && z === focoZ() && CAD && playing; el.querySelectorAll('[data-e]').forEach((x) => { const i = +x.dataset.e, q = ar[i]; x.classList.toggle('full', !!q); x.classList.toggle('now', z && ESCN[z] === i); x.classList.toggle('pend', z && ESCP[z] === i); x.style.flexGrow = q ? (q.len || CAD || 16) : 3; x.style.setProperty('--e', q ? (q.F.length / mx).toFixed(2) : 0); x.style.setProperty('--p', vivo && ESCN[z] === i && LOOPZ[z] === undefined ? ARRP.toFixed(3) : 0); x.classList.toggle('loop', z && LOOPZ[z] === i); x.dataset.l = z && LOOPZ[z] === i ? '⟳' : ''; const t = q ? (i + 1) + ' · ' + (q.n || 'ESCENA') + ' · ' + (q.len || CAD || 16) + ' compases' : 'escena ' + (i + 1) + ' vacía'; if (x.title !== t) x.title = t; }); } }
    const xf = $('mzxf'); if (document.activeElement !== xf) xf.value = Math.round(MZ.xf * 100);
    const tg = MZ.bpm || bpmMeta(); $('mzbpm').textContent = (Math.abs(BR.bpm - Math.round(BR.bpm)) > .05 ? BR.bpm.toFixed(1) : Math.round(BR.bpm)) + (Math.abs(tg - BR.bpm) > .05 ? ' → ' + Math.round(tg) : '') + ' BPM';
    $('mzay').classList.toggle('on', MZ.ayuda); { const fn = $('mzfn'); if (fn) { const fb = playing ? 8 - (MZ.bar % 8) : 0; fn.textContent = playing ? String(fb) : ''; fn.classList.toggle('uno', playing && fb === 8); } } mzLoud(); { const r = mzReco(), sb = $('mzsig'); if (sb) { const sg = r ? r.b.id + r.k + r.ya : ''; if (sb.dataset.sg !== sg) { sb.dataset.sg = sg; sb.innerHTML = r ? '<em>' + (r.ya ? 'SIGUE' : 'DESPUÉS') + '</em><i style="background:' + camelot(r.b).col + '">' + camelot(r.b).code + '</i><b></b><span>' + setDatos(r.b).bpm + (r.ya ? ' ▸ ' + r.k.toUpperCase() : '') + '</span>' : '<em>SIGUE</em><span>no hay otra canción</span>'; if (r) sb.querySelector('b').textContent = bNombre(r.b); sb.disabled = !r || !r.ya; sb.title = r && !r.ya ? 'cuando pases el crossfader, se carga en el deck que quedó libre' : ''; } } } try { cpPinta(); } catch (e) {} { const hb = $('mzhpb'); if (hb) { hb.textContent = 'AUDÍFONOS: ' + cueNombre() + ' ▾'; p.querySelector('.mzhp').classList.toggle('sin', CUE.modo === 'no'); const hm = $('mzhpm'); if (document.activeElement !== hm) hm.value = Math.round(CUE.mix * 100); } } if (MIDI.learn || !playing) $('mzf').textContent = MIDI.learn ? midiTexto() : 'dale PLAY'; else { const fb = MZ.bar % 8, k2 = 'f' + fb; if ($('mzf').dataset.k !== k2) { $('mzf').dataset.k = k2; $('mzf').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<i class="' + (i === 0 ? 'f1 ' : '') + (i <= fb ? 'on' : '') + '"></i>').join(''); } } paintMidi(); }
  { const p = document.createElement('div'); p.id = 'mz'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Mezcla');
    const deck = (k) => '<div class="mzd mzp" data-k="' + k + '" data-p="' + k + '"><div class="mzgr"><span>⠿ DECK ' + k.toUpperCase() + '</span><button class="mzmin" aria-label="Achicar el deck ' + k + '">–</button></div><button class="mzn" data-k="' + k + '"></button><div class="mzi"></div><div class="mzb" role="listbox" aria-label="Canciones para el deck ' + k + '"></div><div class="mzv"><i></i></div><div class="mzc"><button data-q="0">GRAVES</button><button data-q="1">MEDIOS</button><button data-q="2">AGUDOS</button></div><div class="mze">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<button data-e="' + i + '" aria-label="Escena ' + (i + 1) + ' del deck ' + k + '">' + (i + 1) + '</button>').join('') + '</div><div class="mzr"><button class="mzq" aria-label="Escuchar el deck ' + k + ' en audífonos"><svg width="22" height="18" viewBox="0 0 30 26" aria-hidden="true"><path d="M5 14 V4 H25 V14" fill="none" stroke="currentColor" stroke-width="2"></path><rect x="2" y="13" width="7" height="11" fill="currentColor"></rect><rect x="21" y="13" width="7" height="11" fill="currentColor"></rect></svg></button><button class="mzs">SIGUIENTE ▸</button></div><label>FILTRO<input type="range" min="-100" max="100" value="0" data-fl aria-label="Filtro ' + k + '"></label><label>VOL<input type="range" min="0" max="150" value="100" data-vol aria-label="Volumen ' + k + '"></label><label>ECO<input type="range" min="0" max="100" value="0" data-eco aria-label="Eco ' + k + '"></label><div class="mzw"></div></div>';
    p.innerHTML = '<div class="mzg">' + deck('a') + deck('b') + '</div><div class="mzmx mzp" data-p="x"><div class="mzgr"><span>⠿ MEZCLA</span><button class="mzun" aria-label="Unir o separar los paneles" title="unir A · mezcla · B en una consola, o separarlos">⧉</button><button class="mzmin" aria-label="Achicar la mezcla">–</button></div><div class="mzh"><button id="mzx">← ESTUDIO</button><span id="mzf"></span><b id="mzfn" title="compases para el próximo 1 de la frase"></b><button id="mzmi" aria-label="MiniLab u otro control MIDI">MIDI</button><button id="mzay" aria-label="Ayuda: graves que no chocan, volumen parejo, tempo y tono">AYUDA</button></div><div class="mzlu" title="volumen de la sala: la franja es la zona buena"><span>SALA</span><div><i></i><u></u></div><b id="mzlu">—</b></div><div class="mzk">teclas · 1 2 3 cortes A · 7 8 9 cortes B · ← → crossfader</div><div class="mzm"><span>A</span><input id="mzxf" type="range" min="0" max="100" value="0" aria-label="Crossfader"><span>B</span></div><div class="mzcp" id="mzcp"><span class="cpb" id="cpb"></span><span class="cpc" id="cpc"></span><span class="cpi" id="cpi"></span><button id="mzcpm">CAPAS</button><button id="mzcpb">MEZCLAR ▸</button><button id="mzcad">CADENA</button></div><div class="mzt"><button id="mzm1" aria-label="Tempo menos">−</button><span id="mzbpm"></span><button id="mzp1" aria-label="Tempo más">+</button></div><div class="mzhp"><button id="mzhpb">AUDÍFONOS: NO ▾</button><span>PRE</span><input id="mzhpm" type="range" min="0" max="100" value="0" aria-label="Audífonos: pre-escucha o sala"><span>SALA</span></div><div class="mzl"></div><button id="mzsig" class="mzsg"></button></div>';
    $('stage').append(p);
    $('mzx').addEventListener('click', () => vista('estudio')); $('mzay').addEventListener('click', () => { MZ.ayuda = !MZ.ayuda; mzGuarda(); MZ.dom = null; liveParams(); paintMz(); toast('AYUDA', MZ.ayuda ? 'graves que no chocan, volumen parejo, tempo y tono de la que manda' : 'apagada: todo a mano', 1); });
    $('mzxf').addEventListener('input', (e) => { if (CP.on) cpParar('a mano'); MZ.xf = +e.target.value / 100; mzGuarda(); liveParams(); paintMz(); }); $('mzm1').addEventListener('click', () => mzTempo(-1)); $('mzp1').addEventListener('click', () => mzTempo(1));
    const lista = p.querySelector('.mzl');
    p.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; const dk = x.closest('.mzd'); if (x.dataset.q && dk) { const d = MZ.d[dk.dataset.k]; d.eq[+x.dataset.q] = d.eq[+x.dataset.q] ? 0 : 1; liveParams(); paintMz(); }
      else if (x.classList.contains('mzn')) { const k = x.dataset.k; MZB[k] = !MZB[k]; paintMz(); } else if (x.dataset.load && dk) { MZB[dk.dataset.k] = false; mzCarga(dk.dataset.k, x.dataset.load); } else if (x.classList.contains('mzun')) { FLOT.unido = !FLOT.unido; flotGuarda(); flotPon(); toast(FLOT.unido ? 'UNIDOS' : 'SEPARADOS', FLOT.unido ? 'A · mezcla · B se mueven juntos: arrastra cualquier barra' : 'cada panel va por su lado · se pegan si los acercas', 1); } else if (x.classList.contains('mzmin')) { const pn = x.closest('.mzp'); pn.classList.toggle('min'); FLOT.min[pn.dataset.p] = pn.classList.contains('min'); flotGuarda(); } else if (x.id === 'mzsig') { const r = mzReco(); if (r && r.ya) { MZB[r.k] = false; mzCarga(r.k, r.b.id); } } else if (x.classList.contains('mzs') && dk) mzSig(dk.dataset.k); else if (x.classList.contains('mzq') && dk) { if (CUE.modo === 'no') { cueMenu(); toast('AUDÍFONOS', 'primero elige cómo escuchas', 1); } else { CUE.on[dk.dataset.k] = !CUE.on[dk.dataset.k]; liveParams(); paintMz(); } } else if (x.id === 'mzhpb') cueMenu(); else if (x.dataset.cm !== undefined) { lista.classList.remove('on'); cueModo(x.dataset.cm); } else if (x.dataset.e !== undefined && dk) { const z = MZ[dk.dataset.k]; if (z) { const i = +x.dataset.e; if (escArr(z)[i]) { if (LOOPZ[z] === i) { delete LOOPZ[z]; toast('LOOP', 'suelto · ' + bNombre(mzBar(dk.dataset.k)) + ' sigue su arreglo', 1); } else { LOOPZ[z] = i; if (ESCN[z] !== i && ESCP[z] !== i) escTap(i, z); toast('⟳ LOOP ' + (i + 1), (escArr(z)[i].n || 'sección') + ' se repite · tócala otra vez para soltarla', 1); } paintMz(); } else toast('ESCENA ' + (+x.dataset.e + 1), 'vacía · guárdala en CREAR, dentro de ' + bNombre(mzBar(dk.dataset.k)), 1); } } });
    p.addEventListener('input', (e) => { const i = e.target, dk = i.closest('.mzd'); if (!dk) return; const k = dk.dataset.k, b = mzBar(k); if (i.dataset.fl !== undefined) { const v = +i.value / 100; MZ.d[k].fl = Math.abs(v) < .04 ? 0 : v; } else if (i.dataset.vol !== undefined && b) { b.vol = +i.value / 100; barGuarda(); } else if (i.dataset.eco !== undefined && b) { b.eco = +i.value / 100; barGuarda(); } liveParams(); paintMz(); });
    p.addEventListener('dblclick', (e) => { const i = e.target; if (i.dataset && i.dataset.fl !== undefined) { const k = i.closest('.mzd').dataset.k; MZ.d[k].fl = 0; liveParams(); paintMz(); } }); // doble toque: filtro al centro
    const ub = document.createElement('button'); ub.id = 'usob'; ub.style.display = 'none'; ub.addEventListener('click', () => mzModo(MODO === 'tocar' ? 'crear' : 'tocar')); document.body.append(ub);
    const seg = document.createElement('div'); seg.id = 'uso'; seg.setAttribute('role', 'tablist'); seg.innerHTML = '<button data-u="estudio" role="tab" title="crear canciones: figuras, sonidos, pasos, escenas">ESTUDIO</button><button data-u="set" role="tab" title="tus canciones como set: rueda Camelot, orden y energía">SET</button><button data-u="cabina" role="tab" title="tocar en vivo: decks, mezcla y copiloto">CABINA</button>'; $('menu').before(seg); seg.addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) vista(x.dataset.u); });
    pintaSeg = () => { seg.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x.dataset.u === VISTA); x.setAttribute('aria-selected', x.dataset.u === VISTA); }); const app = document.querySelector('.app'); app.classList.toggle('vset', VISTA === 'set'); ENSET = VISTA === 'set'; app.classList.toggle('vest', VISTA === 'estudio'); }; pintaSeg(); const mzModo0 = mzModo; mzModo = (m) => { mzModo0(m); if (MODO === 'tocar') VISTA = 'cabina'; else if (VISTA === 'cabina') VISTA = 'estudio'; vistaGuarda(); pintaSeg(); };
    setInterval(mzTick, 250); setTimeout(() => { if (MODO === 'tocar') { if (BAR.length) mzModo('tocar'); else MODO = 'crear'; } if (VISTA === 'cabina' && MODO !== 'tocar') VISTA = 'estudio'; vista(VISTA, true); }, 0); }

  /* ---------- SET: tus canciones como sellos. + crea una canción con base en un toque ---------- */
  const QUINTA = (k) => ((((k | 0) * 7) % 12) + 12) % 12; // tono → lugar en el círculo de quintas
  function bEnergia(b) { const fs = F.filter((f) => !f.in && !f.mu && barrioDe(f) === b); if (!fs.length) return 0; let e = 0; for (const f of fs) e += MIX[f.ty] * Math.pow(f.vol, 1.5); return Math.max(1, Math.min(5, Math.round(e * 1.6))); }
  function camVuela(b) { if (!b) return; const s0 = { x: CAM.x, y: CAM.y, s: S }, s1 = { x: b.x, y: b.y, s: Math.max(Sfit, Math.min(Math.max(Sfit * 4, 2.5), Math.min(RW, RH) * .82 / (2 * b.r))) }, t0 = performance.now();
    const paso = () => { const u = Math.min(1, (performance.now() - t0) / 380), e = 1 - Math.pow(1 - u, 4); CAM.fit = false; CAM.x = s0.x + (s1.x - s0.x) * e; CAM.y = s0.y + (s1.y - s0.y) * e; CAM.s = s0.s + (s1.s - s0.s) * e; camAplica(); camCambio(); if (u < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  function setLugar(r) { const W0 = W, H0 = H; for (let paso = 0; paso < 2; paso++) { const pad = r + 8, step = r * 2.3; for (let y = pad; y <= H - pad; y += step) for (let x = pad; x <= W - pad; x += step) { if (BAR.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + r + 12) && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < r; })) return [x, y]; } if (!paso && MAPA && W0 * 2 <= 5000) { mapaAgranda(); } else break; } return null; }
  function setNueva(su, op) { op = op || {}; if (BAR.length >= MAXB) return toast('SET', 'máximo ' + MAXB + ' canciones', 1); const rs = BAR.map((q) => q.r).sort((x, y) => x - y), r = rs.length ? rs[rs.length >> 1] : Math.round(Math.min(W, H) * .16), pos0 = setLugar(r); let pos = pos0; for (let i = 0; !pos && i < 2; i++) { try { mapaAgranda(); } catch (e) {} pos = setLugar(r); } if (!pos) return toast('SET', 'no hay lugar: agranda el mapa', 1); // del mismo tamaño que las demás; si no cabe, el mapa crece solo
    const cs = Object.keys(BARN), c = cs.find((q) => !BAR.some((b) => b.c === q)) || cs[BAR.length % cs.length], b = { id: 'b' + Date.now().toString(36), x: pos[0], y: pos[1], r, c, a: .7, n: op.n || 'CANCIÓN ' + (BAR.length + 1), su: SUELOS[su] ? su : (BR.pend || BR.su), key: typeof op.key === 'number' ? op.key : BR.keyPend !== null ? BR.keyPend : BR.key, maj: typeof op.maj === 'boolean' ? op.maj : BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 }; if (bpmCan(op)) b.bpm = Math.round(op.bpm * 10) / 10;
    histPush(); if (op.en >= 0) BAR.splice(op.en, 0, b); else BAR.push(b); barGuarda(); BCAM = undefined; if (SUELOS[su]) setSuelo(su); camVuela(b);
    setTimeout(() => { BCAM = b; tonoKey(b.key); tonoModo(b.maj); if (su !== 'vacia') for (const ty of op.figs || ['kick', 'bajo', 'hat']) add(ty); sel.clear(); barrioAplica(); save(); after(); paintSet(true); if (!op.n) setNombre(b.id); }, 420); return b; }
  /* ARMAR ESCENAS: lo que hay en la canción es el drop; de ahí salen intro, groove, subida, break y salida quitando familias */
  let ARMQ = 0;
  function escArmar(z) { if (z === undefined) z = focoZ(); const b = z && BAR.find((q) => q.id === z); if (!b) { toast('ESCENAS', 'entra a una canción primero', 1); return false; }
    const fs = F.filter((f) => enZ(f, z) && !f.mu); if (fs.length < 3) { toast('ESCENAS', 'pon al menos 3 figuras: kick, algo de percusión y una melodía', 1); return false; }
    if (escArr(z).some(Boolean) && Date.now() - ARMQ > 4000) { ARMQ = Date.now(); toast('ESCENAS', 'ya tiene escenas · toca otra vez para reemplazarlas', 1); return false; } ARMQ = 0;
    const fam = (f) => famF(f), per = fs.filter((f) => fam(f) === 'per'), q = (fn) => fs.filter(fn), RIS = new Set(['ruido', 'riser', 'bajada', 'shepard']), drop = fs.filter((f) => !RIS.has(f.ty)), pocos = per.slice(0, Math.max(1, Math.ceil(per.length / 2)));
    const ps = [q((f) => fam(f) === 'kick' || pocos.includes(f)), q((f) => ['kick', 'per', 'baj'].includes(fam(f)) && f.ty !== 'impacto'), q((f) => fam(f) !== 'baj' && f.ty !== 'impacto'), drop, drop.filter((f) => f !== pocos[0] || per.length < 2), q((f) => ['aco', 'mel', 'otro'].includes(fam(f)) && f.ty !== 'impacto').concat(pocos.slice(0, 1)), drop, q((f) => fam(f) === 'kick' || fam(f) === 'per')];
    const todo = escSnap(z), idx = F.filter((f) => enZ(f, z)); ESCZ[z] = ps.map((lst, i) => ({ mo: todo.mo, su: todo.su, z, n: ESCNOM[i], len: ESCLEN[i], D: [], F: todo.F.filter((x, k) => lst.includes(idx[k])) })).map((s) => (s.F.length ? s : null));
    escGuarda(); ESCN[z] = 3; escFoco(); paintEsc(); toast('ESCENAS', '8 partes armadas desde lo que hay · ▶ ARREGLO las pasa solas', 1); return true; }
  /* ESTUDIO en la compu: si no hay figura elegida, el panel de la derecha muestra la canción */
  function paintCanc() { const ins = $('insp'); if (!ins) return; let p = $('cancp'); if (!p) { p = document.createElement('div'); p.id = 'cancp'; ins.prepend(p); p.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; const c = x.dataset.c, b = barrioCam();
        if (c === 'gen') $('sub').click(); else if (c === 'ton') { const t = $('ton'); if (t) t.click(); } else if (c === 'edi' && b) { BSEL = b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); } else if (c === 'arm') escArmar(); else if (c === 'arr') cadTap(); else if (c === 'rx') rxPon(); else if (c === 'nue') { SETG = true; paintSet(true); } }); }
    const b = barrioCam(), z = b ? b.id : '', n = F.filter((f) => !f.in && (BAR.length ? zonaId(barrioDe(f)) : '') === z).length, rs = b ? RXS[b.id] : undefined, sg = [z, b && b.n, b && b.key, b && b.maj, b && b.su, n, CAD, RX.on, rs, b ? bEnergia(b) : 0, escArr(z).filter(Boolean).length].join('|'); if (p.dataset.sg === sg) return; p.dataset.sg = sg;
    if (!b) { p.innerHTML = '<div class="cpt">FUERA DE LAS CANCIONES</div><p>Entra a una canción del set o crea una nueva.</p><button data-c="nue">＋ NUEVA CANCIÓN</button>'; return; }
    const cm = camelot(b), d = setDatos(b), ne = escArr(z).filter(Boolean).length, dur = escArr(z).reduce((a, q) => a + (q ? q.len || CAD || 16 : 0), 0);
    p.innerHTML = '<div class="cpt"><b></b><button data-c="edi" aria-label="Editar la canción">EDITAR</button></div><div class="cpd"><i style="background:' + cm.col + '">' + cm.code + '</i><button data-c="ton">' + NOMBRES[pcDe(b.key)] + (b.maj ? ' mayor' : ' menor') + ' ▾</button><button data-c="gen">' + (SUELOS[b.su] ? SUELOS[b.su].n : '') + ' · ' + d.bpm + ' ▾</button></div>'
      + '<div class="cpr"><span>ENERGÍA</span><span class="cpe">' + [1, 2, 3, 4, 5].map((k) => '<i class="' + (k <= d.e ? 'on' : '') + '" style="height:' + (k * 3 + 3) + 'px"></i>').join('') + '</span><span>FIGURAS</span><b>' + n + '/' + MAXF + '</b></div>'
      + '<div class="cps">ESCENAS · ' + ne + '/8' + (dur ? ' · ' + dur + ' COMPASES ≈ ' + Math.round(dur * 4 * 60 / d.bpm / 6) / 10 + ' MIN' : '') + '</div><div class="cpb"><button data-c="arm">ARMAR ESCENAS</button><button data-c="arr" class="' + (CAD ? 'on' : '') + '">' + (CAD ? '▶ ARREGLO' : 'ARREGLO') + '</button></div>'
      + '<div class="cps">SALUD</div><div class="cpb"><button data-c="rx" class="' + (RX.on ? 'on' : '') + '">' + (RX.on ? '◉ RADIOGRAFÍA' : '○ RADIOGRAFÍA') + '</button><span class="cph ' + (rs === undefined ? '' : rs ? 'x' : 'ok') + '">' + (rs === undefined ? 'sin medir' : rs ? rs + ' por revisar' : 'limpia') + '</span></div>'
      + '<p class="cpg" id="gst"></p><p class="cpa">toca una figura para ver sus pasos, sonido y color · todo se guarda solo</p>';
    p.querySelector('.cpt b').textContent = bNombre(b); paintGuardado(); }
  function paintGuardado() { const el = $('gst'); if (!el) return; const s = Math.round((Date.now() - GUARD_ST.t) / 1000), d = LDB && LUID ? (LDB.nube ? 'en la nube' : 'en tu cuenta') : 'en este navegador'; el.textContent = GUARD_ST.t ? '✓ GUARDADO ' + (s < 3 ? 'ahora' : s < 60 ? 'hace ' + s + ' s' : 'hace ' + Math.round(s / 60) + ' min') + ' · ' + d : ''; }
  setInterval(() => { try { paintGuardado(); } catch (e) {} }, 2000);
  /* SET: el lienzo visto como set. Rueda, orden de las canciones y curva de energía */
  let SETVU = null;
  function setEncuadre() { if (!BAR.length) return navTodo(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of BAR) { x0 = Math.min(x0, b.x - b.r); y0 = Math.min(y0, b.y - b.r - 70); x1 = Math.max(x1, b.x + b.r); y1 = Math.max(y1, b.y + b.r + 20); } const s = Math.min(RW / (x1 - x0 + 160), RH / (y1 - y0 + 160)); navIr((x0 + x1) / 2, (y0 + y1) / 2, Math.max(Sfit * .6, Math.min(s, Sfit * 4))); }
  function setVistaEntra() { const b = barrioCam(); SETVU = b ? b.id : null; setEncuadre(); paintSetP(); }
  function setVistaSale() { const b = BAR.find((q) => q.id === SETVU); if (b) camVuela(b); }
  function ordenDibuja() { if (VISTA !== 'set' || BAR.length < 2) return; g2.save(); for (let i = 0; i + 1 < BAR.length; i++) { const p = BAR[i], q = BAR[i + 1], ok = pasoBien(setDatos(p), setDatos(q)).every(Boolean), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ax = p.x + ux * (p.r + 14 / S), ay = p.y + uy * (p.r + 14 / S), bx = q.x - ux * (q.r + 14 / S), by = q.y - uy * (q.r + 14 / S); if (d < p.r + q.r + 30 / S) continue;
      g2.strokeStyle = ok ? INK : HOT; g2.fillStyle = g2.strokeStyle; g2.globalAlpha = .8; g2.lineWidth = 2 / S; g2.beginPath(); g2.moveTo(ax, ay); g2.lineTo(bx, by); g2.stroke(); const h = 9 / S; g2.beginPath(); g2.moveTo(bx, by); g2.lineTo(bx - ux * h - uy * h * .6, by - uy * h + ux * h * .6); g2.lineTo(bx - ux * h + uy * h * .6, by - uy * h - ux * h * .6); g2.closePath(); g2.fill(); }
    g2.globalAlpha = 1; g2.font = FONT.replace(/[\d.]+px/, (22 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle'; BAR.forEach((b, i) => { g2.fillStyle = BG; g2.fillRect(b.x - 18 / S, b.y - 18 / S, 36 / S, 36 / S); g2.strokeStyle = camelot(b).col; g2.lineWidth = 2 / S; g2.strokeRect(b.x - 18 / S, b.y - 18 / S, 36 / S, 36 / S); g2.fillStyle = INK; g2.fillText(String(i + 1), b.x, b.y + 1 / S); }); g2.restore(); }
  { let SD = null; const pos = (svg, e) => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 260; };
    document.addEventListener('pointerdown', (e) => { const r = e.target.closest && e.target.closest('#setp svg [data-i]'); if (!r) return; e.preventDefault(); const svg = r.ownerSVGElement; SD = { i: +r.dataset.i, svg, r, id: e.pointerId, x0: pos(svg, e), mv: false }; try { svg.setPointerCapture(e.pointerId); } catch (er) {} r.classList.add('arr'); });
    document.addEventListener('pointermove', (e) => { if (!SD || SD.id !== e.pointerId) return; const x = Math.max(9, Math.min(251, pos(SD.svg, e))); if (Math.abs(x - SD.x0) > 3) SD.mv = true; SD.r.setAttribute('x', x - 5); SD.x = x; });
    const fin = (e) => { if (!SD || SD.id !== e.pointerId) return; const d = SD; SD = null; d.r.classList.remove('arr'); if (!d.mv) { const b = BAR[d.i]; if (b) { SETVU = b.id; vista('estudio'); } return; } const n = BAR.length, j = Math.max(0, Math.min(n - 1, Math.round((d.x - 14) / ((260 - 28) / Math.max(1, n - 1))))); if (j !== d.i) { histPush(); const [b] = BAR.splice(d.i, 1); BAR.splice(j, 0, b); barGuarda(); save(); toast('ORDEN', bNombre(b) + ' pasa al ' + (j + 1) + '.º lugar', 1); } const p = $('setp'); if (p) p.dataset.sg = ''; paintSetP(); paintSet(true); };
    document.addEventListener('pointerup', fin); document.addEventListener('pointercancel', fin); }
  function paintSetP() { const ins = $('insp'); if (!ins) return; let p = $('setp'); if (!p) { p = document.createElement('div'); p.id = 'setp'; ins.prepend(p); p.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.o === 'rueda') { setRueda(); setTimeout(setEncuadre, 60); } else if (x.dataset.o) setOrdenar(x.dataset.o); else if (x.dataset.p !== undefined) setPuente(+x.dataset.p); paintSetP(); }); }
    if (VISTA !== 'set') return; const D = BAR.map(setDatos), sg = BAR.map((b, i) => b.id + D[i].a + D[i].maj + D[i].bpm + D[i].e).join() + (MAPA && MAPA.rueda); if (p.dataset.sg === sg) return; p.dataset.sg = sg;
    const flu = setFluidez(), w = 260, h = 96, n = BAR.length, X = (i) => (n < 2 ? w / 2 : 14 + i * (w - 28) / (n - 1)), Y = (e) => h - 14 - (e - 1) / 4 * (h - 30);
    const dur = BAR.reduce((a, b) => { const L = escArr(b.id).reduce((t, q) => t + (q ? q.len || CAD || 16 : 0), 0) || 128; return a + L * 4 * 60 / setDatos(b).bpm; }, 0);
    let svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" aria-label="Curva de energía del set"><path d="M14 ' + (h - 14) + ' H' + (w - 14) + '" stroke="#2a2a28" stroke-width="1"/>' + (n > 1 ? '<polyline fill="none" stroke="#efece4" stroke-width="1.5" points="' + D.map((d, i) => X(i) + ',' + Y(d.e)).join(' ') + '"/>' : '') + D.map((d, i) => '<rect data-i="' + i + '" x="' + (X(i) - 5) + '" y="' + (Y(d.e) - 5) + '" width="10" height="10" fill="' + camelot(BAR[i]).col + '"><title>' + bNombre(BAR[i]).replace(/[<&]/g, '') + ' · arrastra para cambiar el orden</title></rect><text x="' + X(i) + '" y="' + (h - 2) + '" fill="#8a877f" font-size="8" text-anchor="middle" font-family="Geist Mono, monospace">' + camelot(BAR[i]).code + '</text>').join('') + '</svg>';
    let tr = ''; for (let i = 1; i < n; i++) { const ok = pasoBien(D[i - 1], D[i]); tr += '<div class="spt"><span></span><span class="ok">' + ['TONO', 'TEMPO', 'ENERGÍA'].map((t, k) => '<i class="' + (ok[k] ? '' : 'x') + '" title="' + t + '"></i>').join('') + '</span>' + (!ok[0] || !ok[1] ? '<button data-p="' + (i - 1) + '">+ PUENTE</button>' : '') + '</div>'; }
    p.innerHTML = '<div class="cpt">SET · ' + n + (n === 1 ? ' CANCIÓN' : ' CANCIONES') + '</div><div class="spf"><b class="' + (flu !== null && flu < 60 ? 'x' : '') + '">' + (flu === null ? '—' : flu + '%') + '</b><span>FLUIDEZ<br>≈ ' + Math.round(dur / 60) + ' MIN</span></div><div class="cps">ENERGÍA</div>' + svg + '<div class="cps">ORDENAR</div><div class="cpb spo"><button data-o="ola">OLA ▁▃▇▃</button><button data-o="subir">SUBIR ▁▃▅▇</button><button data-o="meseta">MESETA ▃▇▇▇</button><button data-o="rueda">◎ RUEDA</button></div><div class="cps">TRANSICIONES</div><div class="sptl">' + tr + '</div><p class="cpa">toca una canción para entrar a crearla</p>';
    p.querySelectorAll('.spt').forEach((el, k) => { el.firstChild.textContent = bNombre(BAR[k]) + ' → ' + bNombre(BAR[k + 1]); }); }
  /* celular: una sola línea para cambiar de canción ◀ ▶ y + para crear otra; el set completo se ve en la compu */
  function paintSetCel(el, forzar) { el.classList.add('celp'); const cur = barrioCam(), i = cur ? BAR.indexOf(cur) : -1, sig = 'cel' + (cur ? cur.id + cur.n + cur.key + cur.maj + cur.su : '') + BAR.length + SETG;
    if (!forzar && el.dataset.sig === sig) return; el.dataset.sig = sig; el.textContent = '';
    const fila = document.createElement('div'); fila.className = 'cpil'; const mv = (d) => { if (!BAR.length) return; const j = i < 0 ? 0 : (i + d + BAR.length) % BAR.length; camVuela(BAR[j]); setTimeout(() => paintSet(true), 450); };
    const pv = document.createElement('button'); pv.className = 'cpv'; pv.textContent = '◀'; pv.setAttribute('aria-label', 'Canción anterior'); pv.disabled = BAR.length < 2 && !!cur; pv.addEventListener('click', () => mv(-1));
    const mid = document.createElement('button'); mid.className = 'cpm'; if (cur) { const cm = camelot(cur), d = setDatos(cur); mid.innerHTML = '<i style="background:' + cm.col + '">' + cm.code + '</i><b></b><span>' + d.bpm + '</span>'; mid.querySelector('b').textContent = bNombre(cur); mid.setAttribute('aria-label', 'Canción ' + bNombre(cur) + ': toca para ver sus datos'); mid.addEventListener('click', () => { BSEL = cur.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); }); }
    else { mid.innerHTML = '<b>' + (BAR.length ? 'FUERA DE LAS CANCIONES' : 'SIN CANCIONES') + '</b><span>' + (BAR.length ? BAR.length + ' ▸' : '') + '</span>'; mid.addEventListener('click', () => mv(0)); }
    const nx = document.createElement('button'); nx.className = 'cpv'; nx.textContent = '▶'; nx.setAttribute('aria-label', 'Canción siguiente'); nx.disabled = BAR.length < 2 && !!cur; nx.addEventListener('click', () => mv(1));
    const nu = document.createElement('button'); nu.className = 'cpn'; nu.textContent = '+'; nu.setAttribute('aria-label', 'Nueva canción'); nu.setAttribute('aria-expanded', SETG);
    fila.append(pv, mid, nx, nu); el.append(fila);
    const g = document.createElement('div'); g.className = 'scg'; for (const k of ['vacia', ...ASUELOS]) { const x = document.createElement('button'); x.textContent = k === 'vacia' ? 'VACÍA' : SUELOS[k].n; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; setNueva(k); }); g.append(x); } for (const k of Object.keys(DEMOS)) { const x = document.createElement('button'); x.className = 'demo'; x.textContent = '♫ ' + DEMOS[k].n + ' · ' + DEMOS[k].g; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; demoCrea(k); }); g.append(x); } pqBoton(g); g.classList.toggle('on', SETG); el.append(g);
    nu.addEventListener('click', () => { SETG = !SETG; paintSet(true); }); }
  function setNombre(id) { const card = document.querySelector('#set .sc[data-id="' + id + '"]'), b = BAR.find((q) => q.id === id); if (!card || !b) return; const nb = card.querySelector('b'), i = document.createElement('input'); i.value = b.n || ''; i.maxLength = 20; i.setAttribute('aria-label', 'Nombre de la canción'); nb.replaceWith(i); i.focus(); i.select();
    const fin = () => { b.n = (i.value.trim() || b.n || 'CANCIÓN').toUpperCase().slice(0, 20); barGuarda(); save(); paintSet(true); }; i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') i.blur(); }); i.addEventListener('blur', fin, { once: true }); i.addEventListener('click', (e) => e.stopPropagation()); }

  /* ---------- DOS CANCIONES DE CLUB: armadas a mano, nota por nota. Cada una trae 8 escenas (intro → salida) y la cadena las pasa cada 16 compases ---------- */
  // figura: [tipo, variante, tamaño, giro, volumen, x, y (fracción del radio), pasos ('|' separa vueltas), frase, efecto]
  const DEMOS = {
    berlin: { n: 'BERLÍN', g: 'TECHNO', su: 'techno', key: -4, maj: false, f: {
      k: ['ktechno', 13, 5, 0, .85, 0, .55, '0 4 8 12'],
      ru: ['krumble', 14, 5, 0, .45, -.3, .7, '2 6 10 14'],
      sb: ['sub', 16, 5, 0, .5, .3, .72, '3 7 11 15|3 7 11 14 15'],
      oh: ['tr909', 2, 5, 0, .66, .45, -.2, '2 6 10 14'],
      sh: ['shaker', 10, 5, 0, .4, .75, -.15, '0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15'],
      ch: ['tr909', 0, 5, 0, .5, .6, .05, '0 1 3 4 5 7 8 9 11 12 13 15|0 1 3 4 5 7 8 9 11 12 13 15|0 1 3 4 5 7 8 9 11 12 13 15|0 1 2 3 4 5 7 8 9 11 12 13 14 15', 4],
      rd: ['ride', 12, 5, 0, .4, .7, -.45, '0 2 4 6 8 10 12 14'],
      cl: ['palmada', 6, 5, 0, .62, -.1, .15, '4 12|4 12|4 12|4 12 14', 4],
      rm: ['rimshot', 9, 5, 0, .4, -.55, -.1, '3 10 13|3 7 10 13|3 10 13|3 10 11 14', 4],
      tm: ['claves', 10, 5, 0, .3, -.6, .3, '3 6 9 14|1 6 11 14', 2],
      ac: ['acido', 0, 5, 0, .62, .1, -.45, undefined, 1, 'pasaaltos'],
      st: ['stab', 3, 5, 0, .42, -.35, -.5, '3 11|3 11 14', 2, 'eco'],
      dr: ['drone', 3, 5, 0, .35, .05, .85],
      rs: ['ruido', 7, 5, 0, .5, -.2, -.75, '0', 4],
      im: ['impacto', 0, 5, 0, .6, .35, .35, '0|||||||', 8],
      vz: ['voz', 12, 5, 0, .3, .5, -.7, '7|||15', 4, 'eco'] },
      esc: ['k ch sh rm dr', 'k ru ch oh sh rd rm cl dr', 'k ru oh ch sh rd cl rm tm st rs', 'k ru oh ch sh rd cl rm tm ac st im', 'k ru oh ch sh rd cl rm tm ac st', 'dr st vz rs sh', 'k ru oh ch sh rd cl rm tm ac st im vz', 'k ru oh ch rd rm dr'] },
    melodico: { n: 'HORIZONTE', g: 'MELÓDICO', su: 'melodico', key: 3, maj: false, f: {
      k: ['khouse', 9, 5, 0, 1, 0, .55, '0 4 8 12'],
      bs: ['moog', 4, 5, 0, .62, -.25, .72, '2 3 6 7 10 11 14 15|2 3 6 7 10 11 13 14 15', 2],
      oh: ['tr909', 2, 5, 0, .6, .45, -.15, '2 6 10 14'],
      sh: ['shaker', 10, 5, 0, .44, .62, .1, '0 2 3 4 6 7 8 10 11 12 14 15|0 2 3 4 6 7 8 10 11 12 13 14 15', 2],
      rm: ['rimshot', 12, 5, 0, .34, -.7, -.05, '3 10 13|3 6 10 13|3 10 13|3 10 13 15', 4],
      cl: ['palmada', 5, 5, 0, .58, -.05, .2, '4 12'],
      sn: ['chasquido', 11, 5, 0, .32, -.6, .1, '7 10 15|3 7 13 15', 2],
      cg: ['bongo', 15, 5, 0, .34, -.55, -.25, '3 6 11 14|3 6 10 14', 2],
      ar: ['arpegiador', 7, 3, 0, .38, .3, -.4, '0 1 2 4 5 6 8 9 10'],
      pd: ['pad', 6, 5, 0, .42, -.3, -.55, '0'],
      ld: ['prophet', 5, 5, 0, .45, .05, -.7, '0 3 6 10 13|0 3 6 10|0 3 6 10 13|0 3 8 11 14', 4, 'eco'],
      bl: ['dx7', 5, 5, 0, .3, .62, -.5, '7 15', 1, 'sala'],
      cu: ['cuerdas', 7, 5, 0, .4, -.1, -.35, '0'],
      dr: ['drone', 0, 5, 0, .3, 0, .85],
      vc: ['vocoder', 6, 5, 0, .3, .25, -.8, '0|8', 2],
      rs: ['riser', 17, 5, 0, .45, -.45, .4, '0', 4],
      im: ['impacto', 6, 5, 0, .5, .4, .35, '0|||||||', 8],
      rd: ['ride', 12, 5, 0, .36, .72, .3, '0 2 4 6 8 10 12 14'] },
      esc: ['k oh sh sn cg rm', 'k bs oh sh cl sn cg rm rd', 'k bs oh sh cl sn rm ar pd rs rd', 'k bs oh sh cl sn rm ar pd ld im rd', 'k bs oh sh cl sn cg rm ar pd ld bl rd', 'cu bl rs dr sh', 'k bs oh sh cl sn cg rm ar pd ld bl rd im vc', 'k oh sh sn cg rm rd'] },
    neon: { n: 'NEÓN', g: 'TECH HOUSE', su: 'tech', key: -2, maj: false, f: {
      k: ['khouse', 6, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['moog', 0, 5, 0, .6, -.3, .72, '3 6 10 14|3 6 10 11 14', 2],
      oh: ['tr909', 2, 5, 0, .68, .45, -.15, '2 6 10 14'],
      ch: ['tr909', 0, 5, 0, .4, .62, .05, '0 1 3 4 5 7 8 9 11 12 13 15'],
      sh: ['shaker', 10, 5, 0, .44, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      cl: ['palmada', 5, 5, 0, .6, -.05, .18, '4 12|4 12|4 12|4 12 15', 4],
      cb: ['cencerro', 10, 5, 0, .26, -.6, .05, '3 11|3 7 11', 2],
      bg: ['bongo', 5, 5, 0, .32, -.6, -.3, '3 6 10 13|2 6 10 13 15', 2],
      og: ['organo', 8, 5, 0, .4, .2, -.55, '3 10|3 10 14|3 10|0 3 10', 4, 'pasaaltos'],
      vz: ['voz', 15, 5, 0, .32, .5, -.65, '7 14|7|7 14 15|7', 4, 'eco'],
      pd: ['pad', 11, 5, 0, .32, -.25, -.6, '0'],
      rd: ['ride', 12, 5, 0, .38, .72, .32, '0 2 4 6 8 10 12 14'],
      rs: ['riser', 2, 5, 0, .42, -.45, .42, '0', 4],
      im: ['impacto', 11, 5, 0, .42, .4, .38, '0|||||||', 8] },
      esc: ['k oh ch sh cb', 'k bs oh ch sh cl cb rd', 'k bs oh ch sh cl bg og rs rd', 'k bs oh ch sh cl cb bg og vz im rd', 'k bs oh ch sh cl cb bg og vz rd', 'pd og vz rs sh', 'k bs oh ch sh cl cb bg og vz rd im', 'k oh ch sh cb rd'] },
    raiz: { n: 'RAÍZ', g: 'AFRO HOUSE', su: 'afro', key: 5, maj: false, f: {
      k: ['khouse', 0, 5, 0, .9, 0, .55, '0 4 8 12'],
      sb: ['sub', 4, 5, 0, .5, -.3, .74, '0 7 10|0 3 7 10 13', 2],
      sh: ['shaker', 10, 5, 0, .46, .7, -.1, '0 2 3 4 6 7 8 10 11 12 14 15'],
      oh: ['tr909', 2, 5, 0, .64, .48, -.32, '2 6 10 14'],
      cg: ['conga', 6, 5, 0, .42, -.6, -.2, '3 6 10 14|2 6 9 14', 2],
      dj: ['djembe', 10, 5, 0, .36, -.55, .2, '7 15|5 7 13 15', 2],
      td: ['talkingdrum', 0, 5, 0, .3, -.15, -.62, '6 14|||3 6 11 14', 4],
      rm: ['rimshot', 9, 5, 0, .32, .6, .2, '3 10|3 6 10 13', 2],
      cl: ['palmada', 6, 5, 0, .5, .05, .2, '4 12'],
      kl: ['kalimba', 5, 5, 0, .36, .3, -.5, '0 3 6 8 11 14|0 3 6 10 12|0 3 6 8 11 14|0 2 6 9 12', 4],
      ma: ['marimba', 13, 5, 0, .3, .58, -.45, '2 5 9 13|1 5 9 12 14', 2],
      fl: ['flauta', 5, 5, 0, .32, -.35, -.75, '0|||8', 4, 'eco'],
      co: ['vozcoro', 5, 5, 0, .3, .2, -.8, '0||8|', 4],
      pd: ['pad', 4, 5, 0, .3, -.4, -.45, '0'],
      rs: ['riser', 6, 5, 0, .4, -.45, .45, '0', 4],
      im: ['impacto', 1, 5, 0, .45, .42, .4, '0|||||||', 8] },
      esc: ['k sh cg rm', 'k sb sh oh cg dj rm cl', 'k sb sh oh cg dj td rm kl rs', 'k sb sh oh cg dj rm cl kl ma im', 'k sb sh oh cg dj td rm cl kl ma fl', 'pd fl rs sh td', 'k sb sh oh cg dj td rm cl kl ma co im', 'k sh oh cg dj rm'] },
    grano: { n: 'GRANO', g: 'MINIMAL', su: 'groove', key: 0, maj: false, f: {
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
      esc: ['k tk rm cv', 'k bs tk oh rm cv sh', 'k bs tk rm cv gt cg sh', 'k bs tk oh rm cv gt cg st sh', 'k bs tk oh rm cv gt cg st vz sh', 'gt st dr cv sh', 'k bs tk oh rm cv gt cg st vz sh', 'k tk oh rm cv'] },
    madera: { n: 'MADERA', g: 'MINIMAL', su: 'groove', key: -5, maj: false, f: {
      k: ['kminimal', 16, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['dx7', 12, 5, 0, .5, -.3, .74, '2 3 6 10 11 14|2 6 7 10 14 15', 2, 'pasaaltos'],
      hh: ['hat', 1, 5, 0, .38, .62, .05, '1 2 5 6 9 10 13 14|1 2 5 6 9 10 13 14 15', 2],
      oh: ['hat', 9, 5, 0, .45, .45, -.25, '2 6 10 14'],
      bl: ['perc', 6, 3, 0, .38, -.55, -.1, '0 3 6 9|0 3 5 9', 2],
      bl2: ['perc', 7, 4, 0, .3, -.6, .3, '0 4 7 11'],
      cl: ['palmada', 5, 5, 0, .45, .05, .2, '4 12|4 12|4 12|4 11 12', 4],
      sh: ['shaker', 5, 5, 0, .42, .75, -.15, '0 2 3 4 6 7 8 10 11 12 14 15'],
      ac: ['acorde', 4, 5, 0, .34, -.3, -.55, '3 10|3|3 10|6 14', 4, 'eco'],
      bp: ['bleep', 9, 1, 0, .3, .35, -.6, '0 2 5'],
      vz: ['voz', 16, 5, 0, .28, .55, -.72, '11|||3 11', 4, 'eco'],
      to: ['tom', 15, 5, 0, .28, .62, .35, '7 15|5 7 13 15', 2] },
      esc: ['k hh bl bl2', 'k bs hh oh bl bl2 sh', 'k bs hh bl bl2 sh ac', 'k bs hh oh bl bl2 cl sh ac bp', 'k bs hh oh bl bl2 cl sh ac bp vz to', 'ac bp bl2 sh', 'k bs hh oh bl bl2 cl sh ac bp vz to', 'k hh oh bl bl2'] },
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
      esc: ['k tk rm gl', 'k sb tk oh rm gl sh', 'k sb tk rm gl gt sh st', 'k sb tk oh rm gl gt cb sh ac', 'k sb tk oh rm gl gt cb sh ac st vz', 'gt st gl sh', 'k sb tk oh rm gl gt cb sh ac st vz', 'k tk oh rm gl'] },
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
      to: ['tom', 15, 5, 0, .26, .62, .35, '11 14|6 11 14', 2] },
      esc: ['k tk rm gl', 'k bs tk oh rm gl sh', 'k bs tk rm gl mb sh pd', 'k bs tk oh rm gl mb cl sh vz', 'k bs tk oh rm gl mb cl sh vz pd', 'mb pd vz gl sh', 'k bs tk oh rm gl mb cl sh vz pd', 'k tk oh rm gl'] },
    chicle: { n: 'CHICLE', g: 'LO-FI HOUSE', su: 'lofi', key: -1, maj: false, f: {
      k: ['khouse', 0, 5, 0, .92, 0, .55, '0 4 8 12'],
      bs: ['sh101', 0, 5, 0, .5, -.3, .74, '2 3 6 10 11 14|2 6 7 10 13 14', 2],
      hh: ['hat', 1, 5, 0, .4, .62, .05, '2 3 6 7 10 11 14 15|2 6 7 10 11 14 15', 2],
      oh: ['hat', 9, 5, 0, .5, .45, -.2, '2 6 10 14'],
      cl: ['palmada', 6, 5, 0, .5, .05, .2, '4 12|4 12|4 12|4 12 15', 4],
      to: ['tom', 15, 3, 0, .3, -.6, .3, '3 7 10'],
      rh: ['rhodes', 9, 5, 0, .36, -.3, -.55, '0 3 10|0 3|0 3 10|0 6 10 13', 4, 'pasaaltos'],
      vz: ['vozji', 9, 5, 0, .28, .5, -.72, '7 14|||7', 4, 'eco'],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      bg: ['bongo', 10, 4, 0, .3, .66, .3, '1 4 8 11 13'],
      rs: ['riser', 4, 5, 0, .38, -.45, .45, '0', 4] },
      esc: ['k hh cl to', 'k bs hh oh cl to sh', 'k bs hh cl to rh sh rs', 'k bs hh oh cl to rh vz sh', 'k bs hh oh cl to rh vz sh bg', 'rh vz bg sh rs', 'k bs hh oh cl to rh vz sh bg', 'k hh oh cl to'] },
    hollywood: { n: 'HOLLYWOOD', g: 'LO-FI HOUSE', su: 'lofi', key: 6, maj: false, f: {
      k: ['khouse', 4, 5, 0, .9, 0, .55, '0 4 8 12|0 4 8 11 12', 2],
      bs: ['slap', 5, 5, 0, .44, -.3, .74, '3 6 10 14|3 6 9 10 14', 2],
      hh: ['hat', 6, 5, 0, .36, .62, .05, '1 2 5 6 9 10 13 14'],
      oh: ['hat', 10, 5, 0, .45, .45, -.2, '2 10|2 6 10 14', 2],
      sn: ['snarebreak', 10, 5, 0, .42, .05, .2, '4 12|4 12 15|4 12|4 7 12', 4],
      ky: ['organo', 13, 5, 0, .46, -.3, -.55, '3 6 11 14|3 11|3 6 11 14|3 6 9 14', 4],
      ft: ['funkgtr', 8, 5, 0, .4, .3, -.5, '2 6 10 14|2 6 10 13', 2, 'pasaaltos'],
      vz: ['vozscat', 12, 5, 0, .28, .55, -.72, '11|||3 11', 4, 'eco'],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      cv: ['claves', 10, 1, 0, .28, -.6, .3, '0 2 5'],
      pd: ['pad', 6, 5, 0, .26, -.35, -.62, '0'] },
      esc: ['k hh sn cv', 'k bs hh oh sn cv sh', 'k bs hh sn ky sh cv pd', 'k bs hh oh sn ky ft sh cv', 'k bs hh oh sn ky ft vz sh cv', 'ky pd vz sh cv', 'k bs hh oh sn ky ft vz sh cv', 'k hh oh sn cv'] },
    surco: { n: 'SURCO', g: 'MINIMAL', su: 'groove', key: 1, maj: false, f: {
      k: ['kminimal', 2, 5, 0, .95, 0, .55, '0 4 8 12'],
      sb: ['sub', 4, 5, 0, .44, -.3, .74, '3 6 11 14|3 7 11 14', 2],
      tk: ['hat', 7, 5, 0, .36, .62, .05, '0 2 3 5 6 8 10 11 13 14'],
      oh: ['hat', 9, 5, 0, .42, .45, -.22, '2 6 10 14'],
      p1: ['perc', 5, 4, 0, .34, -.55, -.1, '0 3 6 8 11 13'],
      p2: ['perc', 7, 3, 0, .3, -.62, .3, '1 4 6 9'],
      p3: ['perc', 19, 2, 0, .28, .3, -.4, '0 3 5 7'],
      gl: ['glitch', 5, 1, 0, .24, .55, .35, '2 5'],
      cb: ['cencerro', 10, 5, 0, .24, .68, .3, '7 15|3 7 15', 2],
      bp: ['bleep', 1, 5, 0, .3, .3, -.65, '6 14|6|6 11 14|6', 4, 'eco'],
      ac: ['acorde', 4, 5, 0, .44, -.32, -.5, '3 10|3|3 10|6 13', 4, 'eco'],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      dr: ['drone', 1, 5, 0, .2, .05, .85] },
      esc: ['k tk p1 p2', 'k sb tk oh p1 p2 sh', 'k sb tk p1 p2 p3 sh bp ac', 'k sb tk oh p1 p2 p3 gl cb sh ac', 'k sb tk oh p1 p2 p3 gl cb bp sh ac', 'p2 p3 bp dr gl ac', 'k sb tk oh p1 p2 p3 gl cb bp sh ac', 'k tk oh p1 p2'] },
    hongo: { n: 'HONGO', g: 'MINIMAL', su: 'groove', key: -4, maj: false, f: {
      k: ['kminimal', 11, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['moog', 4, 5, 0, .46, -.3, .74, '2 5 8 10 13|2 5 8 11 14', 2],
      hh: ['hat', 0, 5, 0, .38, .62, .05, '2 3 6 7 10 11 14 15'],
      oh: ['hat', 9, 5, 0, .44, .45, -.22, '2 6 10 14'],
      kl: ['kalimba', 13, 3, 0, .32, .3, -.45, '0 3 5 8 10'],
      cu: ['cuica', 0, 5, 0, .26, -.6, -.2, '7||15|7 14', 4],
      ma: ['marimba', 9, 4, 0, .28, -.6, .3, '0 4 7 10 13'],
      vz: ['vozscat', 8, 5, 0, .26, .55, -.72, '11||3 11|', 4, 'eco'],
      cl: ['chasquido', 10, 5, 0, .34, .05, .2, '4 12|4 12 14', 2],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      pd: ['pad', 11, 5, 0, .24, -.3, -.62, '0'] },
      esc: ['k hh ma cl', 'k bs hh oh ma cl sh', 'k bs hh ma kl cl sh pd', 'k bs hh oh ma kl cu cl sh', 'k bs hh oh ma kl cu vz cl sh', 'kl pd vz cu sh', 'k bs hh oh ma kl cu vz cl sh', 'k hh oh ma cl'] },
    terciopelo: { n: 'TERCIOPELO', g: 'TECH HOUSE', su: 'tech', key: 3, maj: false, f: {
      k: ['khouse', 6, 5, 0, .95, 0, .55, '0 4 8 12'],
      bs: ['moog', 0, 5, 0, .52, -.3, .74, '2 3 7 10 11 14|2 3 7 10 14 15', 2],
      hh: ['tr909', 0, 5, 0, .42, .62, .05, '0 1 3 4 5 7 8 9 11 12 13 15'],
      oh: ['tr909', 2, 5, 0, .6, .45, -.2, '2 6 10 14'],
      cl: ['tr909', 4, 5, 0, .5, .05, .2, '4 12|4 12|4 12|4 12 14', 4],
      sp: ['speak', 9, 5, 0, .34, .5, -.68, '0||8|', 4, 'eco'],
      rm: ['rimshot', 9, 5, 0, .34, -.55, -.1, '3 10 13|3 6 10 13', 2],
      sh: ['shaker', 10, 5, 0, .42, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      st: ['stab', 1, 5, 0, .3, -.3, -.55, '3 11|3|3 11|6 14', 4, 'pasaaltos'],
      cb: ['cencerro', 10, 5, 0, .24, .66, .3, '7 15'],
      rd: ['ride', 12, 5, 0, .34, .72, -.45, '0 2 4 6 8 10 12 14'],
      im: ['impacto', 11, 5, 0, .4, .4, .38, '0|||||||', 8] },
      esc: ['k hh rm sh', 'k bs hh oh rm sh cl', 'k bs hh cl rm sh st sp', 'k bs hh oh cl rm sh st sp im rd', 'k bs hh oh cl rm sh st sp cb rd', 'st sp sh cb', 'k bs hh oh cl rm sh st sp cb rd', 'k hh oh rm sh'] },
    acida: { n: 'ÁCIDA', g: 'ACID DISCO', su: 'electro', key: -2, maj: false, f: {
      k: ['kclasico', 5, 5, 0, .92, 0, .55, '0 4 8 12'],
      ac: ['acido', 0, 5, 0, .55, .1, -.45, undefined, 1, 'pasaaltos'],
      hh: ['tr909', 0, 5, 0, .42, .62, .05, '0 2 4 6 8 10 12 14'],
      oh: ['tr909', 2, 5, 0, .68, .45, -.2, '2 6 10 14'],
      cl: ['tr909', 4, 5, 0, .5, .05, .2, '4 12'],
      cb: ['cencerro', 10, 5, 0, .3, -.6, .3, '3 6 10 13|3 7 10 14', 2],
      ds: ['sub', 4, 5, 0, .46, -.3, .72, '2 6 10 14|2 6 9 10 14', 2],
      sr: ['cuerdas', 4, 5, 0, .3, -.3, -.6, '0|||8', 4],
      tb: ['tom', 15, 5, 0, .3, .62, .3, '13 15|11 13 15', 2],
      sh: ['shaker', 10, 5, 0, .4, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      vz: ['vozji', 13, 5, 0, .24, .5, -.72, '7|||', 4, 'eco'] },
      esc: ['k hh cl cb', 'k ds hh oh cl cb sh', 'k ds hh cl cb ac sh', 'k ds hh oh cl cb ac sh sr', 'k ds hh oh cl cb ac sh sr tb vz', 'ac sr vz cb sh', 'k ds hh oh cl cb ac sh sr tb vz', 'k hh oh cl cb'] },
    sombra: { n: 'SOMBRA', g: 'DARK DISCO', su: 'oscuro', key: 5, maj: false, f: {
      k: ['kclasico', 1, 5, 0, .92, 0, .55, '0 4 8 12'],
      sq: ['sh101', 12, 5, 0, .5, -.3, .74, '0 2 3 5 6 8 10 11 13 14|0 2 3 6 8 10 11 14', 2],
      ar: ['arpegiador', 16, 3, 0, .32, .3, -.45, '0 1 2 3 4 5 6 7 8 9 10 11'],
      hh: ['hat', 1, 5, 0, .38, .62, .05, '2 6 10 14'],
      oh: ['hat', 10, 5, 0, .42, .45, -.25, '2 10'],
      sn: ['palmada', 11, 5, 0, .44, .05, .2, '4 12|4 12|4 12|4 12 13 14 15', 4],
      cb: ['cencerro', 5, 5, 0, .26, -.6, .3, '3 7 11 15|3 7 11 14', 2],
      to: ['tom', 15, 5, 0, .28, -.55, -.1, '14|||10 12 14', 4, 'eco'],
      h2: ['tr909', 0, 5, 0, .46, .7, .2, '0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15'],
      vc: ['vocoder', 3, 5, 0, .28, -.3, -.62, '0|||8', 4],
      sh: ['shaker', 10, 5, 0, .38, .75, -.2, '0 2 3 4 6 7 8 10 11 12 14 15'],
      rs: ['riser', 6, 5, 0, .38, -.45, .45, '0', 4] },
      esc: ['k hh cb sh h2', 'k sq hh oh cb sh h2', 'k sq hh cb ar sh rs h2', 'k sq hh oh sn cb ar sh h2', 'k sq hh oh sn cb ar vc sh h2', 'ar vc to rs', 'k sq hh oh sn cb ar vc sh h2', 'k hh oh cb h2'] },
    freno: { n: 'FRENO', g: 'UK BREAKS', su: 'garage', key: 0, maj: false, f: {
      k: ['khouse', 1, 5, 0, .92, 0, .55, '0 10|0 7 10|0 10|0 6 10 13', 4],
      sn: ['snarebreak', 5, 5, 0, .46, .05, .2, '4 12|4 12 15|4 12|4 9 12', 4],
      gh: ['snarebreak', 13, 5, 0, .22, -.55, -.1, '7 14|3 7 11|7 14|7 10 14', 4],
      hh: ['hat', 1, 5, 0, .46, .62, .05, '0 2 4 6 8 10 12 14|0 2 3 6 8 10 11 14', 2],
      oh: ['hat', 9, 5, 0, .52, .45, -.22, '2 10|6 14', 2],
      sb: ['tr808', 17, 5, 0, .5, -.3, .74, '3 12 15|2 5 12', 2],
      st: ['stab', 3, 5, 0, .5, -.3, -.55, '3 11|3|3 11|6 13', 4, 'eco'],
      pd: ['pad', 1, 5, 0, .34, .3, -.62, '0'],
      sh: ['shaker', 10, 5, 0, .46, .75, -.2, '1 3 5 7 9 11 13 15'],
      cv: ['claves', 10, 1, 0, .3, .66, .3, '0 3 5'],
      vz: ['voz', 18, 5, 0, .26, .5, -.75, '0|||8', 4, 'eco'] },
      esc: ['k sn hh cv', 'k sn gh hh oh sb cv', 'k sn gh hh sb st pd', 'k sn gh hh oh sb st sh cv pd', 'k sn gh hh oh sb st sh cv vz pd', 'st pd vz sh', 'k sn gh hh oh sb st sh cv vz pd', 'k sn hh oh cv'] },
    madrugada: { n: 'MADRUGADA', g: 'HARD GROOVE', su: 'techno', key: -5, maj: false, f: {
      k: ['ktechno', 16, 5, 0, .9, 0, .55, '0 4 8 12'],
      ru: ['krumble', 15, 5, 0, .4, -.3, .7, '2 6 10 14'],
      hh: ['tr909', 0, 5, 0, .44, .62, .05, '0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15'],
      oh: ['tr909', 2, 5, 0, .62, .45, -.2, '2 6 10 14'],
      cl: ['tr909', 4, 5, 0, .5, .05, .2, '4 12|4 12|4 12|4 12 14 15', 4],
      rm: ['rimshot', 9, 5, 0, .36, -.55, -.1, '3 7 10 13|3 6 10 13 15', 2],
      su: ['super', 3, 5, 0, .42, .3, -.55, '3 11|3 6 11|3 11|3 11 14', 4, 'eco'],
      rd: ['ride', 12, 5, 0, .36, .72, -.45, '0 2 4 6 8 10 12 14'],
      cb: ['cencerro', 10, 4, 0, .22, -.62, .3, '0 3 7 11'],
      st: ['stab', 4, 5, 0, .44, -.3, -.5, '3 11|3 11 14', 2, 'eco'],
      vz: ['vozji', 1, 5, 0, .26, .55, -.72, '7|||15', 4, 'eco'],
      im: ['impacto', 11, 5, 0, .4, .4, .38, '0|||||||', 8],
      rs: ['riser', 2, 5, 0, .4, -.45, .45, '0', 4] },
      esc: ['k hh rm cl', 'k ru hh oh rm cl rd', 'k ru hh rm cl su rd rs', 'k ru hh oh rm cl su rd cb im st', 'k ru hh oh rm cl su rd cb vz st', 'su vz rs cb st', 'k ru hh oh rm cl su rd cb vz im st', 'k hh oh rm cl'] },
    brasa: { n: 'BRASA', g: 'AFRO DEEP', su: 'afro', key: 2, maj: false, f: {
      k: ['khouse', 2, 5, 0, .9, 0, .55, '0 4 8 12'],
      bs: ['sub', 4, 5, 0, .46, -.3, .74, '0 7 10|0 3 7 10 13', 2],
      cg: ['conga', 6, 5, 0, .4, -.6, -.2, '3 6 10 14|2 6 9 14', 2],
      dj: ['djembe', 10, 3, 0, .32, -.55, .22, '2 5 8 11'],
      ag: ['agogo', 5, 5, 0, .26, .66, .3, '0 3 6 10 12|0 3 6 9 12', 2],
      hh: ['shaker', 10, 5, 0, .5, .7, -.1, '0 2 3 4 6 7 8 10 11 12 14 15'],
      tk: ['hat', 7, 5, 0, .36, .6, .3, '0 1 3 4 6 8 9 11 12 14'],
      oh: ['tr909', 2, 5, 0, .62, .48, -.3, '2 6 10 14'],
      ma: ['marimba', 13, 5, 0, .3, .3, -.5, '0 3 6 8 11 14|0 3 6 10 12', 2],
      co: ['vozcoro', 5, 5, 0, .28, .2, -.8, '0||8|', 4],
      fl: ['flauta', 5, 5, 0, .28, -.35, -.75, '0|||8', 4, 'eco'],
      pd: ['pad', 4, 5, 0, .26, -.4, -.45, '0'] },
      esc: ['k cg hh ag tk', 'k bs cg dj hh oh ag tk', 'k bs cg dj hh ag ma pd tk', 'k bs cg dj hh oh ag ma co tk', 'k bs cg dj hh oh ag ma co fl tk', 'pd fl co hh', 'k bs cg dj hh oh ag ma co tk', 'k cg hh oh ag tk'] },
  };
  let DEMOK = Date.now() % 100000;
  const demoEd = (t0) => { let t = String(t0), al = 0, fin = 0; const mm = /^(E|EF|EN):/.exec(t); if (mm) { al = 1; fin = mm[1] === 'EF' ? 1 : mm[1] === 'EN' ? 2 : 0; t = t.slice(mm[0].length); } const rows = {}; t.split('|').forEach((r, v) => { const o = {}; for (const q of r.trim().split(/\s+/)) { if (q === '') continue; const [p, vv, nn, tt] = q.split('/'), k = +p; if (!(k >= 0 && k < 16)) continue; const d = pasoOk({ v: vv === undefined || vv === '' ? NaN : +vv, n: nn === undefined || nn === '' ? NaN : +nn, t: tt === undefined || tt === '' ? NaN : +tt }); o[k] = d || 1; } rows[v] = o; }); return Object.assign({ rows, all: true }, al ? { al: 1 } : {}, fin ? { fin } : {}); };
  function demoFig(b, q, nm) { const [ty, v, s, r, vol, fx0, fy0, pasos, fr, fx, smp] = q, rr = b.r * .7, o = { ty, v, s, r, vol, fx: fx || '', mu: false, col: null, fr: fr || 1, rx: +(fx0 * rr).toFixed(1), ry: +(fy0 * rr).toFixed(1) }; if (ty === 'tuvoz' && smpOk(smp)) o.smp = smp; o.k = nm ? 'd' + b.id.slice(-7) + '_' + nm : 'd' + q[0].slice(0, 6) + '_' + (DEMOK++).toString(36); /* la misma figura tiene la misma identidad en las 8 escenas */ o.x = c01((b.x + o.rx - A.x) / A.w); o.y = c01((b.y + o.ry - A.y) / A.h); if (pasos !== undefined && samp({ ty })) { const e = demoEd(pasos); const n = Object.keys(e.rows).length; o.fr = [1, 2, 4, 8].includes(n) ? n : o.fr; o.ed = e; } return o; }
  function demoCrea(k, en) { const d = DEMOS[k]; return d ? cancionCrea(d, en) : null; }
  function cancionCrea(d, en, msg) { if (BAR.length >= MAXB) { toast('SET', 'máximo ' + MAXB + ' canciones', 1); return null; }
    const b = setNueva(d.su, { n: d.n, key: d.key, maj: d.maj, figs: [], en, bpm: d.bpm }); if (!b) return null;
    setTimeout(() => histSuma(() => { const z = b.id, a = escArr(z); d.esc.forEach((lst, i) => { if (i > 7) return; const L = Array.isArray(d.len) && [4, 8, 16, 32].includes(d.len[i]) ? d.len[i] : ESCLEN[i], N = Array.isArray(d.nom) && typeof d.nom[i] === 'string' && d.nom[i].trim() ? d.nom[i].trim().toUpperCase().slice(0, 14) : ESCNOM[i]; a[i] = { mo: MOT, su: d.su, z, n: N, len: L, F: String(lst).split(/\s+/).filter((x) => d.f[x]).slice(0, MAXF).map((x) => demoFig(b, d.f[x], x)), D: [] }; }); escGuarda(); BCAM = b; escApply(0, z); CAD = 16; cadBar = -1; try { localStorage.setItem('lienzo-cadena', '16'); } catch (e) {} paintEsc(); paintSet(true); toast(d.n, msg || 'toca ▶ · intro → drop → salida, avanza sola', 1); }), 470);
    return b; }
  /* ---------- PAQUETES: una canción de un set + sus sonidos. Importar SIEMPRE agrega: no borra ni cambia lo que ya está (formato en PAQUETE.md) ---------- */
  const pqEs = (o) => !!(o && o.formato === 'lienzo-paquete' && o.cancion && o.cancion.f && typeof o.cancion.f === 'object' && Array.isArray(o.cancion.esc));
  function pqImportar(o, solo) { if (!pqEs(o)) { toast('IMPORTAR', 'ese archivo no es un paquete de canción', 1); return null; } if (!solo && BAR.length >= MAXB) { toast('SET', 'máximo ' + MAXB + ' canciones', 1); return null; }
    const c = o.cancion; let nuevos = 0, ya = 0, sin = 0;
    for (const q of Array.isArray(o.instrumentos) ? o.instrumentos : []) { if (!q || !smpOk(q.id) || typeof q.b !== 'string' || q.b.length >= 1200000) continue; if (SMPL.some((x) => x.id === q.id)) { ya++; continue; } if (SMPL.length >= MAXS) { sin++; continue; } SMPL.unshift(Object.assign({ id: q.id, n: String(q.n || 'SONIDO').toUpperCase().slice(0, 20), b: q.b, t: Date.now(), o: String(q.o || c.n || 'CANCIÓN').toUpperCase().slice(0, 30), k: q.k === 'compas' ? 'compas' : 'golpe', rol: String(q.rol || '').toLowerCase().slice(0, 10), bpm: (+q.bpm >= 60 && +q.bpm <= 200) ? +q.bpm : (+c.bpm >= 60 && +c.bpm <= 200 ? +c.bpm : 0), be: +q.bpm >= 60 && +q.bpm <= 200 ? 1 : 0, key: Number.isFinite(+q.key) && q.key !== null && q.key !== undefined ? +q.key : (Number.isFinite(+c.key) ? +c.key : null), maj: q.maj != null ? !!q.maj : !!c.maj, nb: [1, 2, 4, 8].includes(+q.nb) ? +q.nb : 0 }, q.c ? Object.assign({ c: 1, f0: Math.max(0, Math.min(4000, +q.f0 || 0)) }, q.r === 44100 ? { r: 44100 } : {}, q.s === 2 ? { s: 2 } : {}) : {})); nuevos++; }
    if (nuevos) { BANCOA = String(c.n || '').toUpperCase().slice(0, 30); smpGuarda(); paintSnd(); }
    if (solo) { toast('SONIDOS', nuevos ? nuevos + ' sonido' + (nuevos > 1 ? 's' : '') + ' de ' + String(c.n || 'la canción').toUpperCase() + ' en CANCIONES: tócalos con ▶ y sube con + LIENZO' : (ya ? 'ya tenías estos sonidos' : 'no trae sonidos'), 1); return nuevos; }
    const f = {}; for (const k of Object.keys(c.f)) { const q = c.f[k]; if (/^[a-z0-9]{1,8}$/i.test(k) && Array.isArray(q) && TY.includes(q[0]) && (q[0] !== 'tuvoz' || SMPL.some((x) => x.id === q[10]))) f[k] = q; }
    const d = { n: String(c.n || 'IMPORTADA').toUpperCase().slice(0, 20), su: SUELOS[c.su] ? c.su : 'minimal', key: TONOS.some((t) => t[1] === c.key) ? c.key : 0, maj: !!c.maj, bpm: +c.bpm || 0, f, esc: c.esc.slice(0, 8), nom: c.nom, len: c.len };
    const partes = ['agregada al set']; if (nuevos) partes.push(nuevos + ' sonido' + (nuevos > 1 ? 's' : '') + ' nuevo' + (nuevos > 1 ? 's' : '') + ' en MIS SONIDOS'); if (ya) partes.push(ya + ' ya estaba' + (ya > 1 ? 'n' : '')); if (sin) partes.push(sin + ' sin lugar: borra sonidos');
    return cancionCrea(d, undefined, partes.join(' · ')); }
  function pqArchivo(file, solo) { if (!file) return; toast('IMPORTAR', 'leyendo el paquete…', 1); file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { return toast('IMPORTAR', 'no se pudo leer ese archivo', 1); } if (pqEs(o)) { if (o.solo) { const r = pqImportar(o, true); if (r !== null && window.__bibAbre) window.__bibAbre('canciones'); return r; } return solo === null || solo === undefined ? pqPregunta(o) : pqImportar(o, solo); } if (o && Array.isArray(o.F)) return toast('IMPORTAR', 'ese es un lienzo completo: ábrelo desde MIS CANCIONES', 1); toast('IMPORTAR', 'ese archivo no es un paquete de canción', 1); }); }
  function pqPregunta(o) { const v = $('pqask'); if (v) v.remove(); const c = o.cancion, ns = (Array.isArray(o.instrumentos) ? o.instrumentos : []).filter((q) => q && typeof q.b === 'string').length, ne = c.esc.length;
    const w = document.createElement('div'); w.id = 'pqask'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Qué traer del paquete');
    w.innerHTML = '<div class="pqa"><span>IMPORTAR DEL TRADUCTOR</span><b></b><i></i><button data-v="s">SOLO SONIDOS</button><small>quedan en CANCIONES para escucharlos y elegir</small><button data-v="c">SONIDOS + CANCIÓN</button><small>además agrega la canción al set, sin borrar nada</small><button data-v="x" class="pqx">CANCELAR</button></div>';
    w.querySelector('b').textContent = String(c.n || 'CANCIÓN').toUpperCase(); w.querySelector('i').textContent = ns + ' sonidos · ' + ne + ' escenas';
    const fin = (vv) => { w.remove(); if (vv === 's') { if (pqImportar(o, true) !== null && window.__bibAbre) window.__bibAbre('canciones'); } else if (vv === 'c') pqImportar(o, false); };
    w.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) fin(b.dataset.v); else if (e.target === w) fin('x'); });
    w.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') fin('x'); });
    document.body.append(w); w.querySelector('button').focus(); }
  window.__pqPregunta = pqPregunta;
  let PQSOLO = false; function pqElegir(solo) { PQSOLO = solo; let i = $('pqfile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.id = 'pqfile'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i); i.addEventListener('change', () => { const f = i.files && i.files[0]; i.value = ''; pqArchivo(f, PQSOLO); }); } i.click(); }
  window.__pqSolo = () => pqElegir(true);
  const pqBoton = (g) => { const x = document.createElement('button'); x.className = 'demo'; x.textContent = '↓ IMPORTAR DEL TRADUCTOR'; x.title = 'trae un paquete del Traductor: eliges si solo sus sonidos o también la canción'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); pqElegir(null); }); g.prepend(x); };
  document.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  document.addEventListener('drop', (e) => { const fl = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!fl || !/\.json$/i.test(fl.name)) return; e.preventDefault(); pqArchivo(fl, null); });
  let SETG = false, SETO = false; // la fila de géneros de NUEVA CANCIÓN está abierta
  function paintSet(forzar) { const el = $('set'); if (!el) return; const app = document.querySelector('.app'), est = app.classList.contains('est'), bib = $('bib');
    if (est && bib) { if (el.parentNode !== bib) bib.prepend(el); } else if (el.parentNode !== app || el.previousElementSibling !== app.querySelector('header')) app.querySelector('header').after(el);
    if (app.classList.contains('cel')) return paintSetCel(el, forzar);
    el.classList.remove('celp'); const cur = MODO === 'tocar' ? null : barrioCam(); let sig = (cur ? cur.id : '') + MODO + VISTA + MZ.a + MZ.b + BAR.map((b) => b.id).join('');
    const datos = BAR.map((b) => { const k = typeof b.key === 'number' ? b.key : BR.key, e = bEnergia(b), sl = RXS[b.id]; sig += b.id + b.n + (b.su || '') + k + b.maj + e + sl; return { b, bpm: bpmCan(b) || (SUELOS[b.su] ? SUELOS[b.su].bpm : SU().bpm), q: QUINTA(k), maj: b.maj === true, e, sl }; });
    if (!forzar && el.dataset.sig === sig) return; el.dataset.sig = sig; el.textContent = '';
    const flu = setFluidez(), h = document.createElement('div'); h.className = 'seth'; h.innerHTML = '<span>SET · ' + BAR.length + (flu === null ? '' : '<b class="' + (flu < 60 ? 'x' : '') + '"> · FLUIDEZ ' + flu + '%</b>') + '</span>'; el.append(h);
    const ob = document.createElement('button'); ob.className = 'sco-b'; ob.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1 V11 M1 9 L3 11 L5 9 M9 11 V1 M7 3 L9 1 L11 3" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg><em>ORDENAR</em>'; ob.setAttribute('aria-label', 'Ordenar el set'); el.append(ob);
    const oo = document.createElement('div'); oo.className = 'scg sco'; for (const [k, t] of [['ola', 'OLA ▁▃▇▃'], ['subir', 'SUBIR ▁▃▅▇'], ['meseta', 'MESETA ▃▇▇▇'], ['rueda', '◎ RUEDA EN EL MAPA']]) { const x = document.createElement('button'); x.textContent = t; x.addEventListener('click', (e) => { e.stopPropagation(); SETO = false; oo.classList.remove('on'); if (k === 'rueda') setRueda(); else setOrdenar(k); }); oo.append(x); } oo.classList.toggle('on', SETO); el.append(oo);
    ob.addEventListener('click', () => { SETO = !SETO; SETG = false; oo.classList.toggle('on', SETO); const g0 = el.querySelector('.scg:not(.sco)'); if (g0) g0.classList.remove('on'); });
    const nu = document.createElement('button'); nu.className = 'scn'; nu.innerHTML = '<span>+</span><em>NUEVA CANCIÓN</em>'; nu.setAttribute('aria-label', 'Nueva canción'); el.append(nu);
    const g = document.createElement('div'); g.className = 'scg'; for (const k of ['vacia', ...ASUELOS]) { const x = document.createElement('button'); x.textContent = k === 'vacia' ? 'VACÍA' : SUELOS[k].n; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); setNueva(k); }); g.append(x); } for (const k of Object.keys(DEMOS)) { const x = document.createElement('button'); x.className = 'demo'; x.textContent = '♫ ' + DEMOS[k].n + ' · ' + DEMOS[k].g; x.title = 'canción de club ya armada: 8 escenas'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); demoCrea(k); }); g.append(x); } pqBoton(g); g.classList.toggle('on', SETG); el.append(g);
    nu.addEventListener('click', () => { SETG = !SETG; SETO = false; g.classList.toggle('on', SETG); const o0 = el.querySelector('.sco'); if (o0) o0.classList.remove('on'); });
    const L = document.createElement('div'); L.className = 'scl'; el.append(L);
    for (const d of datos) { const b = d.b, x = document.createElement('button'), dk = MODO === 'tocar' ? deckDe(b) : null; x.className = 'sc' + (cur === b || dk ? ' cur' : ''); x.dataset.id = b.id;
      const cm = camelot(b); x.style.setProperty('--k', cm.col); x.innerHTML = '<i class="ss' + (d.sl === undefined ? '' : d.sl ? ' x' : ' ok') + '"></i><b></b><span class="sb"><span class="cmk">' + cm.code + '</span>' + (dk ? dk.toUpperCase() + ' · ' : '') + d.bpm + '</span><i></i><span class="st">' + Array.from({ length: 12 }, (_, i) => '<i class="' + (i === d.q ? (d.maj ? 'm' : 'n') : '') + '"></i>').join('') + '</span><span class="se">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (i <= d.e ? 'on' : '') + '" style="height:' + (i * 2 + 2) + 'px"></i>').join('') + '</span>';
      x.querySelector('b').textContent = b.n || BARN[b.c]; x.style.setProperty('--c', COLS[b.c]);
      x.addEventListener('click', () => { if (MODO === 'tocar') { if (!dk) mzCarga(MZ.xf < .5 ? 'b' : 'a', b.id); return; } if (VISTA === 'set') { SETVU = b.id; vista('estudio'); return; } if (cur === b) { BSEL = b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); } else camVuela(b); });
      x.addEventListener('dblclick', (e) => { e.preventDefault(); if (MODO !== 'tocar') setNombre(b.id); });
      if (L.children.length) { const i = datos.indexOf(d), prev = datos[i - 1], ok = pasoBien(setDatos(prev.b), setDatos(b)), tr = document.createElement('div'); tr.className = 'tr'; tr.innerHTML = '<i class="' + (ok[0] ? '' : 'x') + '" title="tono"></i><i class="' + (ok[1] ? '' : 'x') + '" title="tempo"></i><i class="' + (ok[2] ? '' : 'x') + '" title="energía"></i>';
        if (!ok[0] || !ok[1]) { const pb = document.createElement('button'); pb.textContent = '+ PUENTE'; pb.setAttribute('aria-label', 'Crear una canción puente entre ' + bNombre(prev.b) + ' y ' + bNombre(b)); pb.addEventListener('click', (e) => { e.stopPropagation(); setPuente(i - 1); }); tr.append(pb); } L.append(tr); }
      L.append(x); } }
  { const el = document.createElement('div'); el.id = 'set'; el.setAttribute('aria-label', 'Set: tus canciones'); document.querySelector('.app header').after(el); setTimeout(() => paintSet(true), 0); }

  /* ---------- RUEDA DEL SET: orden con matemática (tono, tempo, energía) y el mapa como rueda de tonos ---------- */
  const pcDe = (k) => (((k | 0) % 12) + 12) % 12, kDe = (pc) => (pc <= 6 ? pc : pc - 12); // tono del lienzo (La = 0) ↔ clase de altura
  function setDatos(b) { const k = typeof b.key === 'number' ? b.key : BR.key, maj = b.maj === true, pc = pcDe(k); return { a: QUINTA(maj ? pc : pc + 3), maj, bpm: SUELOS[b.su] ? SUELOS[b.su].bpm : SU().bpm, e: bEnergia(b) || 1 }; } // a: lugar en la rueda (la menor comparte lugar con su relativa mayor, como Camelot)
  const dTono = (x, y) => { const d = Math.min(Math.abs(x.a - y.a), 12 - Math.abs(x.a - y.a)); return d + (x.maj !== y.maj ? (d ? 1 : .5) : 0); };
  const dTempo = (x, y) => Math.abs(x.bpm - y.bpm) / Math.min(x.bpm, y.bpm) * 100;
  const costoPaso = (x, y) => (dTono(x, y) <= 1 ? dTono(x, y) * .4 : .4 + (dTono(x, y) - 1) * 1.6) + (dTempo(x, y) <= 4 ? dTempo(x, y) * .05 : .2 + (dTempo(x, y) - 4) * .5) + Math.max(0, Math.abs(x.e - y.e) - 1) * .6;
  const pasoBien = (x, y) => [dTono(x, y) <= 1, dTempo(x, y) <= 4, Math.abs(x.e - y.e) <= 1];
  /* ---------- CAMELOT: cada tono es un número del 1 al 12 (A menor, B mayor) y un color de la rueda; vecinos = mezclan bien ---------- */
  const camelot = (b) => { const d = setDatos(b), n = ((d.a + 10) % 12) + 1, l = d.maj ? 'B' : 'A'; return { n, l, code: n + l, col: 'hsl(' + Math.round(((n - 1) * 30 + 200) % 360) + ',72%,' + (d.maj ? 70 : 60) + '%)' }; };
  const camVecino = (x, y) => { const p = camelot(x), q = camelot(y), dn = Math.min(Math.abs(p.n - q.n), 12 - Math.abs(p.n - q.n)); return p.code === q.code ? 2 : (dn === 1 && p.l === q.l) || (dn === 0 && p.l !== q.l) ? 1 : 0; }; // 2 = mismo tono, 1 = vecino, 0 = lejos
  const CURVAS = { ola: (x) => (x < .62 ? 1.5 + 3.5 * x / .62 : 5 - 2.5 * (x - .62) / .38), subir: (x) => 1.5 + 3.5 * x, meseta: (x) => (x < .2 ? 2 + 12.5 * x : 4.5) }; // ola: la cumbre cae en la proporción áurea
  function setFluidez() { if (BAR.length < 2) return null; const D = BAR.map(setDatos); let ok = 0; for (let i = 1; i < D.length; i++) if (pasoBien(D[i - 1], D[i]).every(Boolean)) ok++; return Math.round(ok / (D.length - 1) * 100); }
  function setOrdenar(tipo) { const n = BAR.length; if (n < 3) return toast('ORDENAR', 'hacen falta al menos 3 canciones', 1); const D = BAR.map(setDatos), cur = CURVAS[tipo] || CURVAS.ola;
    const total = (o) => { let t = 0; for (let p = 0; p < n; p++) { if (p) t += costoPaso(D[o[p - 1]], D[o[p]]); t += .35 * Math.pow(D[o[p]].e - cur(n > 1 ? p / (n - 1) : 0), 2); } return t; };
    let best = null, bv = 1e9; for (let r = 0; r < 60; r++) { let o = [...Array(n).keys()]; if (r) o.sort(() => Math.random() - .5); let v = total(o), mejora = true;
      while (mejora) { mejora = false; for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) { const a = o.slice(0, i).concat(o.slice(i, j + 1).reverse(), o.slice(j + 1)), va = total(a); if (va < v - 1e-9) { o = a; v = va; mejora = true; } const b2 = o.slice(); [b2[i], b2[j]] = [b2[j], b2[i]]; const vb = total(b2); if (vb < v - 1e-9) { o = b2; v = vb; mejora = true; } } } // 2-opt y cambios: el camino más suave
      if (v < bv) { bv = v; best = o; } }
    histPush(); BAR = best.map((i) => BAR[i]); barGuarda(); save(); paintSet(true); if (MAPA && MAPA.rueda) setRueda(true); toast('SET ORDENADO', { ola: 'sube, cumbre al 62 %, baja', subir: 'siempre subiendo', meseta: 'sube rápido y se queda arriba' }[tipo] + ' · fluidez ' + setFluidez() + '%', 1); }
  function setPuente(i) { const A = BAR[i], B = BAR[i + 1]; if (!A || !B) return; const da = setDatos(A), db = setDatos(B); let mejor = null, mv = 1e9;
    for (let a = 0; a < 12; a++) for (const maj of [false, true]) { const c = { a, maj }, v = Math.max(dTono(c, da), dTono(c, db)) + .1 * (dTono(c, da) + dTono(c, db)); if (v < mv) { mv = v; mejor = c; } } // el tono que queda a un paso de las dos
    const pcM = (mejor.a * 7) % 12, pc = mejor.maj ? pcM : (pcM + 9) % 12;
    const tb = (da.bpm + db.bpm) / 2, su = Object.keys(SUELOS).filter((k) => ASUELOS.includes(k)).sort((x, y) => Math.abs(SUELOS[x].bpm - tb) - Math.abs(SUELOS[y].bpm - tb))[0] || A.su; // tempo en el medio de las dos
    const b = setNueva(su, { key: kDe(pc), maj: mejor.maj, n: 'PUENTE', en: i + 1, figs: ['kick', 'pad', 'hat'] }); if (b && MAPA && MAPA.rueda) setTimeout(() => setRueda(true), 520); if (b) toast('PUENTE', NOMBRES[pc] + (mejor.maj ? ' mayor' : ' menor') + ': a un paso de ' + bNombre(A) + ' y de ' + bNombre(B), 1); }
  function setRueda(callado) { if (BAR.length < 2) return toast('RUEDA', 'hacen falta al menos 2 canciones', 1); histPush();
    const quiere = (Math.max(...BAR.map((b) => b.r)) * 2 + 40) * Math.min(BAR.length, 12) / Math.PI; for (let i = 0; i < 2 && Math.min(W, H) < quiere && Math.min(W, H) < 3800; i++) mapaAgranda(); // la rueda necesita lugar
    const dentro = new Map(BAR.map((b) => [b, F.filter((f) => !f.in && barrioDe(f) === b)])), D = BAR.map(setDatos), cx = W / 2, cy = H / 2, Rm = Math.min(W, H) / 2;
    const rb = Math.max(60, Math.min(Math.min(...BAR.map((b) => b.r)), Rm * .16)), Rmax = Rm - rb - 24, Rmin = Rmax * .3, P = BAR.map((b, i) => { const dup = BAR.slice(0, i).filter((q, j) => D[j].a === D[i].a).length, th = (D[i].a / 12) * 2 * Math.PI - Math.PI / 2 + (dup ? (dup % 2 ? 1 : -1) * Math.ceil(dup / 2) * .16 : 0), rr = Rmin + (Rmax - Rmin) * (D[i].e - 1) / 4; return { x: cx + Math.cos(th) * rr, y: cy + Math.sin(th) * rr }; });
    for (let it = 0; it < 80; it++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy) || .1, m = rb * 2 + 18; if (d < m) { const k = (m - d) / 2 / d; P[i].x -= dx * k; P[i].y -= dy * k; P[j].x += dx * k; P[j].y += dy * k; } } // que no se pisen
    BAR.forEach((b, i) => { const p = P[i], k = rb / b.r, nx = Math.max(rb + 4, Math.min(W - rb - 4, p.x)), ny = Math.max(rb + 4, Math.min(H - rb - 4, p.y)); for (const f of dentro.get(b)) { const [x, y] = px(f); f.x = c01((nx + (x - b.x) * k - A.x) / A.w); f.y = c01((ny + (y - b.y) * k - A.y) / A.h); f.tw = null; f.mv = null; } b.x = nx; b.y = ny; b.r = Math.round(rb); }); // la canción se mueve entera: suena igual
    MAPA.rueda = true; mapaGuarda(); barGuarda(); barrioAplica(true); computeK(); save(); after(); navTodo(); if (!callado) toast('RUEDA', 'ángulo = tono · más afuera = más energía · vecinas mezclan bien', 1); }
  const FAMB = {}; function famBar(b) { const c = FAMB[b.id]; if (c && c.v === BARV && c.n === F.length && performance.now() - c.t < 1500) return c.r; const r = [0, 0, 0, 0, 0], ix = { kick: 0, per: 1, baj: 2, aco: 3, mel: 4 }; for (const f of F) if (!f.in && !f.mu && barrioDe(f) === b) { const k = ix[famF(f)]; if (k !== undefined) r[k]++; } FAMB[b.id] = { v: BARV, n: F.length, t: performance.now(), r }; return r; } // kick · percusión · bajo · acordes · melodía
  function camLineas() { if (BAR.length < 2 || ENSET) return; g2.save(); g2.setLineDash([2 / S, 5 / S]); for (let i = 0; i < BAR.length; i++) for (let j = i + 1; j < BAR.length; j++) { const p = BAR[i], q = BAR[j], v = camVecino(p, q); if (!v) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < p.r + q.r + 2) continue; const ux = dx / d, uy = dy / d, g = g2.createLinearGradient(p.x, p.y, q.x, q.y); g.addColorStop(0, camelot(p).col); g.addColorStop(1, camelot(q).col); g2.strokeStyle = g; g2.globalAlpha = v === 2 ? .7 : .45; g2.lineWidth = (v === 2 ? 2 : 1.2) / S; g2.beginPath(); g2.moveTo(p.x + ux * (p.r + 6 / S), p.y + uy * (p.r + 6 / S)); g2.lineTo(q.x - ux * (q.r + 6 / S), q.y - uy * (q.r + 6 / S)); g2.stroke(); } g2.restore(); } // líneas entre canciones que mezclan bien por Camelot
  function ruedaDibuja() { if (!MAPA || !MAPA.rueda || BAR.length < 2 || S > Sfit * 1.8) return; const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 10; g2.save(); g2.strokeStyle = LINE; g2.lineWidth = 1 / S; g2.font = FONT.replace(/[\d.]+px/, (11 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle';
    for (let a = 0; a < 12; a++) { const th = a / 12 * 2 * Math.PI - Math.PI / 2, pc = (a * 7) % 12; g2.globalAlpha = .55; g2.beginPath(); g2.moveTo(cx + Math.cos(th) * R * .18, cy + Math.sin(th) * R * .18); g2.lineTo(cx + Math.cos(th) * (R - 28 / S), cy + Math.sin(th) * (R - 28 / S)); g2.stroke(); g2.globalAlpha = .9; g2.fillStyle = MUTE; g2.fillText(NOMBRES[pc] + ' · ' + NOMBRES[(pc + 9) % 12] + 'm', cx + Math.cos(th) * (R - 12 / S), cy + Math.sin(th) * (R - 12 / S)); }
    for (const q of [.3, .65, 1]) { g2.globalAlpha = .35; g2.beginPath(); g2.arc(cx, cy, (R - 40 / S) * q, 0, 2 * Math.PI); g2.stroke(); } g2.restore(); }

  /* ---------- AYUDA sutil: ? enciende el modo ayuda; pasas o tocas algo y dice qué es ---------- */
  const AYU = [
    ['#play', 'PLAY', 'arranca o para todo · barra espaciadora'], ['#uso', 'CREAR · TOCAR', 'CREAR: suena la canción donde estás · TOCAR: mezclas dos canciones · tecla G'],
    ['#menu', 'MÁS', 'canciones guardadas, radiografía, VJ, novedades'], ['#set .scn', 'NUEVA CANCIÓN', 'eliges un género y nace con kick, bajo y hat en tiempo'],
    ['#set .sc', 'SELLO DE CANCIÓN', 'número = tempo · 12 celdas = tono en el círculo de quintas (llena mayor, hueca menor) · barras = energía · cuadro = salud: naranja arreglar, blanco limpio · doble toque = nombre'],
    ['#set .sco-b', 'ORDENAR', 'la app busca el orden más suave: tonos vecinos, tempo parecido y la energía siguiendo una curva (OLA tiene la cumbre al 62 %) · RUEDA acomoda las canciones en el mapa: ángulo = tono, afuera = más energía'], ['#set .tr', 'TRANSICIÓN', 'tres cuadros: tono · tempo · energía · naranja = salto grande · + PUENTE crea una canción corta a un paso de las dos'], ['#set .seth', 'SET', 'tus canciones · cada una es un barrio del mapa · tócala para ir'], ['#esc', 'ESCENAS', 'momentos de la canción · toque = guardar o cargar · mantener = guardar encima'],
    ['#cad', 'CADENA', 'pasa sola de escena cada 8, 16 o 32 compases'], ['#autob', 'AUTO', 'el lienzo compone solo, sin fin'],
    ['#tray', 'FIGURAS', 'la forma es la familia: círculo lleno kick · cuadrado bajo · triángulo percusión · equis hat · círculo vacío acorde · rombo ácido'],
    ['#uso', 'ESPACIOS', 'ESTUDIO crea la canción · SET ve el lienzo como set (rueda, orden, energía) · CABINA toca en vivo'], ['#ctab', 'ESTUDIO', 'SONIDOS agrega · PASOS edita la figura elegida · ESCENAS muestra las 8 partes · GRABAR graba 2 s y lo afina'], ['#cancp', 'CANCIÓN', 'tono, género, energía, escenas y salud de la canción donde estás'], ['#setp', 'SET', 'fluidez, curva de energía, ordenar y transiciones'], ['#esc .now', 'CABEZAL', 'con ▶ ARREGLO la escena que suena se va llenando de naranja: cuando se llena, pasa a la siguiente'], ['#esc em', 'LARGO', 'compases de la escena · toca para cambiar 4 · 8 · 16 · 32'], ['#cad', 'ARREGLO', 'la canción avanza sola, cada escena dura su largo'], ['#mzfn', 'FRASE', 'compases para el próximo 1 · en naranja: ya es el 1'], ['#mz .mzlu', 'SALA', 'volumen de lo que suena · la franja es la zona buena · naranja = muy fuerte'],['#sub', 'SUELO', 'género y tempo de la canción · cambia al empezar el compás'], ['#ton', 'TONO', 'nota base de la canción'], ['#mot', 'MOTOR', 'cómo se ordenan los golpes'],
    ['#cv', 'LIENZO', 'dentro de la canción: arriba = más golpes · derecha = más brillo · borde = más espacio · juntas = se mezclan'], ['#mm', 'MAPA', 'dónde estás en el set'], ['#oid', 'OÍDO', 'qué tan lejos escuchas'],
    ['#rx .rxm', 'FRECUENCIA', 'filas = figuras · columnas = 24 bandas del oído, de graves a agudos · más claro = más energía · naranja = dos figuras chocan ahí'],
    ['#rx .rxw', 'TENSIÓN', 'la onda crece cuando los tonos raspan entre sí'], ['#rx .rxbal', 'BALANCE', 'graves, medios y agudos · la raya es la meta de club'],
    ['#rx .rxg8', 'RITMO', '8 compases × 16 pasos · filas iguales = se repite'], ['#rx .rxz', 'PREDECIBLE ↔ CAOS', 'la zona gris es donde engancha · naranja = fuera de la zona'],
    ['#rx .rxa', 'ARREGLO', 'figuras del problema · el botón lo arregla · toca la fila para elegirlas'], ['#rx', 'RADIOGRAFÍA', 'mide la canción mientras suena · tecla X'],
    ['#mz .mzc', 'CORTES', 'apaga graves, medios o agudos del deck · naranja = lo cortó AYUDA · teclas 1 2 3 y 7 8 9'], ['#mz [data-fl]', 'FILTRO', 'izquierda oscuro · derecha fino · doble toque al centro'],
    ['#mz [data-vol]', 'VOLUMEN', 'nivel de la canción en el set'], ['#mz [data-eco]', 'ECO', 'espacio de la canción'], ['#mz .mze', 'ESCENAS DEL DECK', 'dispara la escena de esa canción · entra al compás'],
    ['#mz .mzq', 'AUDÍFONOS', 'escuchas el deck antes que la sala'], ['#mz .mzs', 'SIGUIENTE', 'carga la próxima canción del set'], ['#mz .mzn', 'DECK', 'toca para abrir su lista y cargar otra canción, como en un CDJ'], ['#mz .mzb', 'LISTA', 'color y número = Camelot · ★ = mezcla bien con el otro deck (tono vecino, tempo parecido)'], ['#mzsig', 'SIGUE', 'la canción que mejor sigue: un toque la carga en el deck libre'], ['#mz .mzgr', 'MOVER', 'arrastra la barra para acomodar el panel · – lo achica · doble clic lo devuelve'],
    ['#cpb', 'PLAN', 'cuántos compases dura la transición: 8 si tono y tempo están cerca, 32 si están lejos · se llena mientras pasa'], ['#cpc', 'CORTE CALCULADO', 'la banda donde las dos canciones más se pisan: la que entra llega sin ella hasta la mitad y después se le quita a la que sale'], ['#cpi', 'TONO · TEMPO', 'blanco = cerca · naranja = lejos'], ['#recabl', 'ABLETON', 'graba 8 compases y baja un ZIP: mezcla, stems y un MIDI con una pista por figura · trae instrucciones para abrirlo'], ['#mzcpb', 'MEZCLAR', 'el copiloto hace la transición solo desde el 1 de la próxima frase · tócalo otra vez para cancelar · mover el crossfader también cancela'], ['#mzcpm', 'CAPAS · FUNDIDO', 'CAPAS: la que entra llega por familias (percusión, melodía) y en la mitad cambian kick y bajo juntos, en el compás exacto · FUNDIDO: el crossfader pasa de a poco y corta la banda que más choca'], ['#mzcad', 'CADENA', 'el set se arma solo: cada canción suena 16, 32 o 64 compases y pasa a la siguiente del set con el copiloto'], ['#mzxf', 'CROSSFADER', 'de A a B · en el medio suenan las dos · flechas ← →'], ['#mzay', 'AYUDA DE MEZCLA', 'graves que no chocan, volumen parejo, tempo y tono de la que manda'],
    ['#mzmi', 'MIDI', 'conecta el MiniLab · otra vez = APRENDER'], ['#mzf', 'FRASE', '8 compases · el naranja es el 1: ahí entra lo que espera'], ['#mzhpb', 'SALIDA DE AUDÍFONOS', 'dividir, interfaz 3-4 u otra salida'],
    ['#mzbpm', 'TEMPO', '− / + con rampa suave'], ['#znm', 'MOVER', 'arrastrar mueve el mapa · H · también espacio + arrastrar o el botón del medio'], ['#znl', 'ALEJAR', 'Ctrl/Cmd −'], ['#znc', 'ACERCAR', 'Ctrl/Cmd +'], ['#znp', 'ZOOM', 'toca para 100% · rueda del mouse acerca donde apuntas · trackpad: dos dedos mueven, pellizco acerca'], ['#znt', 'VER TODO', 'todo el set · Shift 1 · doble toque en el vacío'], ['#zns', 'IR A LA CANCIÓN', 'acerca la canción donde estás · Shift 2 · doble toque dentro de una canción'], ['#mzx', 'VOLVER A CREAR', ''], ['#barp', 'CANCIÓN', 'nombre, volumen, eco, efecto y tamaño de la canción']];
  const AY = { on: false };
  function ayuMarca() { for (const [q, t, d] of AYU) for (const el of document.querySelectorAll(q)) if (!el.dataset.h) { el.dataset.h = t; el.dataset.hd = d; } }
  function ayuMuestra(el) { const h = $('hlp'), x = el && el.closest('[data-h]'); if (!x) { h.querySelector('b').textContent = '?'; h.querySelector('span').textContent = 'pasa o toca cualquier cosa · ? para salir'; return; } h.querySelector('b').textContent = x.dataset.h; h.querySelector('span').textContent = x.dataset.hd; for (const o of document.querySelectorAll('.hsel')) o.classList.remove('hsel'); x.classList.add('hsel'); }
  function ayuPon(on) { AY.on = on === undefined ? !AY.on : on; document.querySelector('.app').classList.toggle('ayuda', AY.on); $('hlp').classList.toggle('on', AY.on); $('ayu').classList.toggle('on', AY.on); try { localStorage.setItem('lienzo-ayuda-visto', '1'); } catch (e) {} $('ayu').classList.remove('nuevo'); if (AY.on) { ayuMarca(); ayuMuestra(null); } else for (const o of document.querySelectorAll('.hsel')) o.classList.remove('hsel'); }
  function leyenda() { const p = $('ley'); p.classList.toggle('on'); if (!p.classList.contains('on')) return; const sh = [['M11 2 A9 9 0 1 0 11.01 2 Z', 1, 'KICK'], ['M3 3 H19 V19 H3 Z', 1, 'BAJO'], ['M11 3 L19 18 H3 Z', 1, 'PERCUSIÓN'], ['M4 4 L18 18 M18 4 L4 18', 0, 'HAT'], ['M11 3 A8 8 0 1 0 11.01 3 Z', 0, 'ACORDE · TONO'], ['M11 2 L20 11 L11 20 L2 11 Z', 1, 'ÁCIDO'], ['M2 9 H20 V13 H2 Z', 1, 'DRONE · PAD']];
    p.innerHTML = '<div class="lyh"><b>SIGNOS</b><button aria-label="Cerrar">×</button></div><div class="lyg">' + sh.map(([d, f, n]) => '<span><svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true"><path d="' + d + '" fill="' + (f ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"></path></svg>' + n + '</span>').join('') + '</div>'
      + '<div class="lyg"><span><i class="lw"></i>SUENA</span><span><i class="lg"></i>APAGADO</span><span><i class="lo"></i>ALERTA · EN VIVO · ESPERA</span></div>'
      + '<div class="lyr"><span class="st"><i></i><i></i><i class="n"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><small>TONO: 12 celdas del círculo de quintas · llena mayor, hueca menor · cerca = mezclan bien</small></div>'
      + '<div class="lyr"><span class="se"><i class="on" style="height:4px"></i><i class="on" style="height:6px"></i><i class="on" style="height:8px"></i><i style="height:10px"></i><i style="height:12px"></i></span><small>ENERGÍA 1–5</small></div>'
      + '<div class="lyr"><span class="lyf"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i><i></i></span><small>FRASE · escenas: naranja = entra al próximo compás</small></div>'
      + '<div class="lyr"><span class="lyc"><i class="on"></i><i></i><i class="au"></i></span><small>CORTES: lleno suena · hueco cortado · naranja lo cortó AYUDA</small></div>';
    p.querySelector('button').addEventListener('click', () => p.classList.remove('on')); }
  { const b = document.createElement('button'); b.id = 'ayu'; b.textContent = '?'; b.setAttribute('aria-label', 'Ayuda: qué es cada cosa'); let visto = false; try { visto = localStorage.getItem('lienzo-ayuda-visto') === '1'; } catch (e) {} if (!visto) b.classList.add('nuevo'); $('play').after(b); b.addEventListener('click', (e) => { e.stopPropagation(); ayuPon(); });
    const h = document.createElement('div'); h.id = 'hlp'; h.setAttribute('role', 'status'); h.innerHTML = '<b></b><span></span><button>SIGNOS</button>'; document.body.append(h); h.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); leyenda(); });
    const ly = document.createElement('div'); ly.id = 'ley'; ly.setAttribute('role', 'dialog'); ly.setAttribute('aria-label', 'Signos'); document.body.append(ly);
    document.addEventListener('pointerover', (e) => { if (AY.on && e.pointerType === 'mouse' && !e.target.closest('#hlp,#ley,#ayu')) ayuMuestra(e.target); });
    for (const ev of ['pointerdown', 'click', 'dblclick']) document.addEventListener(ev, (e) => { if (!AY.on || e.target.closest('#hlp,#ley,#ayu')) return; e.preventDefault(); e.stopPropagation(); if (ev === 'pointerdown') ayuMuestra(e.target); }, true); // en modo ayuda, tocar explica y no cambia nada
    setInterval(() => { if (AY.on) ayuMarca(); }, 600); }

  /* ---------- RADIOGRAFÍA: mide la canción donde estás y dice qué arreglar ---------- */
  const RXB = [20, 100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 12000, 15500]; // 24 bandas críticas (Bark)
  const RXW = [0, -4, -3, -4, -2, -4, -3, -4, -1, -4, -3, -4, -2, -4, -3, -4]; // peso métrico de cada paso (Longuet-Higgins y Lee)
  const RX = { on: false, sp: null, res: null, cl: [] };
  const rxHz = (k) => { const c = Math.sqrt(RXB[k] * RXB[k + 1]); return c >= 1000 ? (c / 1000).toFixed(1) + ' kHz' : Math.round(c / 10) * 10 + ' Hz'; };
  const rxNom = (f) => LBL[f.ty] + ' ' + idOf(f);
  const rxCorto = (f) => KICKS.has(f.ty) || FPER.has(f.ty) || CLAPS.has(f.ty);
  const rxPL = (f1, f2) => { const fm = Math.min(f1, f2), s0 = .24 / (.0207 * fm + 18.96), d = Math.abs(f2 - f1); return Math.exp(-3.5 * s0 * d) - Math.exp(-5.75 * s0 * d); }; // disonancia sensorial (Sethares)
  function rxPasos(f) { const out = new Uint8Array(128); if (!samp(f) || f.ty === 'drone') { out.fill(1); return out; } const r0 = f.rsp; for (let g = 0; g < 128; g++) { let v = 0; try { v = plays(f, g); } catch (e) {} if (v) out[g] = Math.min(255, Math.round(v * 100)); } f.rsp = r0; return out; }
  function rxCubre(f, P) { const c = new Uint8Array(32), largo = rxCorto(f) ? 1 : 6; for (let g = 0; g < 32; g++) if (P[g]) for (let q = 0; q < largo; q++) c[(g + q) % 32] = 1; return c; }
  function rxMuestra() { if (!RX.on || !ctx || !playing || MODO === 'tocar') return; const z = focoZ(), sr = ctx.sampleRate;
    for (const f of F) { if (f.in || f.mu || f._off || !enZ(f, z)) continue; const an = f.au && f.au.an; if (!an) continue; an.smoothingTimeConstant = 0; const n = an.frequencyBinCount; if (!RX.sp || RX.sp.length !== n) RX.sp = new Float32Array(n); an.getFloatFrequencyData(RX.sp); const hz = sr / an.fftSize, b = new Float64Array(24); let pk = [];
      for (let i = 1; i < n - 1; i++) { const fr = i * hz, db = RX.sp[i]; if (fr < 20 || fr >= 15500 || !isFinite(db)) continue; const p = Math.pow(10, db / 10); let k = 0; while (k < 23 && fr >= RXB[k + 1]) k++; b[k] += p; if (db > -75 && db > RX.sp[i - 1] && db >= RX.sp[i + 1]) pk.push([fr, Math.sqrt(p)]); }
      const r = f._rx || (f._rx = { b: new Float64Array(24), pk: [], n: 0 }); for (let k = 0; k < 24; k++) r.b[k] = r.n ? r.b[k] * .96 + b[k] * .04 : b[k]; if (pk.length) { pk.sort((x, y) => y[1] - x[1]); r.pk = pk.slice(0, 8); } r.n++; } }
  function rxMedir() {
    const z = focoZ(), figs = F.filter((f) => !f.in && !f.mu && !f._off && enZ(f, z)), sr = ctx ? ctx.sampleRate : 48000, res = { z, figs, barras: [], n: figs.length, sonando: !!(ctx && playing), choques: [], tension: 0, tpar: [], ritmo: null, bal: null, issues: [] };
    const pot = (f) => (f._rx ? f._rx.b.reduce((s, x) => s + x, 0) : 0), total = figs.reduce((s, f) => s + pot(f), 0) || 1;
    const PS = new Map(figs.map((f) => [f, rxPasos(f)])), CV = new Map(figs.map((f) => [f, rxCubre(f, PS.get(f))]));
    const golpes = (a, b) => { if (!samp(a) || !samp(b)) return .5; const pa = PS.get(a), pb = PS.get(b); let i = 0, na = 0, nb2 = 0; for (let g = 0; g < 32; g++) { na += !!pa[g]; nb2 += !!pb[g]; i += !!(pa[g] && pb[g]); } return Math.min(na, nb2) ? i / Math.min(na, nb2) : 0; };
    const juntos = (a, b) => { if ((famF(a) === 'kick' && famF(b) === 'baj') || (famF(a) === 'baj' && famF(b) === 'kick')) return golpes(a, b); const ca = CV.get(a), cb = CV.get(b); let i = 0, na = 0, nb2 = 0; for (let g = 0; g < 32; g++) { na += ca[g]; nb2 += cb[g]; i += ca[g] & cb[g]; } return Math.min(na, nb2) ? i / Math.min(na, nb2) : 0; }; // cuánto suenan al mismo tiempo
    // 2) choques: energía compartida en la misma banda, al mismo tiempo
    if (res.sonando) for (let i = 0; i < figs.length; i++) for (let j = i + 1; j < figs.length; j++) { const a = figs[i], b = figs[j]; if (!a._rx || !b._rx) continue; const pa = pot(a), pb = pot(b); if (pa / total < .04 || pb / total < .04) continue;
      let ov = 0, kb = 0, mb = 0; for (let k = 0; k < 24; k++) { const m = Math.min(a._rx.b[k], b._rx.b[k]); ov += m; if (m > mb) { mb = m; kb = k; } } let c = ov / Math.min(pa, pb) * juntos(a, b); const fa = famF(a), fb = famF(b); if ((fa === 'kick' && fb === 'baj') || (fa === 'baj' && fb === 'kick')) c *= .6; // el kick ya le baja el volumen al bajo
      if (c > .4) res.choques.push({ a, b, c, k: kb, debil: pa < pb ? a : b }); }
    res.choques.sort((x, y) => y.c - x.c);
    // 3) tensión: rugosidad entre los armónicos de figuras con tono
    if (res.sonando) { let num = 0, den = 0; const tn = figs.filter((f) => conTono(f) && famF(f) !== 'kick' && !KICKS.has(f.ty) && f._rx && f._rx.pk.length);
      for (let i = 0; i < tn.length; i++) for (let j = i + 1; j < tn.length; j++) { const a = tn[i], b = tn[j]; let r = 0, w = 0; for (const [f1, a1] of a._rx.pk) for (const [f2, a2] of b._rx.pk) { r += a1 * a2 * rxPL(f1, f2); w += a1 * a2; } if (!w) continue; const rn = Math.min(1, r / w / .18) * juntos(a, b), peso = Math.sqrt(pot(a) * pot(b)); num += rn * peso; den += peso; if (rn > .3) res.tpar.push({ a, b, r: rn, cul: pot(a) < pot(b) ? a : b }); }
      res.tension = den ? num / den : 0; res.tpar.sort((x, y) => y.r - x.r); }
    // 4) ritmo: entropía de intervalos y síncopa de cada instrumento (pesadas por cuánto suena) y cuánto cambia el conjunto en 8 compases
    { const mide = (O) => { const on = []; for (let g = 0; g < 128; g++) if (O[g]) on.push(g); if (on.length < 2) return null; const h = {}; for (let i = 0; i < on.length; i++) { const d = ((on[(i + 1) % on.length] - on[i]) + 128) % 128 || 128; h[d] = (h[d] || 0) + 1; } let H = 0; for (const k in h) { const p = h[k] / on.length; H -= p * Math.log2(p); }
        let sy = 0; for (let i = 0; i < on.length; i++) { const a = on[i], b = on[(i + 1) % on.length] + (i === on.length - 1 ? 128 : 0); let mx = -9; for (let u = a + 1; u < b; u++) mx = Math.max(mx, RXW[u % 16]); if (mx > RXW[a % 16]) sy += mx - RXW[a % 16]; } return { H: Math.min(1, H / 3), s: Math.min(1, sy / on.length / 2), n: on.length }; };
      let cw = 0, ch = 0, cs = 0, W0 = 0; const U = new Uint8Array(128);
      for (const f of figs) if (samp(f) && f.ty !== 'drone') { const p = PS.get(f); for (let g = 0; g < 128; g++) if (p[g]) U[g] = 1; const m = mide(p); if (!m) continue; const w = Math.max(.02, pot(f) / total || 1 / figs.length); cw += w * (.55 * m.H + .45 * m.s); ch += w * m.H; cs += w * m.s; W0 += w; }
      if (W0) { const bars = []; for (let m = 0; m < 8; m++) { let k = ''; for (let q = 0; q < 16; q++) k += U[m * 16 + q]; bars.push(k); } const BT = []; for (const f of figs) if (samp(f) && f.ty !== 'drone') { const p = PS.get(f); for (let m = 0; m < 8; m++) { let k = ''; for (let q = 0; q < 16; q++) k += p[m * 16 + q] ? 1 : 0; BT[m] = (BT[m] || '') + k; } }
        res.barras = bars; let ham = 0, L2 = BT[0] ? BT[0].length : 1; for (let m = 1; m < 8; m++) for (let q = 0; q < L2; q++) if (BT[m][q] !== BT[m - 1][q]) ham++;
        res.ritmo = { compl: cw / W0, H: ch / W0, sinc: cs / W0, cambio: ham / (7 * L2), dens: U.reduce((s, x) => s + x, 0) / 128, distintos: new Set(BT).size }; } }
    // 5) balance: reparto de energía entre graves (<250 Hz), medios y agudos (>4 kHz), contra una curva de club
    if (res.sonando && total > 1e-12) { const t3 = [0, 0, 0]; for (const f of figs) if (f._rx) for (let k = 0; k < 24; k++) { const c = Math.sqrt(RXB[k] * RXB[k + 1]); t3[c < 250 ? 0 : c < 4000 ? 1 : 2] += f._rx.b[k]; } const T = t3[0] + t3[1] + t3[2] || 1, meta = [.72, .24, .04];
      res.bal = t3.map((x, i) => ({ fr: x / T, db: 10 * Math.log10(Math.max(1e-6, x / T) / meta[i]) })); }
    // lo que conviene arreglar, de lo más grave a lo más leve
    const I = res.issues;
    for (const c of res.choques.slice(0, 3)) I.push({ k: rxHz(c.k), t: rxNom(c.a) + ' y ' + rxNom(c.b) + ' chocan en ' + rxHz(c.k), s: RXB[c.k + 1] <= 300 ? 'en los graves manda uno solo' : 'se tapan entre sí', f: [c.a, c.b], acc: RXB[c.k + 1] <= 300 ? [['DORMIR ' + rxNom(c.debil), 'dormir', c.debil], ['OTRO SONIDO', 'sonido', c.debil]] : [['BAJAR ' + rxNom(c.debil), 'bajar', c.debil], ['OTRO SONIDO', 'sonido', c.debil]], g: c.c });
    for (const t of res.tpar.slice(0, 2)) I.push({ k: 'raspan', t: rxNom(t.a) + ' y ' + rxNom(t.b) + ' raspan', s: 'tensión ' + Math.round(t.r * 100) + '%: bien para un momento, cansa si dura', f: [t.a, t.b], acc: [['OTRO SONIDO ' + rxNom(t.cul), 'sonido', t.cul]], g: t.r * .9 });
    if (res.ritmo) { const r = res.ritmo, per = figs.filter((f) => samp(f) && famF(f) === 'per' && f.ty !== 'drone');
      if (r.compl < .25 && figs.length) I.push({ k: 'predecible', t: 'Ritmo muy predecible', s: 'falta sorpresa: un golpe fuera de tiempo o una frase más larga', f: per.slice(0, 1), acc: per.length ? [['FRASE ×4 EN ' + rxNom(per[0]), 'frase', per[0]]] : [], g: .5 });
      else if (r.compl > .72) { const den = figs.filter((f) => samp(f) && !KICKS.has(f.ty)).sort((a, b) => PS.get(b).reduce((s, x) => s + !!x, 0) - PS.get(a).reduce((s, x) => s + !!x, 0))[0]; I.push({ k: 'caótico', t: 'Ritmo caótico', s: 'muchos golpes que no se ordenan: duerme el más denso', f: den ? [den] : [], acc: den ? [['DORMIR ' + rxNom(den), 'dormir', den]] : [], g: .55 }); }
      if (r.cambio < .02 && figs.length > 2) I.push({ k: '8 iguales', t: 'Los 8 compases son iguales', s: 'cambia algo cada 4 u 8 compases (frase ×4 o ×8)', f: per.slice(0, 1), acc: per.length ? [['FRASE ×8 EN ' + rxNom(per[0]), 'frase8', per[0]]] : [], g: .35 }); }
    if (res.bal) { const nm = ['graves', 'medios', 'agudos']; res.bal.forEach((b, i) => { if (b.db < -9) I.push({ k: 'faltan ' + ['G', 'M', 'A'][i], t: 'Faltan ' + nm[i], s: i === 2 ? 'suma un hat, shaker o un sonido brillante' : i === 0 ? 'suma un kick o un bajo' : 'suma un acorde, pad o melodía', f: [], acc: [], g: .3 }); else if (b.db > 5 && i > 0) I.push({ k: 'sobran ' + ['G', 'M', 'A'][i], t: 'Sobran ' + nm[i], s: 'baja algo de esa zona', f: [], acc: [], g: .25 }); }); }
    I.sort((a, b) => b.g - a.g); RX.res = res; if (res.sonando) RXS[z] = res.choques.length + res.tpar.length; return res; }
  function rxAccion(q, f) { if (!f || !F.includes(f)) return; histPush();
    if (q === 'bajar') { f.vol = Math.max(.2, +(f.vol * .75).toFixed(3)); toast('BAJÉ', rxNom(f) + ' · −25%', 1); }
    else if (q === 'sonido') { sel.clear(); sel.add(f.id); nextSound(); }
    else if (q === 'frase' || q === 'frase8') { f.fr = q === 'frase8' ? 8 : 4; toast('FRASE', rxNom(f) + ' ×' + f.fr + ' · ahora cambia a lo largo de la frase', 1); }
    else if (q === 'dormir') { sel.clear(); sel.add(f.id); sleepSel(); }
    for (const o of F) if (o._rx) o._rx.n = 0; save(); liveParams(); paintUI(); rxPinta(); }
  const RXS = {}; // salud por canción: cuántos choques y roces tenía la última vez que se midió
  const GLI = (f) => { const fa = famF(f), ty = f.ty; if (fa === 'kick' || KICKS.has(ty)) return ['M11 2 A9 9 0 1 0 11.01 2 Z', 1]; if (fa === 'baj' || ty === 'bajo') return ['M3 3 H19 V19 H3 Z', 1]; if (/hat|shaker|ride|crash/.test(ty)) return ['M4 4 L18 18 M18 4 L4 18', 0]; if (fa === 'per' || FPER.has(ty)) return ['M11 3 L19 18 H3 Z', 1]; if (ty === 'acido') return ['M11 2 L20 11 L11 20 L2 11 Z', 1]; if (ty === 'drone' || ty === 'pad') return ['M2 9 H20 V13 H2 Z', 1]; return ['M11 3 A8 8 0 1 0 11.01 3 Z', 0]; };
  const gli = (f, sz) => { const [d, fill] = GLI(f); return '<svg width="' + (sz || 12) + '" height="' + (sz || 12) + '" viewBox="0 0 22 22" aria-hidden="true"><path d="' + d + '" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2"></path></svg>'; };
  function rxPinta() { const p = $('rx'); if (!p || !RX.on) return; const r = RX.res || rxMedir(), b = BAR.find((q) => q.id === r.z), mal = r.issues.length;
    $('rxz').innerHTML = ''; $('rxz').textContent = b ? bNombre(b) : 'fuera de los barrios';
    let h = '';
    if (!r.sonando) h += '<div class="rxs">▶ PLAY para medir</div>';
    else { // FRECUENCIA: filas = figuras, columnas = 24 bandas del oído; naranja = choque
      let mx = 1e-12; for (const f of r.figs) if (f._rx) for (let k = 0; k < 24; k++) mx = Math.max(mx, f._rx.b[k]);
      const cl = new Map(); for (const c of r.choques.slice(0, 3)) for (const f of [c.a, c.b]) { if (!cl.has(f)) cl.set(f, new Set()); cl.get(f).add(c.k); }
      h += '<div class="rxm">'; for (const f of r.figs) { if (!f._rx) continue; h += '<span class="rxgl">' + gli(f) + '</span><span class="rxrow">'; for (let k = 0; k < 24; k++) { const db = 10 * Math.log10(Math.max(1e-14, f._rx.b[k] / mx)), g = Math.round(34 + 221 * Math.max(0, Math.min(1, (db + 42) / 42))); h += cl.has(f) && cl.get(f).has(k) ? '<i class="x"></i>' : '<i style="background:rgb(' + g + ',' + g + ',' + g + ')"></i>'; } h += '</span>'; }
      h += '</div><div class="rxhz"><span>20</span><span>250</span><span>4k</span><span>15k</span></div>';
      // TENSIÓN como onda cuadrada · BALANCE como 3 barras con su meta
      const A = 1.5 + Math.min(1, r.tension / .6) * 9, wv = []; for (let i = 0; i < 12; i++) wv.push('H' + (i * 10 + 5) + ' V' + (12 + (i % 2 ? A : -A)) + ' H' + (i * 10 + 10));
      h += '<div class="rx2"><span class="rxw' + (r.tension >= .55 ? ' mal' : '') + '"><svg width="120" height="24" viewBox="0 0 120 24" aria-hidden="true"><path d="M0 12 ' + wv.join(' ') + '" fill="none" stroke="currentColor" stroke-width="1.5"></path></svg></span>';
      if (r.bal) { const meta = [30, 14, 5]; h += '<span class="rxbal">' + r.bal.map((q, i) => { const hh = Math.max(2, Math.min(34, meta[i] * Math.pow(10, q.db / 20))); return '<b' + (q.db < -9 || q.db > 5 ? ' class="x"' : '') + '><u style="bottom:' + meta[i] + 'px"></u><i style="height:' + Math.round(hh) + 'px"></i></b>'; }).join('') + '</span>'; }
      h += '</div>'; }
    if (r.ritmo && r.barras.length) { const x = r.ritmo; h += '<div class="rxg8">' + r.barras.map((bb) => '<span>' + bb.split('').map((c, i) => '<i class="' + (c === '1' ? (i % 4 ? 'g' : 'w') : '') + '"></i>').join('') + '</span>').join('') + '</div>';
      h += '<div class="rxz"><small>PREDECIBLE</small><span><u></u><em class="' + (x.compl < .25 || x.compl > .72 ? 'x' : '') + '" style="left:' + Math.round(Math.max(0, Math.min(1, x.compl)) * 100) + '%"></em></span><small>CAOS</small></div>'; }
    $('rxg').innerHTML = h; const L = $('rxl'); L.textContent = '';
    if (!mal && r.sonando) { const d = document.createElement('div'); d.className = 'rxs'; d.textContent = '✓ limpio'; L.append(d); }
    const corto = { bajar: 'BAJAR', sonido: 'OTRO', frase: '×4', frase8: '×8', dormir: 'DORMIR' };
    for (const it of r.issues.slice(0, 5)) { const d = document.createElement('div'); d.className = 'rxa'; const g = document.createElement('span'); g.className = 'rxag'; g.innerHTML = (it.f[0] ? gli(it.f[0], 13) : '') + '<i></i>' + (it.f[1] ? gli(it.f[1], 13) : ''); const t = document.createElement('span'); t.className = 'rxat'; t.textContent = it.k || it.t; t.title = it.t + ' · ' + it.s; d.append(g, t);
      if (it.f.length) d.addEventListener('click', (e) => { if (e.target.closest('button')) return; sel.clear(); for (const f of it.f) sel.add(f.id); paintUI(); });
      for (const [txt, q, f] of it.acc.slice(0, 1)) { const x = document.createElement('button'); x.textContent = corto[q] || txt; x.title = txt; x.addEventListener('click', () => rxAccion(q, f)); d.append(x); } L.append(d); }
    $('rxn').className = mal ? 'x' : ''; }
  function rxDibuja() { if (!RX.on || !RX.res || MODO === 'tocar') return; g2.save(); g2.lineWidth = 1.2 / S; g2.font = FONT.replace(/[\d.]+px/, (9 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle';
    const linea = (a, b, txt, guion) => { if (!F.includes(a) || !F.includes(b)) return; const [x1, y1] = px(a), [x2, y2] = px(b); g2.strokeStyle = HOT; g2.globalAlpha = .85; g2.setLineDash(guion); g2.beginPath(); g2.moveTo(x1, y1); g2.lineTo(x2, y2); g2.stroke(); g2.setLineDash([]); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, w = g2.measureText(txt).width + 8 / S; g2.globalAlpha = 1; g2.fillStyle = BG; g2.fillRect(mx - w / 2, my - 7 / S, w, 14 / S); g2.fillStyle = HOT; g2.fillText(txt, mx, my); };
    for (const c of RX.res.choques.slice(0, 3)) linea(c.a, c.b, rxHz(c.k), [6 / S, 4 / S]); for (const t of RX.res.tpar.slice(0, 2)) linea(t.a, t.b, 'RASPA', [2 / S, 4 / S]); g2.restore(); }
  function rxPon(on) { RX.on = on === undefined ? !RX.on : on; if (!RX.on) for (const f of F) if (f.au && f.au.an) f.au.an.smoothingTimeConstant = .8; const p = $('rx'); p.classList.toggle('on', RX.on); const ins = $('insp'), est = document.querySelector('.app').classList.contains('est') && ins; if (RX.on) { if (est) ins.prepend(p); else { hojaCierra(p); $('stage').append(p); } for (const o of F) if (o._rx) o._rx.n = 0; rxMedir(); rxPinta(); } }
  { const p = document.createElement('div'); p.id = 'rx'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Radiografía de la canción'); p.innerHTML = '<div class="rxh"><b>RADIOGRAFÍA</b><span id="rxz"></span><i id="rxn"></i><button id="rxx" aria-label="Cerrar radiografía">×</button></div><div id="rxg"></div><div id="rxl"></div>'; $('stage').append(p);
    $('rxx').addEventListener('click', () => rxPon(false)); const bt = document.createElement('button'); bt.id = 'rxb'; bt.style.display = 'none'; bt.addEventListener('click', () => rxPon()); document.body.append(bt);
    setInterval(rxMuestra, 60); setInterval(() => { if (RX.on && MODO !== 'tocar') { rxMedir(); rxPinta(); } }, 700); }

  /* ---------- MIDI para Ableton: una pista por figura de la canción ---------- */
  function midiNota(f) { const t = f.ty; if (KICKS.has(t) || famF(f) === 'kick') return 36; if (CLAPS.has(t)) return 39; if (t === 'rimshot' || t === 'chasquido' || t === 'madera') return 37; if (/snare|caja|gated80|dembow|tr909/.test(t)) return 38; if (t === 'hat' || t === 'guira') return 42;
    if (t === 'ride') return 51; if (t === 'crash' || t === 'impacto') return 49; if (/shaker|maraca|guasa|guacharaca/.test(t)) return 70; if (t === 'pandereta' || t === 'tamburello') return 54; if (t === 'cencerro' || t === 'agogo' || t === 'campana') return 56; if (t === 'bongo') return 60; if (/conga|cununo|djembe|tabla|darbuka/.test(t)) return 63; if (/tom|surdo|taiko|timbal/.test(t)) return 45; if (t === 'claves') return 75; return 37; }
  function midiArchivo(g0, nb, nombre) { const z = focoZ(), figs = F.filter((f) => !f.in && !f.mu && !f._off && (!BAR.length || enZ(f, z))), STEPT = 24, N = nb * 16;
    const vlq = (n) => { const b = [n & 127]; n >>= 7; while (n) { b.unshift((n & 127) | 128); n >>= 7; } return b; }, u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    const txt = (tp, t) => { const b = [...new TextEncoder().encode(String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/g, '-'))]; return [255, tp, ...vlq(b.length), ...b]; };
    const pista = (ev) => { ev.sort((a, b) => a[0] - b[0] || a[2] - b[2]); const o = []; let t = 0; for (const [tk, by] of ev) { o.push(...vlq(tk - t), ...by); t = tk; } o.push(0, 255, 47, 0); return [77, 84, 114, 107, ...u32(o.length), ...o]; };
    const us = Math.round(60000000 / BR.bpm), root = 48 + ((pcDe(BR.key) + 9) % 12), T = [pista([[0, txt(3, nombre + ' · ' + Math.round(BR.bpm) + ' BPM'), 0], [0, [255, 81, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255], 0], [0, [255, 88, 4, 4, 2, 24, 8], 0]])];
    let ch = 0; for (const f of figs) { const bat = rxCorto(f), c = bat ? 9 : (ch++ % 9), ev = [[0, txt(3, LBL[f.ty] + ' ' + idOf(f)), 0]], nota = (n, a, b, v) => { n = Math.max(0, Math.min(127, n)); ev.push([a * STEPT, [144 | c, n, Math.max(1, Math.min(127, Math.round(v * 112)))], 1]); ev.push([b * STEPT - 1, [128 | c, n, 0], 0]); };
      if (samp(f) && f.ty !== 'drone') { const r0 = f.rsp, on = []; for (let q = 0; q < N; q++) { let v = 0; try { v = plays(f, g0 + q); } catch (e) {} if (v) on.push([q, v]); } f.rsp = r0;
        on.forEach(([q, v], i) => { const fin = bat ? q + 1 : Math.min(N, on[i + 1] ? on[i + 1][0] : q + 4, q + 4), bar = Math.floor((g0 + q) / 16), d = degAt(bar);
          if (bat) nota(midiNota(f), q, fin, v); else { const base = root + (famF(f) === 'baj' ? -12 : 12) + semi(d); nota(base, q, fin, v); if (/acorde|pad|organo|piano|cuerdas|prophet|dx7|rhodes|hammond|stab/.test(f.ty)) { nota(root + 12 + semi(d + 2), q, fin, v * .9); nota(root + 12 + semi(d + 4), q, fin, v * .9); } } }); }
      else { for (let m = 0; m < nb; m++) { const d = degAt(Math.floor(g0 / 16) + m); nota(root + (f.ty === 'bajo' ? -12 : f.ty === 'acido' ? 0 : 12) + semi(d), m * 16, m * 16 + 16, .8); } } // guía: la raíz del acorde en cada compás
      T.push(pista(ev)); }
    const head = [77, 84, 104, 100, 0, 0, 0, 6, 0, 1, (T.length >> 8) & 255, T.length & 255, 0, 96]; return new Uint8Array(head.concat(...T)); }

  /* ---------- COPILOTO: calcula la transición y, si quieres, la hace sola ---------- */
  const CP = { on: false, de: 'a', a: 'b', t0: 0, bar0: 0, n: 16, corte: -1, fase: 0, cad: 0, modo: 'capas', capa: null };
  try { const m = localStorage.getItem('lienzo-cp-modo'); if (m === 'fundido' || m === 'capas') CP.modo = m; } catch (e) {}
  const capaDe = (f) => { const fa = famF(f); if (fa === 'kick' || KICKS.has(f.ty)) return 'kick'; if (fa === 'baj' || f.ty === 'bajo' || f.ty === 'acido' || FBAJ.has(f.ty)) return 'baj'; if (fa === 'per' || FPER.has(f.ty) || CLAPS.has(f.ty)) return 'per'; return 'mel'; };
  const CAPIN = { per: 0, mel: .25, baj: .5, kick: .5 }, CAPOUT = { kick: .5, baj: .5, mel: .625, per: .75 }; // entra: percusión, melodía, y en la mitad kick + bajo juntos · sale al revés
  function capaG(f, k) { const u = CP.capa, w = 1 / CP.n, c = capaDe(f), r = (t) => Math.max(0, Math.min(1, (u - t) / w)); if (k === CP.a) return c === 'kick' || c === 'baj' ? (CP.swap ? 1 : 0) : r(CAPIN[c]); if (k === CP.de) return c === 'kick' || c === 'baj' ? (CP.swap ? 0 : 1) : 1 - r(CAPOUT[c]); return 0; } // graves: cambio seco en el compás; lo demás, en un compás const CADS = [0, 16, 32, 64];
  function deckBandas(b) { const e = [0, 0, 0]; if (!b) return e; for (const f of F) { if (f.in || f.mu || barrioDe(f) !== b) continue; const g = MIX[f.ty] * Math.pow(f.vol, 1.5);
      if (f._rx && f._rx.n > 5) { const t = [0, 0, 0]; for (let k = 0; k < 24; k++) { const c = Math.sqrt(RXB[k] * RXB[k + 1]); t[c < 250 ? 0 : c < 4000 ? 1 : 2] += f._rx.b[k]; } const T = t[0] + t[1] + t[2] || 1; for (let i = 0; i < 3; i++) e[i] += g * t[i] / T; } // medido por la radiografía
      else { const fa = famF(f), pr = fa === 'kick' || fa === 'baj' || f.ty === 'bajo' ? [.8, .18, .02] : /hat|shaker|ride|crash|clap|palm|pander/.test(f.ty) ? [.02, .28, .7] : fa === 'per' ? [.15, .6, .25] : [.12, .75, .13]; for (let i = 0; i < 3; i++) e[i] += g * pr[i]; } } // si no, estimado por familia
    return e; }
  function cpPlan() { const de = MZ.xf < .5 ? 'a' : 'b', a = de === 'a' ? 'b' : 'a', A = mzBar(de), B = mzBar(a); if (!A || !B) return null; const da = setDatos(A), db = setDatos(B), dk = dTono(da, db), dt = dTempo(da, db);
    const ea = deckBandas(A), eb = deckBandas(B), ch = [0, 1, 2].map((i) => Math.min(ea[i], eb[i]) * (i === 0 && MZ.ayuda ? .5 : 1)), corte = ch.indexOf(Math.max(...ch)); // la banda donde más se pisan
    const n = dk <= 1 && dt <= 2 ? 8 : dk > 2 || dt > 6 ? 32 : 16; // más lejos en tono o tempo = transición más larga
    return { de, a, A, B, n, corte: Math.max(...ch) > 1e-6 ? corte : -1, dk, dt, bpm: [da.bpm, db.bpm] }; }
  function cpMezclar() { if (CP.on) return cpParar('cancelada'); if (!playing) return toast('MEZCLAR', 'dale PLAY primero', 1); const p = cpPlan(); if (!p) return toast('MEZCLAR', 'carga una canción en cada deck', 1);
    const nb = MZ.bar - (MZ.bar % 8) + 8; Object.assign(CP, { on: true, de: p.de, a: p.a, n: p.n, corte: CP.modo === 'capas' ? -1 : p.corte, bar0: nb, t0: start + nb * 16 * STEP, fase: 0, xf0: MZ.xf, capa: null, swap: false, modoAct: CP.modo }); // empieza en el 1 de la próxima frase
    toast('COPILOTO', 'de ' + bNombre(p.A) + ' a ' + bNombre(p.B) + ' en ' + p.n + ' compases' + (CP.modo === 'capas' ? ' · por capas: percusión, melodía y en la mitad kick + bajo' : p.corte >= 0 ? ' · cortando ' + ['graves', 'medios', 'agudos'][p.corte] : ''), 1); paintMz(); }
  function cpParar(por) { if (!CP.on) return; CP.on = false; CP.capa = null; for (const k of ['a', 'b']) if (CP.corte >= 0) MZ.d[k].eq[CP.corte] = 1; liveParams(); paintMz(); if (por) toast('COPILOTO', por, 1); }
  function cpTick() { if (!CP.on || !ctx || !playing) return; const dur = CP.n * 16 * STEP, u = (ctx.currentTime - CP.t0) / dur; if (u < 0) return; const v = Math.min(1, u), to = CP.a === 'b' ? 1 : 0;
    if (CP.modoAct === 'capas' && !CP.swap && v + .4 / dur >= .5) { CP.swap = true; const tm = CP.t0 + dur / 2; for (const f of F) { const a2 = f.au, k = a2 && deckDe(barrioDe(f)), c = a2 && capaDe(f); if (!a2 || !a2.xg || !k || (c !== 'kick' && c !== 'baj')) continue; const x = k === CP.a ? 1 : 0; a2.xg.gain.cancelScheduledValues(tm); a2.xg.gain.setValueAtTime(x, tm); a2.xgv = x; } } // kick y bajo cambian en la muestra exacta del compás de la mitad
    if (CP.modoAct === 'capas') { CP.capa = v; MZ.xf = v < .5 ? (to ? .49 : .51) : (to ? .51 : .49); } else MZ.xf = CP.xf0 + (to - CP.xf0) * v; // en capas los dos decks quedan abiertos y manda cada familia
    if (u >= 1 && CP.modoAct === 'capas') { CP.capa = null; MZ.xf = to; } const xi = $('mzxf'); if (xi) xi.value = Math.round(MZ.xf * 100);
    if (CP.corte >= 0 && !(CP.corte === 0 && MZ.ayuda)) { const k = CP.corte; MZ.d[CP.a].eq[k] = v < .5 ? 0 : 1; MZ.d[CP.de].eq[k] = v >= .5 && v < 1 ? 0 : 1; } // la que entra sin esa banda hasta la mitad; después se la quita a la que sale
    if (u >= 1) { CP.on = false; MZ.d[CP.a].eq = [1, 1, 1]; MZ.d[CP.de].eq = [1, 1, 1]; mzGuarda(); toast('COPILOTO', 'listo: manda ' + bNombre(mzBar(CP.a)), 1); } liveParams(); }
  function cpCompas(bar) { if (!CP.cad || CP.on || !playing || MODO !== 'tocar' || bar % 8 || BAR.length < 2) return; const de = MZ.xf < .5 ? 'a' : 'b', a = de === 'a' ? 'b' : 'a', A = mzBar(de); if (!A) return;
    if (bar - (MZ.domBar || 0) < CP.cad) return; const i = BAR.indexOf(A); if (i >= BAR.length - 1) { CP.cad = 0; toast('CADENA', 'fin del set', 1); return paintMz(); } // la canción ya sonó lo suyo: viene la siguiente
    const sig = BAR[i + 1]; if (MZ[a] !== sig.id) mzCarga(a, sig.id); setTimeout(cpMezclar, 30); }
  function cpPinta() { const p = cpPlan(), bx = $('cpb'), cx = $('cpc'), ix = $('cpi'); if (!bx) return; const n = CP.on ? CP.n : p ? p.n : 16, u = CP.on && ctx ? Math.max(0, Math.min(1, (ctx.currentTime - CP.t0) / (CP.n * 16 * STEP))) : 0;
    bx.innerHTML = Array.from({ length: 16 }, (_, i) => '<i class="' + (CP.on && (i + 1) / 16 <= u + 1e-6 ? 'on' : '') + '"></i>').join('') + '<small>' + n + '</small>'; bx.title = 'plan: ' + n + ' compases';
    const corte = CP.modo === 'capas' && !CP.on ? -1 : CP.on ? CP.corte : p ? p.corte : -1; cx.innerHTML = ['G', 'M', 'A'].map((t, i) => '<i class="' + (i === corte ? 'x' : '') + '">' + t + '</i>').join('');
    ix.innerHTML = p ? '<i class="' + (p.dk <= 1 ? '' : 'x') + '"></i><i class="' + (p.dt <= 4 ? '' : 'x') + '"></i>' : ''; ix.title = p ? 'tono ' + (p.dk <= 1 ? 'vecino' : 'lejos') + ' · tempo ' + p.bpm.join(' → ') : '';
    $('mzcpb').textContent = CP.on ? (u > 0 ? 'CANCELAR' : 'EN EL 1 ·') : 'MEZCLAR ▸'; $('mzcpb').classList.toggle('on', CP.on); $('mzcpm').textContent = CP.modo === 'capas' ? '≡ CAPAS' : '◐ FUNDIDO'; $('mzcad').textContent = CP.cad ? 'CADENA ' + CP.cad : 'CADENA'; $('mzcad').classList.toggle('on', !!CP.cad); }
  { $('mzcpm').addEventListener('click', () => { if (CP.on) return; CP.modo = CP.modo === 'capas' ? 'fundido' : 'capas'; try { localStorage.setItem('lienzo-cp-modo', CP.modo); } catch (e) {} paintMz(); toast('TRANSICIÓN', CP.modo === 'capas' ? 'CAPAS: entra por familias y kick + bajo cambian juntos en la mitad' : 'FUNDIDO: el crossfader pasa de a poco y corta la banda que más choca', 1); }); $('mzcpb').addEventListener('click', cpMezclar); $('mzcad').addEventListener('click', () => { CP.cad = CADS[(CADS.indexOf(CP.cad) + 1) % CADS.length]; MZ.domBar = MZ.bar; paintMz(); toast('CADENA', CP.cad ? 'cada canción suena ' + CP.cad + ' compases y pasa sola a la siguiente del set' : 'apagada', 1); }); }

  /* ---------- PRE-ESCUCHA: oír un deck en audífonos antes de que suene en la sala ---------- */
  const CUE = { modo: 'no', mix: 0, on: { a: false, b: false }, bus: null, sala: null, nodos: [], el: null, devs: [] };
  try { const q = JSON.parse(localStorage.getItem('lienzo-cue') || 'null'); if (q) { if (typeof q.modo === 'string') CUE.modo = q.modo; if (q.mix >= 0 && q.mix <= 1) CUE.mix = +q.mix; } } catch (e) {}
  const cueGuarda = () => { try { localStorage.setItem('lienzo-cue', JSON.stringify({ modo: CUE.modo, mix: CUE.mix })); } catch (e) {} };
  function cueIni() { CUE.sala = ctx.createGain(); CUE.bus = ctx.createGain(); cueRuta(); return CUE.sala; }
  function cueNombre() { const m = CUE.modo; return m === 'no' ? 'NO' : m === 'dividir' ? 'DIVIDIR I/D' : m === '34' ? 'SALIDAS 3-4' : 'OTRA SALIDA'; }
  function cueRuta() { if (!ctx || !CUE.sala) return; for (const n of CUE.nodos) { try { n.disconnect(); } catch (e) {} } CUE.nodos = []; try { CUE.sala.disconnect(); } catch (e) {} try { CUE.bus.disconnect(); } catch (e) {} if (CUE.el) { try { CUE.el.pause(); CUE.el.srcObject = null; } catch (e) {} }
    const d = ctx.destination, m = CUE.modo; if (m === '34' && d.maxChannelCount < 4) CUE.modo = 'dividir';
    const hp = ctx.createGain(), cg = ctx.createGain(), sg = ctx.createGain(); cg.gain.value = 1 - CUE.mix; sg.gain.value = CUE.mix; CUE.bus.connect(cg); CUE.sala.connect(sg); cg.connect(hp); sg.connect(hp); CUE.nodos.push(hp, cg, sg); CUE.cg = cg; CUE.sg = sg; // audífonos = pre-escucha y sala, a tu gusto
    const mono = (src) => { const g = ctx.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; g.channelInterpretation = 'speakers'; src.connect(g); CUE.nodos.push(g); return g; };
    try { if (CUE.modo === 'dividir') { d.channelCount = 2; d.channelInterpretation = 'speakers'; const mg = ctx.createChannelMerger(2); mono(CUE.sala).connect(mg, 0, 0); mono(hp).connect(mg, 0, 1); mg.connect(d); CUE.nodos.push(mg); return; } // un solo cable: sala por la izquierda, audífonos por la derecha
      if (CUE.modo === '34') { d.channelCount = 4; d.channelCountMode = 'explicit'; d.channelInterpretation = 'discrete'; const s1 = ctx.createChannelSplitter(2), s2 = ctx.createChannelSplitter(2), mg = ctx.createChannelMerger(4); CUE.sala.connect(s1); hp.connect(s2); s1.connect(mg, 0, 0); s1.connect(mg, 1, 1); s2.connect(mg, 0, 2); s2.connect(mg, 1, 3); mg.connect(d); CUE.nodos.push(s1, s2, mg); return; } // interfaz: sala 1-2, audífonos 3-4
    } catch (e) { CUE.modo = 'no'; }
    try { d.channelCount = 2; d.channelInterpretation = 'speakers'; } catch (e) {} CUE.sala.connect(d);
    if (CUE.modo.startsWith('dev:')) { const ms = ctx.createMediaStreamDestination(); hp.connect(ms); CUE.nodos.push(ms); if (!CUE.el) CUE.el = new Audio(); CUE.el.srcObject = ms.stream; const id = CUE.modo.slice(4); (CUE.el.setSinkId ? CUE.el.setSinkId(id) : Promise.reject(new Error('x'))).then(() => CUE.el.play()).catch(() => toast('AUDÍFONOS', 'no se pudo usar esa salida', 1)); } }
  function cueModo(m) { CUE.modo = m; cueGuarda(); cueRuta(); liveParams(); paintMz(); toast('AUDÍFONOS', m === 'no' ? 'sin pre-escucha' : m === 'dividir' ? 'sala por la izquierda, audífonos por la derecha · usa un cable divisor' : m === '34' ? 'sala por 1-2, audífonos por 3-4' : 'audífonos por la otra salida', 1); }
  async function cueMenu() { const lista = document.querySelector('#mz .mzl'); if (!lista) return; if (lista.dataset.k === 'cue' && lista.classList.contains('on')) { lista.classList.remove('on'); return; } lista.dataset.k = 'cue'; lista.textContent = '';
    const op = (v, t) => { const y = document.createElement('button'); y.dataset.cm = v; y.textContent = t; y.classList.toggle('on', CUE.modo === v); lista.append(y); };
    op('no', 'SIN PRE-ESCUCHA'); op('dividir', 'DIVIDIR · SALA IZQ · AUDÍFONOS DER'); if (ctx && ctx.destination.maxChannelCount >= 4) op('34', 'INTERFAZ · SALA 1-2 · AUDÍFONOS 3-4');
    try { if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices && 'setSinkId' in HTMLMediaElement.prototype) { let n = 0; for (const dv of await navigator.mediaDevices.enumerateDevices()) if (dv.kind === 'audiooutput' && dv.deviceId !== 'default' && dv.deviceId !== 'communications') op('dev:' + dv.deviceId, 'AUDÍFONOS EN: ' + (dv.label || 'SALIDA ' + (++n)).toUpperCase().slice(0, 28)); } } catch (e) {}
    lista.classList.add('on'); }
  { const hm = $('mzhpm'); hm.addEventListener('input', () => { CUE.mix = +hm.value / 100; cueGuarda(); if (CUE.cg) { CUE.cg.gain.setTargetAtTime(1 - CUE.mix, ctx.currentTime, .02); CUE.sg.gain.setTargetAtTime(CUE.mix, ctx.currentTime, .02); } }); }

  /* ---------- MIDI (MiniLab u otro): APRENDER une un control de la mezcla con una perilla o un pad ---------- */
  const MIDI = { acc: null, ins: 0, nom: '', learn: false, sel: null, map: {}, btn: {} };
  try { MIDI.map = JSON.parse(localStorage.getItem('lienzo-midi') || '{}') || {}; } catch (e) {}
  const midiGuarda = () => { try { localStorage.setItem('lienzo-midi', JSON.stringify(MIDI.map)); } catch (e) {} };
  const MIDN = { cpm: 'MEZCLAR', cue: 'AUDÍFONOS', e0: 'ESCENA 1', e1: 'ESCENA 2', e2: 'ESCENA 3', e3: 'ESCENA 4', e4: 'ESCENA 5', e5: 'ESCENA 6', e6: 'ESCENA 7', e7: 'ESCENA 8', xf: 'CROSSFADER', m1: 'TEMPO −', p1: 'TEMPO +', ay: 'AYUDA', fl: 'FILTRO', vol: 'VOL', eco: 'ECO', q0: 'GRAVES', q1: 'MEDIOS', q2: 'AGUDOS', sig: 'SIGUIENTE' };
  const midiNombre = (id) => { const [k, c] = id.includes('.') ? id.split('.') : [null, id]; return (MIDN[c] || c) + (k ? ' ' + k.toUpperCase() : ''); };
  function midiEl(id) { if (id === 'cpm') return $('mzcpb'); if (id === 'xf') return $('mzxf'); if (id === 'm1' || id === 'p1' || id === 'ay') return $('mz' + id); const [k, c] = id.split('.'), d = document.querySelector('#mz .mzd[data-k=' + k + ']'); if (!d) return null;
    if (c === 'fl' || c === 'vol' || c === 'eco') return d.querySelector('[data-' + c + ']'); if (c === 'sig') return d.querySelector('.mzs'); if (/^q[0-2]$/.test(c)) return d.querySelector('[data-q="' + c[1] + '"]'); if (/^e[0-7]$/.test(c)) return d.querySelector('[data-e="' + c[1] + '"]'); if (c === 'cue') return d.querySelector('.mzq'); return null; }
  function midiId(el) { if (!el) return null; if (el.id === 'mzcpb') return 'cpm'; if (el.id === 'mzxf') return 'xf'; if (el.id === 'mzm1' || el.id === 'mzp1' || el.id === 'mzay') return el.id.slice(2); const d = el.closest('.mzd'); if (!d) return null; const k = d.dataset.k;
    if (el.dataset.fl !== undefined) return k + '.fl'; if (el.dataset.vol !== undefined) return k + '.vol'; if (el.dataset.eco !== undefined) return k + '.eco'; if (el.dataset.q !== undefined) return k + '.q' + el.dataset.q; if (el.classList.contains('mzs')) return k + '.sig'; if (el.dataset.e !== undefined) return k + '.e' + el.dataset.e; if (el.classList.contains('mzq')) return k + '.cue'; return null; }
  const midiTexto = () => (MIDI.sel ? '→ ' + midiNombre(MIDI.sel) : 'APRENDER');
  function midiMsg(d) { const st = d[0] & 0xf0, ch = d[0] & 15; let key, val, press;
    if (st === 0xb0) { key = 'c' + ch + ':' + d[1]; val = d[2]; press = d[2] >= 64; } else if (st === 0x90 && d[2] > 0) { key = 'n' + ch + ':' + d[1]; val = 127; press = true; } else return;
    if (MIDI.learn && MIDI.sel) { for (const q in MIDI.map) if (MIDI.map[q] === MIDI.sel) delete MIDI.map[q]; MIDI.map[key] = MIDI.sel; midiGuarda(); toast('MIDI', midiNombre(MIDI.sel) + ' ← ' + (key[0] === 'c' ? 'perilla ' + d[1] : 'pad ' + d[1]), 1); MIDI.sel = null; MIDI.btn[key] = press; paintMz(); return; }
    if (MODO !== 'tocar') return; const id = MIDI.map[key], el = id && midiEl(id); if (!el) return;
    if (el.type === 'range') { const mn = +el.min, mx = +el.max; el.value = Math.round(mn + (mx - mn) * val / 127); el.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (key[0] === 'c') { const era = MIDI.btn[key]; MIDI.btn[key] = press; if (!press || era) return; } el.click(); }
  async function midiCon(callado) { if (!navigator.requestMIDIAccess) return callado || toast('MIDI', 'este navegador no tiene MIDI: usa Chrome en la compu', 1);
    try { MIDI.acc = await navigator.requestMIDIAccess(); } catch (e) { return callado || toast('MIDI', 'sin permiso para MIDI', 1); }
    const ata = () => { let n = 0, nom = ''; for (const i of MIDI.acc.inputs.values()) { i.onmidimessage = (ev) => midiMsg(ev.data); n++; if (!nom) nom = i.name || 'MIDI'; } MIDI.ins = n; MIDI.nom = nom; paintMz(); };
    ata(); MIDI.acc.onstatechange = ata; try { localStorage.setItem('lienzo-midi-on', '1'); } catch (e) {}
    if (!callado) toast('MIDI', MIDI.ins ? 'conectado: ' + MIDI.nom + (Object.keys(MIDI.map).length ? '' : ' · toca MIDI otra vez para APRENDER') : 'no veo ningún equipo · conecta el MiniLab por USB', 1); }
  function paintMidi() { const b = $('mzmi'), p = $('mz'); if (!b || !p) return; b.style.display = navigator.requestMIDIAccess ? '' : 'none'; b.textContent = MIDI.learn ? 'LISTO' : !MIDI.acc ? 'MIDI' : 'MIDI ' + (MIDI.ins ? '●' : '○'); b.classList.toggle('on', MIDI.learn); p.classList.toggle('mllrn', MIDI.learn);
    const usados = new Set(Object.values(MIDI.map)); p.querySelectorAll('input,button').forEach((x) => { const id = midiId(x); x.classList.toggle('mlsel', !!id && id === MIDI.sel); x.classList.toggle('mlmap', !!id && usados.has(id)); }); }
  function mzSig(k) { if (!BAR.length) return; const i = BAR.findIndex((q) => q.id === MZ[k]), o = MZ[k === 'a' ? 'b' : 'a']; for (let j = 1; j <= BAR.length; j++) { const b = BAR[(Math.max(i, 0) + j) % BAR.length]; if (b.id !== o && b.id !== MZ[k]) return mzCarga(k, b.id); } toast('SIGUIENTE', 'no hay otro barrio libre', 1); }
  { const p = $('mz');
    $('mzmi').addEventListener('click', () => { if (!MIDI.acc) return midiCon(); MIDI.learn = !MIDI.learn; MIDI.sel = null; paintMz(); if (MIDI.learn) toast('APRENDER', 'toca un control (filtro, crossfader, corte…) y mueve la perilla o el pad · toca dos veces un control para soltarlo', 1); });
    p.addEventListener('pointerdown', (e) => { if (!MIDI.learn) return; const id = midiId(e.target.closest('input,button')); if (!id) return; e.preventDefault(); e.stopPropagation();
      if (MIDI.sel === id) { let q = 0; for (const k in MIDI.map) if (MIDI.map[k] === id) { delete MIDI.map[k]; q++; } midiGuarda(); MIDI.sel = null; if (q) toast('MIDI', midiNombre(id) + ' quedó sin perilla', 1); } else MIDI.sel = id; paintMz(); }, true);
    for (const ev of ['click', 'input']) p.addEventListener(ev, (e) => { if (MIDI.learn && midiId(e.target.closest('input,button'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    setTimeout(() => { let on = false; try { on = localStorage.getItem('lienzo-midi-on') === '1'; } catch (e) {} if (on) midiCon(true); }, 0); }
  { const mx = document.createElement('button'); mx.id = 'mapx'; mx.style.display = 'none'; mx.addEventListener('click', mapaAgranda); document.body.append(mx);
    const NOV = [['v118', 'SIN CONTRADICCIONES: ↶ deshace justo lo último, sea lo que sea: un sonido, mover, agregar o borrar figuras, crear o borrar una canción, sus escenas o su tamaño. Un arrastre o un deslizador cuenta como un solo paso, y cambiar de escena no ensucia el deshacer. Nuevo ↷ para rehacer (Ctrl/Cmd + Shift + Z o Ctrl + Y), aparece solo cuando hay algo que rehacer. Borrar una figura la quita de todas las escenas de su canción (antes revivía al cambiar de escena). BORRAR CANCIÓN (dos toques para confirmar) borra la canción con sus figuras y escenas; antes dejaba las figuras sueltas. La semilla de cada sonido queda fija: ya no suena distinto al cambiar de escena. CANCIONES GRANDES: en el panel de la canción, TAMAÑO es un deslizador que la agranda hasta unas 8 veces lo de antes, con sus figuras y escenas; si no cabe, el mapa crece solo.'], ['v117', 'GUARDADO: lo que cambias en una figura (sonido, tamaño, color, pasos, posición) ahora queda en todas las escenas de esa canción: vas a la escena 1, vuelves a la 2 y sigue tu cambio. Por escena solo cambia qué figuras están y cuáles duermen. La escena en la que estás se guarda sola. En el panel de la canción ves ✓ GUARDADO hace X s y dónde (este navegador, la nube o tu cuenta). El selector de 20 sonidos marca y activa justo el que tocas (en la compu se equivocaba porque son 2 filas). Fuera los ecos en los bordes del lienzo. SELECCIONAR TODO + BORRAR deja el lienzo vacío de verdad: figuras y canciones; ↶ lo devuelve y también queda en RESPALDOS.'], ['v116', 'SIN SILENCIOS Y CON LOOP: encontré por qué se quedaba mudo. Cuando cargabas una canción y pasabas el crossfader hacia ella antes de que entrara (espera el 1 de la frase, hasta 8 compases), el otro deck ya había bajado: segundos de nada. Ahora, mientras un deck espera, el otro suena entero; y si pasas el crossfader hacia el que espera, entra en el próximo compás. Además hay un salvavidas: cada segundo revisa la salida; si el audio se suspende lo despierta, y si aparece un valor roto o silencio cuando debería sonar, rearma el audio solo. LOOP: en CABINA toca una de las 8 secciones del deck y queda en loop (borde naranja que respira y ⟳); el deck dice ⟳ LOOP 3 · DROP. Tócala otra vez para soltarla y que siga el arreglo.'], ['v115', 'SIMPLIFY: los estilos se limpiaron: 340 líneas que no hacían nada fuera y los forzados bajaron de 184 a 37, sin cambiar cómo se ve (comprobado en 33 pantallas). Menos botones: las familias de sonidos son un selector, el zoom tiene 4, el género y el tono de abajo ya no se repiten (están en el panel de la canción) y OÍDO pasó a AVANZADO. RESPALDO automático: cada 2 minutos, si cambiaste algo, se guarda una copia (las últimas 30) en ⋯ → CANCIONES → RESPALDOS, y en Chrome de la compu también en una carpeta tuya (CARPETA AUTOMÁTICA). En SET arrastras un punto de la curva de energía para cambiar el orden. En CABINA las escenas de cada deck son la tira del arreglo: ancho = largo, alto = energía, naranja = por dónde va. En AVANZADO aparece abajo a la izquierda cuántos cuadros por segundo dibuja tu compu.'], ['v114', 'ESTABLE: las escenas ahora se guardan compactas (con 19 canciones pasaron de 295 a 68 KB: el navegador ya no se llena) y lo guardado de antes se convierte solo. Si alguna vez no se puede guardar, sale un aviso. Solo se dibujan las figuras que están en pantalla. En el ARREGLO, la escena que suena se va llenando de naranja hasta pasar a la siguiente. Cuando una canción se ve chica en el mapa, muestra cinco barritas: kick · percusión · bajo · acordes · melodía. Botones de escenas y pestañas de sonidos más altos en la compu.'], ['v113', 'DIEZ MÁS, CON TU MYTHICALSET DE GUÍA (temas originales, inspirados en esos sonidos): ♫ CHICLE y ♫ HOLLYWOOD (lo-fi house con swing, tipo Sweely / S. Fidelity), ♫ SURCO (minimal que rueda, tipo Traumer), ♫ HONGO (minimal juguetón, tipo Axel Boman), ♫ TERCIOPELO (tech house con voz, tipo Green Velvet), ♫ ÁCIDA (acid disco, tipo Make A Dance), ♫ SOMBRA (dark disco, tipo Jennifer Cardini), ♫ FRENO (UK breaks, tipo K-Lone), ♫ MADRUGADA (hard groove de las 3 AM) y ♫ BRASA (afro deep, tipo HOVR). Van de 1A a 10A en la rueda: siguen a las 5 de minimal. Dos géneros nuevos: LO-FI HOUSE (127) y DARK DISCO (120).'], ['v112', 'CINCO DE MINIMAL CON GROOVE: en ＋ NUEVA CANCIÓN están ♫ GRANO (8A), ♫ MADERA (9A), ♫ LUPA (10A), ♫ HILO (11A) y ♫ PULSO (12A), todas a 124 en el género nuevo MINIMAL GROOVE: minimal con swing (las semicorcheas pares llegan un poco tarde). El groove sale de tres cosas: el swing, percusiones con ciclos de 7, 9, 12 y 15 pasos que se van corriendo contra el compás de 16 (nunca suenan igual dos compases seguidos) y golpes que cambian en la 2.ª o 4.ª vuelta. Bajo siempre fuera del kick. Siguen la rueda de Camelot en orden, así que se mezclan una tras otra.'], ['v111', 'CABINA FLUIDA: encontré por qué se trababa al ir de una canción a otra. La app guarda los sonidos ya hechos, pero cuando pasaban de 48 los borraba TODOS de golpe; con la tercera canción se pasaba y tenía que rehacer todo mientras sonaba. Ahora guarda hasta 220 y solo suelta los que menos usas. Además: lo que se carga en un deck se prepara de a poco, el deck que está apagado (crossfader al otro lado y sin audífonos) no trabaja, la SALA de cada figura ahora es una sola compartida (antes cada figura tenía la suya y pesaba mucho) y la cabina programa la música un poco más adelante para que un momento ocupado de la compu no corte. En mis pruebas: 3 veces menos trabas. Y los paneles: con ⧉ en la barra de MEZCLA unes A · MEZCLA · B en una sola consola que se mueve entera; otra vez ⧉ y quedan sueltos. Sueltos, se pegan como imán si los acercas de lado.'], ['v110', 'PRODUCTO: tres espacios arriba. ESTUDIO para crear (en el celular es lo único: una línea ◀ CANCIÓN ▶ para pasar de canción y abajo SONIDOS · PASOS · ESCENAS · GRABAR al alcance del pulgar). SET (en la compu) es el mismo lienzo visto como set: el número de orden en cada canción, flechas entre ellas (naranja si la transición no fluye), y a la derecha fluidez, duración, curva de energía, ORDENAR y PUENTE. CABINA es tocar: decks, mezcla, frase grande y medidor de SALA. En ESTUDIO la derecha muestra la canción donde estás (tono, género, energía, escenas, salud) y abajo el ARREGLO: cada escena con nombre y su largo (4, 8, 16 o 32 compases, toca el número chico); ▶ ARREGLO avanza sola respetando esos largos. ARMAR ESCENAS arma intro, groove, subida, drop, drop B, break, drop final y salida desde lo que tengas. MOTOR, AUTO y VIVO se esconden en ⋯ → AVANZADO.'], ['v109', 'MODO CDJ Y CAMELOT: en TOCAR el deck A va a la izquierda y el B a la derecha. En la compu son paneles flotantes: los arrastras de su barra, los achicas con – y vuelven a su lugar con doble clic. Las canciones no se cargan solas: cada deck tiene su lista y tú subes la que quieres, como en un CDJ. Arriba van las que mezclan bien con el otro deck (★) y abajo de la mezcla aparece SIGUE con la mejor opción. Cada canción muestra su código Camelot (4A, 5A…) con su color, en el mapa y en el set, y entre las que mezclan bien hay una línea punteada. Ahora puedes agarrar una canción entera por su nombre o por el borde del círculo y moverla con todas sus figuras; no se monta encima de otra. Y dos canciones nuevas: ♫ NEÓN (tech house 125, Sol menor, 6A) y ♫ RAÍZ (afro house 122, Re menor, 7A): con BERLÍN (4A) y HORIZONTE (5A) arman un set que sube por la rueda de Camelot.'], ['v108', 'DOS CANCIONES DE CLUB YA ARMADAS: en ＋ NUEVA CANCIÓN aparecen ♫ BERLÍN (techno a 132 en Fa menor: kick sucio, rumble en contratiempo, hat abierto, rim sincopado, 303 con pasaaltos, stab dub) y ♫ HORIZONTE (melodic techno a 122 en Do menor: bajo rodante, arpegio de 12 contra 16, pad, lead con eco). Cada una trae 8 escenas: intro, groove, subida, drop, drop B, break, drop final y salida; la cadena las pasa sola cada 16 compases. Las afiné con la radiografía: ningún choque en los drops. Además, segunda tanda de identidad: los claps (grande, palmas, gate, flam, trap), el kick techno, el grito, el yeah y el synthwave ahora suenan distintos entre sí.'], ['v107', 'TRANSICIÓN POR CAPAS: junto a MEZCLAR ▸ elige ≡ CAPAS o ◐ FUNDIDO. En CAPAS la canción que entra llega por familias, como lo haría un DJ con los tres EQ pero figura por figura: primero la percusión, después la melodía, y en la mitad exacta (en el compás) cambian juntos el kick y el bajo; la que sale se va en el orden contrario. Así nunca suenan dos kicks ni dos bajos a la vez. FUNDIDO es el de antes. CADENA usa el modo elegido.'], ['v106', 'ABLETON: en GRABAR (●) toca ▣ ABLETON. Graba 8 compases de la canción desde el próximo compás y baja un ZIP con la mezcla, los stems (6 familias) y un MIDI con una pista por figura, todo con el nombre de la canción, el tempo y el tono. La batería va en notas GM para un Drum Rack; las figuras con tono siguen la progresión de la canción. Adentro va un LEEME con los pasos para abrirlo en Ableton. Solo en la compu.'], ['v105', 'COPILOTO EN TOCAR: debajo del crossfader está el plan de la transición: cuántos compases dura (8 si tono y tempo están cerca, 16 o 32 si están lejos), qué banda cortar (G, M o A: donde las dos canciones más se pisan) y si tono y tempo están cerca. MEZCLAR ▸ hace la transición sola desde el 1 de la próxima frase: mueve el crossfader de a poco y corta la banda calculada (la que entra llega sin ella hasta la mitad, después se le quita a la que sale). CADENA arma el set solo: cada canción suena 16, 32 o 64 compases y pasa sola a la siguiente del orden del set. Mover el crossfader a mano cancela. MEZCLAR se puede asignar al MiniLab.'], ['v104', 'RUEDA DEL SET: entre cada canción del set hay tres cuadritos (tono · tempo · energía); naranja = salto grande. ORDENAR busca el orden más suave con matemática: tonos vecinos en el círculo de quintas, tempo parecido y la energía siguiendo una curva (OLA con la cumbre al 62 %, SUBIR o MESETA), y muestra la FLUIDEZ del set. RUEDA EN EL MAPA acomoda las canciones como una rueda: el ángulo es el tono (la menor junto a su relativa mayor), más afuera es más energía; las vecinas mezclan bien. Cada canción se mueve entera y suena igual. + PUENTE crea una canción corta con el tono que queda a un paso de las dos.'], ['v103', 'NAVEGAR COMO FIGMA: rueda del mouse = acercar o alejar donde apuntas · trackpad: dos dedos mueven, pellizco acerca · espacio + arrastrar, el botón del medio o MOVER (H) arrastran el mapa · en el celular un dedo en el vacío mueve el mapa y dos dedos acercan · doble toque en una canción entra a ella, otra vez ve todo · abajo a la derecha: − % + VER TODO y CANCIÓN · Ctrl/Cmd + y −, Shift 1 todo, Shift 2 canción. El tamaño de una figura ahora va con Alt + rueda.'], ['v102', 'REDISEÑO CON SIGNOS: arriba (o a la izquierda en la compu) está tu SET: cada canción es un sello con tempo, tono (12 celdas del círculo de quintas), energía y salud. + NUEVA CANCIÓN: eliges un género y nace en un lugar libre con kick, bajo y hat; le pones nombre ahí mismo. Tocar un sello te lleva volando a esa canción; tocarlo otra vez abre sus ajustes. La radiografía ahora se ve: matriz de frecuencias con los choques en naranja, onda de tensión, cuadrícula del ritmo y barras de balance. Un solo color de acento: naranja = alerta, en vivo o espera. AYUDA sutil: el ? de arriba (o la tecla ?) enciende el modo ayuda; pasas o tocas cualquier cosa y dice qué es, sin cambiar nada; SIGNOS abre la leyenda.'], ['v101', 'RADIOGRAFÍA (⋯ → RADIOGRAFÍA, o la tecla X): mide la canción donde estás mientras suena. CHOQUES: dos figuras llenando la misma banda de frecuencia al mismo tiempo (se marcan en el lienzo con su frecuencia). TENSIÓN: cuánto raspan los armónicos entre sí (curva de Plomp-Levelt). RITMO: entropía de los intervalos y síncopa, con una zona ideal entre predecible y caótico. CAMBIO: cuánto varían los 8 compases. BALANCE: graves, medios y agudos contra una curva de club. Cada problema trae su arreglo de un toque: BAJAR, OTRO SONIDO, FRASE ×4, DORMIR.'], ['v100', 'AUDÍFONOS (PRE-ESCUCHA): en TOCAR cada deck tiene un botón AUDÍFONOS para oírlo antes de que suene en la sala, como un DJ. Elige cómo escuchas en AUDÍFONOS ▾: DIVIDIR (un solo cable: sala por la izquierda, audífonos por la derecha, con un cable divisor), INTERFAZ (sala por las salidas 1-2 y audífonos por 3-4, si tu interfaz tiene 4 salidas) u OTRA SALIDA (audífonos USB o bluetooth en Chrome). La perilla PRE ↔ SALA mezcla lo que oyes en los audífonos. Lo que espera la frase ya se puede escuchar antes de que entre.'], ['v99', 'ESCENAS POR CANCIÓN: cada barrio tiene sus propias 8 escenas (intro, drop, pausa…). La barra de escenas muestra las de la canción donde estás y solo cambia esa canción, no todo el mapa. CADENA y AUTO también trabajan solo en esa canción. En TOCAR cada deck tiene sus 8 escenas para dispararlas en vivo (entran en el próximo compás) y se pueden asignar al MiniLab. Las escenas ahora viajan con la canción y se sincronizan.'], ['v98', 'MINILAB EN TOCAR: conecta el MiniLab (o cualquier control MIDI) por USB y toca MIDI en la mezcla. Toca MIDI otra vez para APRENDER: tocas un control de la pantalla (crossfader, filtro, volumen, eco, cortes, tempo, SIGUIENTE) y mueves la perilla o tocas el pad que quieras. Queda guardado en esa compu. Nuevo botón SIGUIENTE ▸ en cada deck: carga el próximo barrio del set. Funciona en Chrome; el iPhone no tiene MIDI.'], ['v97', 'SET DE CANCIONES: cada barrio es una canción, con su nombre, volumen, eco, suelo y tono. En CREAR suena el barrio donde estás (lo demás se ve apagado) y lo nuevo nace ahí. TOCAR (arriba, o ⋯ → TOCAR · MEZCLA, o la tecla G): deck A y B, crossfader, cortes de graves/medios/agudos, filtro, volumen y eco por deck, tempo − / + con rampa suave. Lo que cargas entra al inicio de la frase de 8 compases. AYUDA: los graves de las dos no chocan, volumen parejo, y tempo y tono van hacia la que manda. Teclas: 1 2 3 cortes de A, 7 8 9 de B, ← → crossfader. Ahora caben 24 barrios y 16 figuras por barrio.'], ['v96', 'SINCRONIZAR: ▤ → CREAR CÓDIGO en un equipo y USAR ese código en el otro. Desde ahí el celular y la compu ven las mismas canciones y se guardan solas en la nube.'], ['v95', 'APP INSTALABLE: lienzo-sable.vercel.app se agrega a la pantalla de inicio, abre sin internet y no se borra lo que haces.'], ['v94', 'BARRIOS: ⋯ → NUEVO BARRIO crea una zona donde estás mirando. Cada barrio tiene un efecto (eco, catedral, radio vieja, metálico…): toda figura que entra lo toma, salvo que ya tenga su propio color. Toca el nombre del barrio para cambiar efecto, tamaño y fuerza; arrástralo para moverlo. Viajan con la canción.'], ['v93', 'SONIDOS CON IDENTIDAD: medimos la huella de los 279 sonidos y separamos los que se parecían demasiado. Flautas del mundo con modelo físico real y su forma de tocarse (shakuhachi entra desde abajo, ney es puro aire, bansuri con adorno, quena brillante, gaita nasal, tin whistle con corte irlandés, pingullo con trémolo). Koto dobla la cuerda y kora repica con sonajas; bandoneón de octava con fuelle; guacharaca de caña vs güira de metal; dhol, darbuka, djembé, cununo y tom con parche de verdad; voces y animales más distintos.'], ['v92', 'ESTUDIO en la compu (pantalla ancha): biblioteca siempre abierta a la izquierda (arrastra sonidos al lienzo), la figura elegida a la derecha con sus variantes, color y pasos, y las escenas abajo como el arreglo de la canción.'], ['v91', 'MIS SONIDOS: en + graba lo que tengas cerca (2 s); cada grabación queda como un sonido tuyo y viaja con la canción. En el celular, modo simple: VIVO pasa a ESCENAS y lo pesado (máster, stems, VJ) queda en la compu; ⋯ → MODO COMPLETO si lo necesitas.'], ['v90', 'MAPA: cada canción tiene su mapa. 2 dedos en el vacío para moverte, pellizca para acercar; en la compu, trackpad o rueda (Ctrl = zoom), F = ver todo. Mini-mapa arriba a la derecha. OÍDO (◎): escuchas lo que está cerca del centro; lo lejano baja, se apaga y suena con eco.'], ['v89', 'CANCIONES en tu cuenta (Lienzo estudio): les pones nombre, se guardan solas y las abres en celular o compu.'], ['v88', 'Grabar lo que suena con máster y WAV 24; la pantalla no se apaga mientras suena.'], ['v87', 'STEMS por familia en ZIP, alineados a la muestra.'], ['v86', 'MÁSTER streaming o club con antes/después; ancho estéreo en vivo.'], ['v85', 'Interfaz más limpia: suelo, tono y motor de un toque; color en tira; buscador de sonidos.'], ['v84', 'PASOS: edita en qué vuelta suena cada golpe.']];
    const p = hoja('novp', 'Novedades'), l = document.createElement('div'); l.className = 'novl'; for (const [v, t] of NOV) { const r = document.createElement('div'); const b = document.createElement('b'); b.textContent = v; const s = document.createElement('span'); s.textContent = t; r.append(b, s); l.append(r); } p.append(l);
    const mb2 = document.createElement('button'); mb2.id = 'modb'; mb2.style.display = 'none'; mb2.addEventListener('click', () => { let f = false; try { f = localStorage.getItem('lienzo-completo') === '1'; localStorage.setItem('lienzo-completo', f ? '0' : '1'); } catch (e) {} modoCel(); toast(f ? 'MODO SIMPLE' : 'MODO COMPLETO', f ? 'el celular queda para componer' : 'todo disponible también aquí', 1); }); document.body.append(mb2);
    const nb = document.createElement('button'); nb.id = 'novb'; nb.style.display = 'none'; document.body.append(nb); hojaBoton(nb, p); }
  /* acciones compuestas = un solo paso de deshacer */ for (const [nm, fn] of [['setNueva', setNueva], ['demoCrea', demoCrea], ['escArmar', escArmar], ['borrarCancion', borrarCancion], ['borrarTodo', borrarTodo], ['lzApply', lzApply]]) { const g = (...a) => histGrupo(() => fn(...a)); if (nm === 'setNueva') setNueva = g; else if (nm === 'demoCrea') demoCrea = g; else if (nm === 'escArmar') escArmar = g; else if (nm === 'borrarCancion') borrarCancion = g; else if (nm === 'borrarTodo') borrarTodo = g; else lzApply = g; }
  { const b = document.createElement('button'); b.id = 'undo'; b.textContent = '↶'; b.setAttribute('aria-label', 'Deshacer (Ctrl/Cmd + Z): vuelve al paso anterior'); b.addEventListener('click', deshacer); $('mot').after(b); const r = document.createElement('button'); r.id = 'redo'; r.textContent = '↷'; r.hidden = true; r.setAttribute('aria-label', 'Rehacer (Ctrl/Cmd + Shift + Z): vuelve a lo que deshiciste'); r.addEventListener('click', rehacer); b.after(r); paintUndo(); setTimeout(() => { clearTimeout(histT); histT = 0; histCur = estSnap(); HIST.length = 0; REDO.length = 0; paintUndo(); }, 1200); }
  { const b = document.createElement('button'); b.id = 'orb'; b.style.display = 'none'; b.setAttribute('aria-label', 'Órbitas: las figuras chicas giran alrededor de las grandes. Toca para cambiar la velocidad o apagar'); b.addEventListener('click', setOrb); $('suelo').append(b); }
  { const b = document.createElement('button'); b.id = 'cdb'; b.textContent = '{ }'; b.setAttribute('aria-label', 'Código de efectos: mostrar u ocultar'); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { const on = document.querySelector('.app').classList.toggle('cod'); b.setAttribute('aria-pressed', on); setTimeout(() => { resize(); computeK(); }, 0); }); $('suelo').append(b); { const r = document.createElement('input'); r.type = 'range'; r.id = 'ene'; r.min = -100; r.max = 100; r.value = Math.round(EN * 100); r.setAttribute('aria-label', 'Energía: a la derecha todo se junta y se agita, a la izquierda todo se separa'); r.addEventListener('input', () => { let v = +r.value / 100; if (Math.abs(v) < .12) v = 0; EN = v; try { localStorage.setItem('lienzo-energia', String(EN)); } catch (e) {} }); r.addEventListener('change', () => { if (!EN) r.value = 0; }); $('suelo').append(r); } $('suelo').append($('estado')); $('stage').append($('act')); }
  paintSuelo(); paintTono();
  // tira de sonidos: deslizas y oyes cada uno al instante
  const pal = $('pal'); for (let i = 0; i < 20; i++) pal.append(document.createElement('i'));
  function setSound(i) {
    histPush();
    const fs = F.filter((f) => sel.has(f.id) && f.v !== i); if (!fs.length) return;
    for (const f of fs) { f.v = i; if (f.ty === 'acido' && f.au) acidPreset(f); if (f.ty === 'drone') startDrone(f); }
    after(); const f = fs[0]; if (ctx && !playing && f.au && f.ty !== 'acido' && f.ty !== 'drone' && ctx.state === 'running') fire(f, ctx.currentTime + .01, 1, 0);
  }
  const palAt = (e) => { const r = pal.getBoundingClientRect(); if (dsel) { const q = Math.max(0, Math.min(15, Math.floor((e.clientX - r.left) / r.width * 16))); return q < 4 ? setCh(q) : setOrigin(q - 4); } { const cs = [...pal.children]; let i = cs.findIndex((c) => { const q = c.getBoundingClientRect(); return e.clientX >= q.left - 1 && e.clientX <= q.right + 1 && e.clientY >= q.top - 2 && e.clientY <= q.bottom + 2; }); if (i < 0) { let bd = 1e9; cs.forEach((c, j) => { const q = c.getBoundingClientRect(), d = Math.hypot(e.clientX - (q.left + q.width / 2), e.clientY - (q.top + q.height / 2)); if (d < bd) { bd = d; i = j; } }); } if (i >= 0) setSound(Math.min(19, i)); } };
  pal.addEventListener('pointerdown', (e) => { e.preventDefault(); try { pal.setPointerCapture(e.pointerId); } catch (er) {} pal.dataset.on = '1'; palAt(e); });
  pal.addEventListener('pointermove', (e) => { if (pal.dataset.on) palAt(e); });
  for (const ev of ['pointerup', 'pointercancel']) pal.addEventListener(ev, () => { delete pal.dataset.on; });
  { const mm = document.createElement('canvas'); mm.id = 'mm'; mm.setAttribute('aria-label', 'Mini-mapa: toca para ir a esa parte'); $('stage').append(mm);
    const vt = document.createElement('button'); vt.id = 'vt'; vt.setAttribute('aria-label', 'Ver todo el mapa o volver al tamaño normal (tecla F)'); vt.addEventListener('click', () => verTodo()); $('stage').append(vt);
    const ob = document.createElement('button'); ob.id = 'oid'; ob.setAttribute('aria-label', 'Oído: qué escuchas según dónde estás en el mapa (todo, medio o cerca)'); ob.addEventListener('click', () => setOido({ todo: 'medio', medio: 'cerca', cerca: 'todo' }[OIDO])); $('stage').append(ob); setOido(OIDO);
    const ir = (e) => { const r = mm.getBoundingClientRect(); CAM.fit = false; CAM.s = Math.max(S, Sfit * 1.01); CAM.x = (e.clientX - r.left) / r.width * W; CAM.y = (e.clientY - r.top) / r.height * H; camAplica(); camCambio(); };
    mm.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { mm.setPointerCapture(e.pointerId); } catch (er) {} mm.dataset.on = '1'; ir(e); }); mm.addEventListener('pointermove', (e) => { if (mm.dataset.on) ir(e); }); for (const ev of ['pointerup', 'pointercancel']) mm.addEventListener(ev, () => { delete mm.dataset.on; camGuarda(); }); }
  function miniMapa() { const mm = $('mm'), vt = $('vt'); if (!mm) return; const todo = W * S <= RW + 1 && H * S <= RH + 1, chico = Sfit < .985; mm.style.display = todo ? 'none' : ''; vt.style.display = chico || !todo ? '' : 'none'; vt.textContent = CAM.fit ? '⤢ ACERCAR' : '⤢ VER TODO'; const top0 = document.querySelector('.app').classList.contains('vivo') ? 36 : 8; if (todo) { vt.style.top = top0 + 'px'; return; }
    const mw = W >= H ? 92 : Math.round(92 * W / H), mh = Math.round(mw * H / W), d = Math.min(2, window.devicePixelRatio || 1); if (mm.width !== mw * d) { mm.width = mw * d; mm.height = mh * d; mm.style.width = mw + 'px'; mm.style.height = mh + 'px'; } vt.style.top = (top0 + mh + 6) + 'px'; const g = mm.getContext('2d'), k = mw / W * d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, mm.width, mm.height); g.fillStyle = 'rgba(11,11,10,.82)'; g.fillRect(0, 0, mm.width, mm.height); g.strokeStyle = '#3d3d39'; g.strokeRect(.5, .5, mm.width - 1, mm.height - 1);
    for (const f of F) { if (f.in) continue; const [x, y] = px(f); g.fillStyle = f.col && COLS[f.col.c] ? COLS[f.col.c] : f.mu ? '#55554f' : INK; const r = Math.max(1.5, rad(f) * k); g.fillRect(x * k - r / 2, y * k - r / 2, r, r); }
    const vx = -OX / S, vy = -OY / S; g.strokeStyle = HOT; g.lineWidth = 1; g.strokeRect(Math.max(0, vx * k) + .5, Math.max(0, vy * k) + .5, Math.min(mm.width - 1, RW / S * k), Math.min(mm.height - 1, RH / S * k)); }
  let BANCOA = null, BANCOT = 'todo', ESCU = null; const BANCOX = new Set();
  const ROLN = { kick: 'KICK', clap: 'CLAP', hats: 'HATS', perc: 'PERCUSIÓN', bateria: 'BATERÍA', bajo: 'BAJO', musica: 'MÚSICA', voz: 'VOZ' }, ROLO = ['kick', 'clap', 'hats', 'perc', 'bateria', 'bajo', 'musica', 'voz', ''];
  function escuchaPara() { if (!ESCU) return; try { if (ESCU.src) ESCU.src.stop(); } catch (e) {} const id = ESCU.id; ESCU = null; document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'false'); b.textContent = '▶'; } }); }
  async function escucha(id) { const era = ESCU && ESCU.id; escuchaPara(); if (era === id) return; const e = smpE(id); if (!e) return; const yo = { id, src: null }; ESCU = yo;
    document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'true'); b.textContent = '■'; } });
    try { if (!ctx) await initAudio(); if (ctx.state !== 'running') await ctx.resume(); } catch (er) { if (ESCU === yo) escuchaPara(); return toast('ESCUCHAR', 'el audio no arrancó: toca otra vez', 1); }
    if (ESCU !== yo) return; const L = smpArr(id); if (!L || !L.length) { escuchaPara(); return toast('ESCUCHAR', 'no se pudo leer ese sonido', 1); } const R = SMPR[id] || L, buf = ctx.createBuffer(2, L.length, 44100); buf.copyToChannel(L, 0); buf.copyToChannel(R.length === L.length ? R : L, 1);
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.loop = e.k === 'compas'; g.gain.value = .8; src.connect(g); g.connect(ctx.destination); src.start(); yo.src = src; src.onended = () => { if (ESCU === yo) escuchaPara(); }; }
  window.__escucha = escucha;
  function bancoFila(s, conO) { const c = document.createElement('div'); c.className = 'bnf'; const p = document.createElement('button'); p.className = 'bnp'; p.dataset.esc = s.id; const on = ESCU && ESCU.id === s.id; p.textContent = on ? '■' : '▶'; p.setAttribute('aria-pressed', on ? 'true' : 'false'); p.setAttribute('aria-label', 'Escuchar ' + s.n + ' solo'); p.addEventListener('click', () => escucha(s.id));
    const n = document.createElement('span'); n.className = 'bnn'; n.textContent = s.n; n.dataset.smp = s.id; n.draggable = true; n.title = s.n + (s.o ? (s.k === 'compas' ? ' · compás entero, suena tal cual' : ' · golpe suelto') : ' · grabado por ti') + ' · arrástralo al lienzo o toca + LIENZO';
    if (conO && s.o) { const o = document.createElement('i'); o.textContent = s.o; n.append(o); }
    const v = document.createElement('button'); v.className = 'bnv'; v.textContent = s.fav ? '★' : '☆'; v.setAttribute('aria-pressed', s.fav ? 'true' : 'false'); v.setAttribute('aria-label', (s.fav ? 'Quitar de favoritos ' : 'Marcar como favorito ') + s.n); v.addEventListener('click', () => { s.fav = s.fav ? 0 : 1; smpGuarda(); paintSnd(); });
    const a = document.createElement('button'); a.className = 'bna'; a.textContent = '+ LIENZO'; a.title = 'subir este sonido al Lienzo como figura'; a.addEventListener('click', () => { escuchaPara(); window.__addSmp(s.id); toast(s.n, 'en el Lienzo: muévelo y ajústalo como cualquier figura', 1); });
    const x = document.createElement('button'); x.className = 'sndx'; x.textContent = '×'; x.setAttribute('aria-label', 'Borrar ' + s.n); x.addEventListener('click', () => { if (F.some((f) => f.smp === s.id)) return toast(s.n, 'lo usa una figura: quítala primero', 1); if (ESCU && ESCU.id === s.id) escuchaPara(); SMPL = SMPL.filter((q) => q.id !== s.id); delete SMPA[s.id]; delete SMPR[s.id]; smpGuarda(); paintSnd(); });
    c.append(p, n, v, a, x); return c; }
  function paintRes(el, q, norm) { el.textContent = ''; const hay = SMPL.filter((s) => norm(s.n + ' ' + (s.o || 'mío grabado') + ' ' + (ROLN[s.rol] || '')).includes(q)).slice(0, 60);
    for (const [t, l] of [['MÍOS', hay.filter((s) => !s.o)], ['DE CANCIONES', hay.filter((s) => s.o)]]) { if (!l.length) continue; const r = document.createElement('div'); r.className = 'bnr'; r.textContent = t; el.append(r); for (const s of l) el.append(bancoFila(s, true)); }
    return hay.length; }
  function paintSnd() { const l = $('sndl'); if (!l) return; l.textContent = ''; const mias = SMPL.filter((s) => !s.o), banco = SMPL.filter((s) => s.o);
    if (!mias.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'graba lo que tengas cerca: la calle, un pájaro, tu voz. Queda aquí para usarlo en cualquier canción.'; l.append(e); }
    for (const s of mias) l.append(bancoFila(s));
    const b2 = $('banco2'); if (b2) paintBanco(b2, banco);
    if (window.__bibCuenta) window.__bibCuenta(mias.length, banco.length); if (window.__bibRe) window.__bibRe(); }
  function paintBanco(el, banco) { el.textContent = ''; const h = document.createElement('div'); h.className = 'bnh'; const tr = document.createElement('button'); tr.className = 'bnt'; tr.textContent = '↓ IMPORTAR DEL TRADUCTOR'; tr.title = 'trae un paquete del Traductor: eliges si solo sus sonidos o también la canción'; tr.addEventListener('click', () => pqElegir(null)); h.append(tr); el.append(h);
    if (!banco.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'trae un paquete del Traductor: sus golpes y compases quedan aquí, por canción, para escucharlos uno por uno'; el.append(e); return; }
    const fl = document.createElement('div'); fl.className = 'bnfl'; for (const [k, t] of [['todo', 'TODO'], ['golpe', 'GOLPES'], ['compas', 'COMPASES'], ['fav', '★']]) { const b = document.createElement('button'); b.textContent = t; if (k === 'fav') b.setAttribute('aria-label', 'Solo favoritos'); b.setAttribute('aria-pressed', BANCOT === k ? 'true' : 'false'); b.addEventListener('click', () => { BANCOT = k; paintSnd(); }); fl.append(b); } el.append(fl);
    if (BANCOT === 'fav') { const fv = banco.filter((s) => s.fav); if (!fv.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'toca ☆ en los sonidos que te gusten: aquí quedan juntos, de todas las canciones'; el.append(e); } for (const s of fv) el.append(bancoFila(s, true)); return; }
    const orden = [...new Set(banco.map((s) => s.o))];
    for (const o of orden) { const de = banco.filter((s) => s.o === o), ve = de.filter((s) => BANCOT === 'todo' || s.k === BANCOT); const g = document.createElement('div'); g.className = 'bng'; const ab = BANCOA === o;
      const gh = document.createElement('button'); gh.className = 'bngh'; gh.setAttribute('aria-expanded', ab ? 'true' : 'false'); gh.innerHTML = '<b></b><span></span>'; gh.firstChild.textContent = (ab ? '▾ ' : '▸ ') + o; gh.lastChild.textContent = de.length; gh.addEventListener('click', () => { BANCOA = ab ? '' : o; paintSnd(); }); g.append(gh);
      if (ab) { if (!ve.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'nada de este tipo en esta canción'; g.append(e); }
        for (const r of ROLO) { const rs = ve.filter((s) => (ROLN[s.rol] ? s.rol : '') === r).sort((a, b) => a.n.localeCompare(b.n, 'es', { numeric: true })); if (!rs.length) continue; const rl = document.createElement('div'); rl.className = 'bnr'; rl.textContent = ROLN[r] || 'OTROS'; g.append(rl); for (const s of rs) g.append(bancoFila(s)); }
        const qx = document.createElement('button'); qx.className = 'bnq'; qx.textContent = 'QUITAR ESTA CANCIÓN DE LA BIBLIOTECA'; qx.addEventListener('click', () => { if (qx.dataset.ok !== '1') { qx.dataset.ok = '1'; qx.textContent = '¿SEGURO? TOCA OTRA VEZ'; setTimeout(() => { if (qx.isConnected) { qx.dataset.ok = ''; qx.textContent = 'QUITAR ESTA CANCIÓN DE LA BIBLIOTECA'; } }, 3000); return; }
          const usa = new Set(F.map((f) => f.smp)), van = de.filter((s) => !usa.has(s.id)); if (ESCU && van.some((s) => s.id === ESCU.id)) escuchaPara(); SMPL = SMPL.filter((s) => !van.includes(s)); for (const s of van) { delete SMPA[s.id]; delete SMPR[s.id]; } smpGuarda(); paintSnd(); toast(o, van.length + ' sonidos quitados' + (van.length < de.length ? ' · ' + (de.length - van.length) + ' siguen porque los usa una figura' : ''), 1); }); g.append(qx); }
      el.append(g); } }
  /* ESTUDIO (compu ancha): biblioteca a la izquierda, lienzo al centro, la figura a la derecha, escenas abajo */
  function modoEstudio() { const app = document.querySelector('.app'), on = innerWidth >= 1180 && !app.classList.contains('cel') && !app.classList.contains('vj'); if (on === app.classList.contains('est')) return;
    let bib = $('bib'), ins = $('insp'); if (!bib) { bib = document.createElement('aside'); bib.id = 'bib'; bib.setAttribute('aria-label', 'Biblioteca de sonidos'); ins = document.createElement('aside'); ins.id = 'insp'; ins.setAttribute('aria-label', 'La figura elegida'); ins.innerHTML = '<div class="insph">Elige una figura en el lienzo<br>para ver sus sonidos, pasos y color.<br><br>Arrastra sonidos desde la izquierda.</div>'; app.append(bib, ins); }
    app.classList.toggle('est', on);
    if (on) { bib.append($('masg')); ins.append($('act'), $('edp')); $('suelo').before($('esc')); $('masg').classList.add('on'); $('mas').setAttribute('aria-pressed', 'true'); }
    else { $('stage').append($('masg'), $('act'), $('edp'), $('esc')); $('masg').classList.remove('on'); $('mas').setAttribute('aria-pressed', 'false'); }
    paintUI(); setTimeout(() => { resize(); computeK(); }, 0); }
  cv.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('text/plain')) e.preventDefault(); });
  cv.addEventListener('drop', (e) => { const t = e.dataTransfer.getData('text/plain'); if (!t.startsWith('lienzo:')) return; e.preventDefault(); const ty = t.slice(7), n0 = F.length; if (ty.startsWith('#')) window.__addSmp(ty.slice(1)); else if (TY.includes(ty)) add(ty); if (F.length > n0) { const f = F[F.length - 1], [x, y] = local(e); f.x = c01((x - A.x) / A.w); f.y = c01((y - A.y) / A.h); f.tw = null; computeK(); after(); save(); } });
  document.addEventListener('dragstart', (e) => { const b = e.target.closest && e.target.closest('.mb, .bnn[data-smp]'); if (!b) return; const id = b.dataset.smp ? '#' + b.dataset.smp : b.dataset.t; e.dataTransfer.setData('text/plain', 'lienzo:' + id); e.dataTransfer.effectAllowed = 'copy'; });
  function modoCel() { const app = document.querySelector('.app'); let full = false; try { full = localStorage.getItem('lienzo-completo') === '1'; } catch (e) {} const on = matchMedia('(max-width: 600px)').matches && !full; app.classList.toggle('cel', on); try { if (on && VISTA !== 'estudio') vista('estudio', true); } catch (e) {} if (on) app.classList.remove('vivo'); else app.classList.remove('escn'); const v = $('viv'); if (v) v.textContent = on ? 'ESCENAS' : 'VIVO'; const mi = document.querySelector('#menup [data-to=modb] b'); if (mi) mi.textContent = full ? 'MODO SIMPLE' : 'MODO COMPLETO'; const ms = document.querySelector('#menup [data-to=modb] span'); if (ms) ms.textContent = full ? 'deja en el celular solo lo de componer' : 'VIVO, VJ, máster y stems también aquí'; }
  function paintUI() {
    $('play').setAttribute('aria-pressed', playing); if (!$('play').hasAttribute('aria-busy')) $('playtx').textContent = playing ? 'PARAR' : 'PLAY';
    [...$('tray').children].forEach((b) => { if (b.id === 'mas') return; if (!b.dataset.t) { b.setAttribute('aria-pressed', DU.length > 0); b.children[1].textContent = 'DUENDE' + (DU.length ? ' ' + DU.length : ''); return; } const n = F.filter((f) => f.ty === b.dataset.t).length; b.setAttribute('aria-pressed', n > 0); b.children[1].textContent = n > 1 ? String(n) : ''; b.style.display = n ? '' : 'none'; });
    $('act').classList.toggle('on', sel.size > 0 || !!dsel); { const q = F.filter((f) => sel.has(f.id)); $('act').classList.toggle('top', document.querySelector('.app').classList.contains('vivo')); } const ss = F.filter((f) => sel.has(f.id)), vs = new Set(ss.map((f) => f.v)), tys = new Set(ss.map((f) => f.ty));
    $('actn').textContent = ss.length === 1 && ss[0].smp && SMPL.find((q) => q.id === ss[0].smp) ? 'TU SONIDO · ' + SMPL.find((q) => q.id === ss[0].smp).n + ' · ' + BANK.tuvoz[ss[0].v][0] : ss.length === 1 ? LBL[ss[0].ty] + ' · ' + String(ss[0].v + 1).padStart(2, '0') + ' ' + BANK[ss[0].ty][ss[0].v][0] : ss.length + ' ELEGIDAS' + (tys.size === 1 && vs.size === 1 ? ' · ' + BANK[ss[0].ty][ss[0].v][0] : '');
    { const on = ss.filter((f) => !f.in), off = on.length > 0 && on.every((f) => f.mu && !f.wk); $('mut').textContent = off ? 'DESPERTAR' : 'DORMIR'; $('mut').style.display = dsel || !on.length ? 'none' : ''; $('dup').style.display = $('mut').style.display; $('grv').style.display = dsel || !on.some((f) => f.ty === 'tuvoz' && !(smpE(f.smp) || {}).o) ? 'none' : ''; $('pas').style.display = dsel || on.length !== 1 || !samp(on[0]) ? 'none' : ''; { const fs = ss.filter((f) => !f.in && samp(f)); $('fra').style.display = dsel || !fs.length ? 'none' : ''; $('fra').textContent = 'FRASE×' + (fs.length ? fs[0].fr || 1 : 1); $('fra').setAttribute('aria-label', 'Largo de la frase: ×1 igual, ×2, ×4 u ×8 con vueltas distintas según la figura'); }
    { const tf = ss.find((f) => cmpDe(f) && tonoDif(smpE(f.smp))), tb = $('tonb'); if (tb) { tb.style.display = dsel || !tf ? 'none' : ''; if (tf) { const td = tonoDif(smpE(tf.smp)), ok = tf.st === td; tb.textContent = ok ? 'TONO AJUSTADO ✓' : 'AJUSTAR TONO ' + (td > 0 ? '+' : '') + td; tb.setAttribute('aria-pressed', ok ? 'true' : 'false'); tb.setAttribute('aria-label', ok ? 'Volver al tono original del sonido' : 'Mover el sonido ' + td + ' semitonos para que suene en el tono de tu canción'); } } } }
    { const d = dsel && DU.find((q) => q.id === dsel); if (d) $('actn').textContent = 'DUENDE · ' + ORGK[d.or].n + ' · ' + DCH[d.ch].n; else if (dsel) dsel = null; pal.classList.toggle('org', !!d); [...pal.children].forEach((c, i) => { const o = ORG[i - 4]; c.style.display = d && i > 15 ? 'none' : ''; c.style.background = d && i < 4 ? DCH[CHK[i]].col : ''; c.style.opacity = d && i < 4 ? (CHK[i] === d.ch ? '1' : '.3') : ''; c.textContent = d && o ? o.ab : ''; c.classList.toggle('cur', !!(d && o && o.k === d.or)); }); pal.style.gridTemplateColumns = d ? 'repeat(16,1fr)' : ''; }
    [...pal.children].forEach((c, i) => c.classList.toggle('on', vs.has(i)));
    if (document.querySelector('.app').classList.contains('est')) { const fs = F.filter((f) => sel.has(f.id) && !f.in), one = fs.length === 1 && samp(fs[0]) ? fs[0] : null; if (one && ED.f !== one) setTimeout(() => edAbrir(one), 0); else if (!one && ED.f) setTimeout(edCerrar, 0); }
    paintCode();
  }
  let tt = 0;
  function toast(a, b, must) { if (!must) return; const el = $('toast'); el.textContent = ''; const x = document.createElement('b'); x.textContent = a; const y = document.createElement('span'); y.textContent = '  ' + b; el.append(x, y); el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1600); }

  /* ---------- tocar, elegir varias y arrastrar ---------- */
  /* la onda: un toque en el vacío suelta un círculo que crece. Cada figura que alcanza da un golpe extra y gira un paso; la distancia dibuja el ritmo */
  let waves = [];
  function emit(x, y) {
    if (!playing) return toast('ONDA', 'dale PLAY primero', 1);
    const t0 = nTime; waves.push({ x, y, t0 }); if (waves.length > 6) waves.shift();
    for (const f of F) {
      if (!f.au || f.in) continue; const [fx, fy] = px(f), k = Math.round(Math.hypot(fx - x, fy - y) / WSTEP), when = t0 + k * STEP;
      if (f.ty === 'drone') pulse(f, when, 1); else if (f.ty === 'acido') hits.push([when, f.id]); else fire(f, when, .9, k);
      setTimeout(() => { if (F.includes(f)) { f.r = rot({ ...f, r: f.r + 1 }); computeK(); liveParams(); } }, Math.max(0, (when - ctx.currentTime) * 1000));
    }
    setTimeout(save, 2500);
  }
  const WSTEP = 40, boxTiny = () => box && Math.abs(box.x1 - box.x0) < 9 && Math.abs(box.y1 - box.y0) < 9;
  function boxStop() { if (box) { clearTimeout(box.tm); clearInterval(box.iv); } }
  const drags = new Map(), lastTap = { id: null, t: 0 }; let box = null;
  const one = () => (sel.size === 1 ? F.find((f) => sel.has(f.id)) : null);
  const handle = (f) => { const [x, y] = px(f), a = rot(f) / len(f) * 2 * Math.PI - Math.PI / 2, d = rad(f) + 17; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  function pick(x, y) { let best = null, bd = 1e9; for (const f of F) { if (f.in) continue; const [ex, ey] = px(f), d = Math.hypot(ex - x, ey - y); if (d < Math.max(24, rad(f) + 12) && d < bd) { bd = d; best = f; } } return best; }
  const local = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - OX) / S, (e.clientY - r.top - OY) / S]; };
  const PTS = new Map(); let CAMG = null;
  const vacio = (e) => { const [x, y] = local(e); return !F.some((f) => { if (f.in) return false; const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f) + 8; }); };
  const camPar = () => { const [a, b] = CAMG.ids.map((i) => PTS.get(i)); const r = cv.getBoundingClientRect(); return { mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; };

  /* ---------- NAVEGAR: como Figma o TouchDesigner ---------- */
  const NAV = { esp: null, pan: null, mano: false, tap: { t: 0, x: 0, y: 0 } };
  function navIr(x, y, s1, ms) { const s0 = { x: CAM.x, y: CAM.y, s: S }, smax = Math.max(Sfit * 4, 2.5), t1 = { x: x == null ? CAM.x : x, y: y == null ? CAM.y : y, s: Math.max(Sfit, Math.min(smax, s1)) }, t0 = performance.now(), dur = ms || 260;
    const paso = () => { const u = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - u, 3); CAM.fit = false; CAM.x = s0.x + (t1.x - s0.x) * e; CAM.y = s0.y + (t1.y - s0.y) * e; CAM.s = s0.s + (t1.s - s0.s) * e; camAplica(); camCambio(); navPinta(); if (u < 1) requestAnimationFrame(paso); else if (t1.s <= Sfit * 1.002) { CAM.fit = true; camAplica(); } }; requestAnimationFrame(paso); }
  const navPaso = (k) => navIr(CAM.x, CAM.y, S * k);
  function navTodo() { navIr(W / 2, H / 2, Sfit); }
  function navCancion() { let b = barrioCam(); if (!b && BAR.length) { let bd = 1e18; for (const q of BAR) { const d = Math.hypot(q.x - CAM.x, q.y - CAM.y); if (d < bd) { bd = d; b = q; } } } if (b) camVuela(b); else navTodo(); }
  function navMano(on) { NAV.mano = on === undefined ? !NAV.mano : on; cv.classList.toggle('mano', NAV.mano); const b = $('znm'); if (b) b.classList.toggle('on', NAV.mano); toast('MOVER', NAV.mano ? 'arrastra para mover el mapa · H otra vez para volver' : 'listo: arrastrar vuelve a mover figuras', 1); }
  function navPinta() { const z = $('znp'); if (z) z.textContent = Math.round(S * 100) + '%'; }
  // mover el mapa: botón del medio, espacio + arrastrar, modo MOVER, o un dedo que arrastra en el vacío
  cv.addEventListener('pointerdown', (e) => { if (AY && AY.on) return; const mouse = e.pointerType === 'mouse';
    if (mouse && (e.button === 1 || (e.button === 0 && (NAV.esp || NAV.mano)))) { e.preventDefault(); e.stopImmediatePropagation(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (NAV.esp) NAV.esp.usado = true; NAV.pan = { id: e.pointerId, x: e.clientX, y: e.clientY, on: true }; cv.classList.add('arrastra'); return; }
    if (!mouse && PTS.size === 0 && vacio(e) && MODO !== 'tocar') NAV.pan = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, on: false }; // dedo en el vacío: si se mueve, es mover el mapa
  }, true);
  cv.addEventListener('pointermove', (e) => { const p = NAV.pan; if (!p || p.id !== e.pointerId) return; if (CAMG) { NAV.pan = null; return; }
    if (!p.on) { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 9) return; p.on = true; p.x = e.clientX; p.y = e.clientY; try { boxStop(); box = null; } catch (er) {} try { cv.setPointerCapture(e.pointerId); } catch (er) {} cv.classList.add('arrastra'); }
    e.stopImmediatePropagation(); const q = PTS.get(e.pointerId); if (q) { q.x = e.clientX; q.y = e.clientY; } camMueve(e.clientX - p.x, e.clientY - p.y); p.x = e.clientX; p.y = e.clientY; }, true);
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { const p = NAV.pan; if (!p || p.id !== e.pointerId) return; NAV.pan = null; cv.classList.remove('arrastra'); if (p.on) { e.stopImmediatePropagation(); PTS.delete(e.pointerId); camGuarda(); return; }
    if (e.pointerType !== 'mouse' && ev === 'pointerup') { const t = performance.now(), T = NAV.tap; if (t - T.t < 320 && Math.hypot(e.clientX - T.x, e.clientY - T.y) < 34) { T.t = 0; navDoble(e); } else { T.t = t; T.x = e.clientX; T.y = e.clientY; } } }, true);
  function navDoble(e) { const [x, y] = local(e), b = barrioEn(x, y); if (b && (barrioCam() !== b || S < Math.min(RW, RH) * .6 / (2 * b.r))) camVuela(b); else if (S > Sfit * 1.05) navTodo(); else navIr(x, y, S * 2.2); } // doble toque: entra a la canción · otra vez: ve todo
  cv.addEventListener('dblclick', (e) => { if (AY && AY.on) return; if (!vacio(e)) return; e.preventDefault(); navDoble(e); });
  cv.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); }); // sin el auto-scroll del botón del medio
  document.addEventListener('keyup', (e) => { if (e.key !== ' ' || !NAV.esp) return; const u = NAV.esp.usado; NAV.esp = null; if (!NAV.mano) cv.classList.remove('mano'); if (!u && !(e.target && e.target.tagName === 'INPUT')) $('play').click(); });
  { const z = document.createElement('div'); z.id = 'zoom'; z.setAttribute('role', 'toolbar'); z.setAttribute('aria-label', 'Zoom');
    z.innerHTML = '<button id="znm" aria-label="Mover el mapa (H)"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1 V13 M1 7 H13 M7 1 L5 3 M7 1 L9 3 M7 13 L5 11 M7 13 L9 11 M1 7 L3 5 M1 7 L3 9 M13 7 L11 5 M13 7 L11 9" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg></button><button id="znl" aria-label="Alejar">−</button><button id="znp" aria-label="Zoom 100%">100%</button><button id="znc" aria-label="Acercar">+</button><button id="znt" aria-label="Ver todo el set (Shift 1)"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 5 V1 H5 M9 1 H13 V5 M13 9 V13 H9 M5 13 H1 V9" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg></button><button id="zns" aria-label="Ir a la canción (Shift 2)"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="2.5" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.4"></rect><rect x="5.5" y="5.5" width="3" height="3" fill="currentColor"></rect></svg></button>';
    $('stage').append(z); $('znm').addEventListener('click', () => navMano()); $('znl').addEventListener('click', () => navPaso(1 / 1.5)); $('znc').addEventListener('click', () => navPaso(1.5)); $('znp').addEventListener('click', () => navIr(null, null, 1)); $('znt').addEventListener('click', navTodo); $('zns').addEventListener('click', navCancion); setTimeout(navPinta, 0); }
  const barHit = (e) => { const [x, y] = local(e), tol = (e.pointerType === 'touch' ? 16 : 9) / S; for (const b of BAR.slice().reverse()) { const ly = b.y - b.r - 10 / S; if (Math.abs(x - b.x) < 60 / S && Math.abs(y - ly) < 13 / S) return b; } for (const b of BAR.slice().reverse()) if (Math.abs(Math.hypot(x - b.x, y - b.y) - b.r) < tol) return b; return null; }; // el nombre o el borde del círculo agarran la canción entera
  cv.addEventListener('pointerdown', (e) => { if (PTS.size === 0) { const b = barHit(e); if (b) { e.preventDefault(); e.stopImmediatePropagation(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} const [x, y] = local(e); BDRAG = { id: e.pointerId, b, sx: x, sy: y, x0: b.x, y0: b.y, moved: false, fs: F.filter((f) => !f.in && barrioDe(f) === b).map((f) => { const [fx, fy] = px(f); return [f, fx - b.x, fy - b.y]; }) }; return; } } }, true);
  cv.addEventListener('pointermove', (e) => { if (!BDRAG || BDRAG.id !== e.pointerId) return; e.stopImmediatePropagation(); const [x, y] = local(e), d = BDRAG; if (!d.moved && Math.hypot(x - d.sx, y - d.sy) * S > 6) d.moved = true; if (!d.moved) return; let nx = Math.max(d.b.r * .5, Math.min(W - d.b.r * .5, d.x0 + x - d.sx)), ny = Math.max(d.b.r * .5, Math.min(H - d.b.r * .5, d.y0 + y - d.sy)); for (let it = 0; it < 3; it++) for (const o of BAR) { if (o === d.b) continue; const dx = nx - o.x, dy = ny - o.y, dd = Math.hypot(dx, dy) || .1, m = o.r + d.b.r + 8; if (dd < m) { nx = o.x + dx / dd * m; ny = o.y + dy / dd * m; } } d.b.x = nx; d.b.y = ny; for (const [f, ox, oy] of d.fs) { f.x = c01((nx + ox - A.x) / A.w); f.y = c01((ny + oy - A.y) / A.h); f.tw = null; f.mv = null; } BARV++; }, true); // la canción se mueve entera, con sus figuras: suena igual y no pisa a otra
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { if (!BDRAG || BDRAG.id !== e.pointerId) return; e.stopImmediatePropagation(); const d = BDRAG; BDRAG = null; if (!d.moved) { if (MODO === 'tocar') { if (!deckDe(d.b)) mzCarga(MZ.xf < .5 ? 'b' : 'a', d.b.id); else toast('MEZCLA', bNombre(d.b) + ' ya está en el deck ' + deckDe(d.b).toUpperCase(), 1); } else { BSEL = d.b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); } } else { barGuarda(); barrioAplica(); save(); paintBar(); } }, true);
  cv.addEventListener('pointerdown', (e) => { const em = vacio(e); PTS.set(e.pointerId, { x: e.clientX, y: e.clientY, em });
    if (!CAMG && em && e.pointerType !== 'mouse') { const otro = [...PTS.entries()].find(([i, p]) => i !== e.pointerId && p.em); if (otro && PTS.size === 2) { // segundo dedo en el vacío: era un gesto de mapa, no de música
      e.preventDefault(); e.stopImmediatePropagation(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} boxStop(); box = null; TZ.d = null; BL.d = null; VD.d = null; BJ.drag = null; SO.dedo = 0; clearTimeout(ED.lp); ED.lp = 0; drags.delete(otro[0]);
      CAMG = { ids: [otro[0], e.pointerId] }; Object.assign(CAMG, camPar()); return; } }
  }, true);
  cv.addEventListener('pointermove', (e) => { const p = PTS.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; } if (!CAMG || !CAMG.ids.includes(e.pointerId)) return; e.stopImmediatePropagation(); const q = camPar(); if (Math.abs(q.d / CAMG.d - 1) > .004) camZoom(q.d / CAMG.d, q.mx, q.my); camMueve(q.mx - CAMG.mx, q.my - CAMG.my); Object.assign(CAMG, q); }, true);
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { PTS.delete(e.pointerId); if (CAMG && CAMG.ids.includes(e.pointerId)) { e.stopImmediatePropagation(); CAMG.fin = (CAMG.fin || 0) + 1; if (CAMG.fin >= 2 || !CAMG.ids.some((i) => PTS.has(i))) CAMG = null; camGuarda(); } }, true);
  cv.addEventListener('pointerdown', (e) => {
    histPush();
    { const [lx, ly] = local(e), hit = F.find((f) => { if (f.in) return false; const [fx, fy] = px(f); return Math.hypot(fx - lx, fy - ly) < rad(f) + 8; }); clearTimeout(ED.lp); if (hit && samp(hit)) { ED.lpx = e.clientX; ED.lpy = e.clientY; ED.lp = setTimeout(() => { if (drags.size <= 1) { for (const [id, d] of drags) if (d.fs && d.moved) return; drags.clear(); edAbrir(hit); } }, 600); } }
    if (document.activeElement === codei) codei.blur();
    const [x, y] = local(e), o = one(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (MOT === 'soplar' && !SO.mic && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f) + 4; })) { SO.dedo = performance.now(); SO.did = e.pointerId; return; }
    if (MOT === 'vida' && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f) + 4; })) { const i = vidaCelda(x, y); if (i >= 0) { VD.val = VD.g[i] ? 0 : 1; VD.g[i] = VD.val; VD.hist = []; VD.d = { id: e.pointerId }; } return; }
    if (MOT === 'billar' && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f) + 6; })) { BL.d = { id: e.pointerId, x0: x, y0: y, x, y }; return; }
    if (MOT === 'trazo' && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f) + 6; })) { TZ.d = { id: e.pointerId, pts: [[x, y]] }; return; }
    if (MOT === 'bandeja' && !BJ.sens && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f) + 6; })) { BJ.drag = { id: e.pointerId, x0: x, y0: y }; return; }
    if (MOT === 'radar' && Math.abs(x - (A.x + A.w / 2)) < 16 && Math.abs(y - (A.y + A.h / 2)) < 12 && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < rad(f); })) { RSPD = RSPD === 1 ? 2 : RSPD === 2 ? .5 : 1; try { localStorage.setItem('lienzo-radar', String(RSPD)); } catch (er) {} toast('RADAR', RSPD === 1 ? 'una vuelta por compás' : RSPD === 2 ? 'una vuelta cada 2 compases' : 'dos vueltas por compás', 1); return; }
    if (o) { const [hx, hy] = handle(o); if (Math.hypot(hx - x, hy - y) < 16) { drags.set(e.pointerId, { h: o, sx: x, sy: y, moved: false }); return; } }
    { const d = dsel && DU.find((q) => q.id === dsel); if (d) { const [hx, hy] = duHandle(d); if (Math.hypot(hx - x, hy - y) < 16) { drags.set(e.pointerId, { dh: d, sx: x, sy: y, moved: false }); return; } } }
    for (const d of DU) { const [qx, qy] = duPx(d); if (Math.hypot(qx - x, qy - y) < 20) { d.grab = true; dsel = d.id; sel.clear(); drags.set(e.pointerId, { du: d }); paintUI(); return; } }
    if (dsel) { dsel = null; paintUI(); }
    let f = null; // sacar la comida: arrastra el puntito que gira dentro de la figura
    for (const q of F) if (q.in && q.dx !== undefined && Math.hypot(q.dx - x, q.dy - y) < 12) { f = q; release(q, true, true); q.x = c01((x - A.x) / A.w); q.y = c01((y - A.y) / A.h); after(); break; }
    if (!f) f = pick(x, y);
    if (!f) {
      if (drags.size || box) return;
      const b = (box = { id: e.pointerId, x0: x, y0: y, x1: x, y1: y, add: e.shiftKey, had: sel.size > 0, wave: false });
      b.tm = setTimeout(() => { if (box === b && boxTiny() && playing) { b.wave = true; emit(b.x1, b.y1); b.iv = setInterval(() => { if (box === b) emit(b.x1, b.y1); }, STEP * 4000); } }, 350); // mantener = ondas a tiempo
      return;
    }
    if (e.shiftKey) { if (sel.has(f.id)) sel.delete(f.id); else sel.add(f.id); paintUI(); return; }
    if (!sel.has(f.id)) { if (!drags.size) sel.clear(); sel.add(f.id); paintUI(); }
    const ids = sel.has(f.id) && !drags.size ? [...sel] : [f.id];
    drags.set(e.pointerId, { fs: F.filter((q) => ids.includes(q.id)).map((q) => ({ f: q, x: q.x, y: q.y })), sx: x, sy: y, moved: false });
  });
  cv.addEventListener('pointermove', (e) => {
    if (ED.lp && Math.hypot(e.clientX - (ED.lpx || 0), e.clientY - (ED.lpy || 0)) > 8) { clearTimeout(ED.lp); ED.lp = 0; }
    if (VD.d && VD.d.id === e.pointerId) { const [x, y] = local(e), i = vidaCelda(x, y); if (i >= 0) VD.g[i] = VD.val; return; }
    if (BL.d && BL.d.id === e.pointerId) { const [x, y] = local(e); BL.d.x = x; BL.d.y = y; return; }
    if (TZ.d && TZ.d.id === e.pointerId) { const [x, y] = local(e), l = TZ.d.pts[TZ.d.pts.length - 1]; if (Math.hypot(x - l[0], y - l[1]) > 3 && TZ.d.pts.length < 400) TZ.d.pts.push([x, y]); return; }
    if (BJ.drag && BJ.drag.id === e.pointerId) { const [x, y] = local(e), dx = x - BJ.drag.x0, dy = y - BJ.drag.y0, d = Math.hypot(dx, dy); BJ.gx = d > 6 ? dx / Math.max(d, 60) * 1100 * Math.min(1, d / 120) : 0; BJ.gy = d > 6 ? dy / Math.max(d, 60) * 1100 * Math.min(1, d / 120) : 0; return; }
    const [x, y] = local(e);
    if (box && box.id === e.pointerId) { box.x1 = x; box.y1 = y; return; }
    const d = drags.get(e.pointerId); if (!d) return;
    if (d.du) { d.du.x = c01((x - A.x) / A.w); d.du.y = c01((y - A.y) / A.h); return; }
    if (d.dh) { if (!d.moved && Math.hypot(x - d.sx, y - d.sy) > 5) d.moved = true; if (!d.moved) return; const [cx, cy] = duPx(d.dh); d.dh.vol = Math.max(.5, Math.min(1.5, (Math.hypot(x - cx, y - cy) - 18) / 10)); return; }
    if (d.h) { // cuadrito: hacia afuera o adentro = volumen (tamaño); alrededor = giro
      if (!d.moved && Math.hypot(x - d.sx, y - d.sy) > 5) d.moved = true; if (!d.moved) return;
      const f = d.h, [cx, cy] = px(f), dist = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) + Math.PI / 2, n = len(f);
      f.vol = Math.max(.2, Math.min(2, (dist - 21) / 6)); f.r = ((Math.round(a / (2 * Math.PI) * n) % n) + n) % n; computeK(); liveParams(); return;
    }
    if (!d.moved && Math.hypot(x - d.sx, y - d.sy) > 6) d.moved = true;
    if (!d.moved) return;
    { const tn = performance.now(); if (d.lt) { const ddt = Math.max(1, tn - d.lt) / 1000, a = .45; d.vx = (1 - a) * (d.vx || 0) + a * (x - d.lx) / ddt; d.vy = (1 - a) * (d.vy || 0) + a * (y - d.ly) / ddt; } d.lt = tn; d.lx = x; d.ly = y; }
    const dx = (x - d.sx) / A.w, dy = (y - d.sy) / A.h; for (const q of d.fs) { q.f.x = c01(q.x + dx); q.f.y = c01(q.y + dy); q.f.mv = null; q.f.tw = null; }
    computeK(); liveParams();
  });
  const end = (e) => {
    if (box && box.id === e.pointerId) {
      const x0 = Math.min(box.x0, box.x1), x1 = Math.max(box.x0, box.x1), y0 = Math.min(box.y0, box.y1), y1 = Math.max(box.y0, box.y1);
      boxStop();
      if (box.wave) { box = null; return; }
      if (!box.add) sel.clear();
      if (boxTiny() && !box.had && !box.add) emit(box.x1, box.y1); // toque en el vacío sin nada elegido = una onda
      if (x1 - x0 > 8 || y1 - y0 > 8) for (const f of F) { if (f.in) continue; const [fx, fy] = px(f); if (fx >= x0 && fx <= x1 && fy >= y0 && fy <= y1) sel.add(f.id); }
      box = null; paintUI(); return;
    }
    { const q = drags.get(e.pointerId); if (q && q.fs && !q.moved && q.fs.length === 1) { const f = q.fs[0].f, t = performance.now(); if (lastTap.id === f.id && t - lastTap.t < 380) { lastTap.id = null; sel.clear(); sel.add(f.id); sleepSel(); } else { lastTap.id = f.id; lastTap.t = t; } } }
    const d = drags.get(e.pointerId); if (d && d.du) { d.du.grab = false; d.du.lt = performance.now() / 1000 + 2.5; d.du.hold = 8; d.du.tg = null; d.du.stay = 0; d.du.arr = false; saveDu(); }
    if (d && d.dh) { if (!d.moved) nextCh(d.dh); else { if (playing) duField(BR.bar); liveParams(); duApply(); } saveDu(); }
    if (d && d.fs && d.moved && d.fs.length === 1) { const f = d.fs[0].f; tryEat(f); if (!f.in && d.lt && performance.now() - d.lt < 90) launch(f, d.vx || 0, d.vy || 0); }
    if (d && d.h && !d.moved) nextCycle(d.h); // toque en el cuadrito = cambia el ciclo
    if (drags.delete(e.pointerId)) save();
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { clearTimeout(ED.lp); ED.lp = 0; }); for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { if (SO.dedo && SO.did === e.pointerId) { SO.dedo = 0; return; } if (VD.d && VD.d.id === e.pointerId) { VD.d = null; return; } if (BL.d && BL.d.id === e.pointerId) { const d = BL.d; BL.d = null; if (ev !== 'pointerup') return; const L = Math.hypot(d.x - d.x0, d.y - d.y0); if (L > 15) blLanza(d.x0, d.y0, (d.x - d.x0) * 4, (d.y - d.y0) * 4); else { const i = BL.b.findIndex((b) => Math.hypot(b.x - d.x0, b.y - d.y0) < 16); if (i >= 0) BL.b.splice(i, 1); else { const a = Math.random() * 6.283; blLanza(d.x0, d.y0, Math.cos(a) * 380, Math.sin(a) * 380); } } return; } if (TZ.d && TZ.d.id === e.pointerId) { tzFin(ev === 'pointerup'); return; } if (BJ.drag && BJ.drag.id === e.pointerId) { if (Math.hypot(BJ.gx, BJ.gy) < 1) { BJ.gx = 0; BJ.gy = 0; } BJ.drag = null; } });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (e.altKey) { const [x, y] = local(e), f = pick(x, y); if (!f) return; if (!sel.has(f.id)) { sel.clear(); sel.add(f.id); } const dir = e.deltaY > 0 ? -1 : 1; if (e.shiftKey) turn(dir); else grow(dir); return; } // Alt + rueda: tamaño (Shift: giro)
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), dx = e.deltaX * (e.deltaMode === 1 ? 33 : 1), pad = e.deltaMode === 0 && (Math.abs(e.deltaX) > .5 || !Number.isInteger(e.deltaY) || Math.abs(e.deltaY) < 40);
    if (e.ctrlKey || e.metaKey) camZoom(Math.exp(-dy * (pad ? .012 : .0025)), mx, my); // pellizco del trackpad o Ctrl + rueda
    else if (pad) camMueve(-dx, -dy); // dos dedos en el trackpad: mover
    else if (e.shiftKey) camMueve(-dy, 0); else camZoom(Math.exp(-dy * .0022), mx, my); // rueda del mouse: acercar / alejar donde está el puntero
    navPinta(); }, { passive: false });
  document.addEventListener('keyup', (e) => { if (e.key === 'r' || e.key === 'R') iman(false); if (e.key === 't' || e.key === 'T') congelar(false); if (e.key === 'u' || e.key === 'U') redoble(false); if (e.key === 'q' || e.key === 'Q') corte(false); if (e.key === 'w' || e.key === 'W') subida(false); });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key;
    if ((e.metaKey || e.ctrlKey) && (k === '=' || k === '+' || k === '-' || k === '0')) { e.preventDefault(); if (k === '0') navIr(null, null, 1); else navPaso(k === '-' ? 1 / 1.5 : 1.5); return; }
    if (e.shiftKey && (k === '!' || e.code === 'Digit1')) { e.preventDefault(); navTodo(); return; }
    if (e.shiftKey && (k === '@' || k === '"' || e.code === 'Digit2')) { e.preventDefault(); navCancion(); return; }
    if ((k === 'h' || k === 'H') && !e.metaKey && !e.ctrlKey) { navMano(); return; }
    if ((k === 'g' || k === 'G') && !e.metaKey && !e.ctrlKey) { mzModo(MODO === 'tocar' ? 'crear' : 'tocar'); return; }
    if (MODO === 'tocar' && !e.metaKey && !e.ctrlKey && mzTecla(k, e)) return;
    if ((k === 'x' || k === 'X') && !e.metaKey && !e.ctrlKey) { rxPon(); return; }
    if (k === '?') { ayuPon(); return; }
    if (k === 'Escape' && AY.on) { ayuPon(false); return; }
    if ((k === 'z' || k === 'Z') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (e.shiftKey) rehacer(); else deshacer(); return; } if ((k === 'y' || k === 'Y') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); rehacer(); return; }
    if (k === ' ') { e.preventDefault(); if (!e.repeat) NAV.esp = { usado: false }; cv.classList.add('mano'); return; }
    else if ((k === 'f' || k === 'F') && !e.metaKey && !e.ctrlKey) verTodo();
    else if (k === '0' && !e.metaKey && !e.ctrlKey) verTodo(false);
    else if ((k === 'q' || k === 'Q') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) corte(true); }
    else if ((k === 'w' || k === 'W') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) subida(true); }
    else if ((k === 'e' || k === 'E') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) bajon(); }
    else if ((k === 'v' || k === 'V') && !e.metaKey && !e.ctrlKey) $('viv').click();
    else if ((k === 'r' || k === 'R') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) iman(true); }
    else if ((k === 't' || k === 'T') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) congelar(true); }
    else if ((k === 'u' || k === 'U') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) redoble(true); }
    else if ((k === 'y' || k === 'Y') && !e.metaKey && !e.ctrlKey) { if (!e.repeat) explosion(); }
    else if (k === 'Delete' || k === 'Backspace') removeSel();
    else if (k === 'm' || k === 'M') sleepSel();
    else if (k === 'Escape') { sel.clear(); paintUI(); }
    else if (k === 'd' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dupSel(); }
    else if (k === 'a' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); for (const f of F) sel.add(f.id); paintUI(); }
    else if (k === '+' || k === '=') grow(1); else if (k === '-') grow(-1); else if (k === ']') turn(1); else if (k === '[') turn(-1);
    else if (k === 's' || k === 'S') nextSound(); else if (k === 'c' || k === 'C') { const o = one(); if (o) nextCycle(o); }
    else { const n = +k; if (n >= 1 && n <= TY.length) add(TY[n - 1]); }
  });

  /* ---------- dibujo ---------- */
  const CS = getComputedStyle(document.documentElement), C = (v) => CS.getPropertyValue(v).trim();
  const INK = C('--ink'), MUTE = C('--mute'), LINE = C('--line'), FONT = '400 10px ' + C('--mono'); let HOT = C('--hot'), BG = C('--bg');
  const tbuf = new Float32Array(512), NP = 96, KW = { kick: 42, bajo: 42, hat: 6, perc: 10, acorde: 16, acido: 8, stab: 16, drone: 30, bleep: 6, ruido: 10, voz: 14, zap: 12, organo: 22, reese: 34, wobble: 30, super: 10, tr808: 40, sirena: 8, hoover: 18, palmada: 10, rimshot: 6, cencerro: 8, shaker: 5, pandereta: 6, conga: 16, bongo: 12, tom: 20, crash: 6, ride: 5, snarebreak: 12, chasquido: 6, piano: 14, pad: 24, tr909: 8, dx7: 14, moog: 34, sh101: 26, prophet: 18, hammond: 16, clavinet: 12, vocoder: 18, speak: 14, arpegiador: 10, logdrum: 30, guira: 8, dembow: 10, guaracha: 30, cuerdas: 24, rave: 16, garage: 14, psy: 34, synthwave: 10, flauta: 12, footwork: 36, jungle: 12, baile: 10, hardstyle: 18, campana: 8, rondador: 12, quena: 12, bombo: 34, marimbae: 10, cununo: 12, guasa: 8, bocina: 24, sanjuanito: 14, bomba: 16, marimba: 10, kalimba: 10, handpan: 16, steel: 10, tabla: 10, gong: 26, campanas: 14, maracas: 6, cajon: 18, djembe: 14, charango: 12, zampona: 12, gaita: 12, sitar: 12, koto: 10, berimbau: 12, shepard: 22, risset: 10, fibonacci: 10, primos: 10, pi: 8, fractal: 24, riser: 16, bajada: 16, impacto: 32, tapestop: 18, rewind: 14, laser: 8, sub: 40, scratch: 10, airhorn: 12, grito: 10, ecomc: 12, vidrio: 8, madera: 8, metal: 14, goma: 12, piedra: 10, agua: 10, papel: 8, bambu: 10, gota: 8, lluvia: 14, viento: 18, trueno: 28, fuego: 16, hielo: 10, ola: 22, pulsar: 12, sputnik: 10, gravitacional: 20, jupiter: 22, geiger: 6, sonar: 10, morse: 8, latido: 30, respiracion: 18, pisada: 10, silbido: 10, beatbox: 14, aplauso: 10, grillo: 6, rana: 12, ballena: 22, pajaro: 8, abeja: 12, metro: 18, semaforo: 8, alarma: 10, ascensor: 10, lavadora: 18, teclado: 8, reloj: 10, braam: 34, theremin: 10, timbal: 28, gramofono: 10, cajamusica: 8, radio40: 14, cinta60: 20, disco70: 30, gated80: 12, modem90: 14, campanagigante: 34, coro: 22, cuerdainf: 20, alreves: 12, tamborgigante: 40, ktechno: 42, krumble: 42, khouse: 42, kminimal: 42, kclasico: 42, kduro: 42, mandolina: 10, fisarmonica: 16, tamburello: 10, zampogna: 16, taiko: 30, shakuhachi: 12, cuica: 8, pingullo: 10, churo: 22, launeddas: 10, tanpura: 18, bansuri: 10, dhol: 20, shamisen: 10, surdo: 28, agogo: 10, guacharaca: 10, claves: 10, timbales: 10, kora: 10, talkingdrum: 10, erhu: 10, guzheng: 10, gamelan: 10, bandoneon: 16, castanuelas: 10, flamenca: 10, oud: 10, darbuka: 10, ney: 10, didgeridoo: 22, tinwhistle: 10, bodhran: 10, tuvoz: 14, glitch: 10, resorte: 12, motosierra: 30, alien: 12, monstruo: 30, burbuja: 12, risa: 22, telefono: 12, ovni: 22, pelota: 10, pato: 12, cremallera: 10, latigo: 10, cohete: 22, tobogan: 12, achis: 10 , lobo: 22, gato: 12, perro: 10, vaca: 26, gallo: 22, buho: 12, delfin: 10, mosquito: 22, cigarra: 10, elefante: 24, mono: 22, cuervo: 22, murcielago: 10, volcan: 30, terremoto: 34, granizo: 10, cascada: 22, hojas: 10, cueva: 12, geiser: 22, claxon: 12, tren: 10, obra: 10, puerta: 22, skate: 10, monedas: 10, spray: 10, plastico: 10, globo: 12, tenedor: 12, regla: 12, liga: 12, copa: 12, botella: 12, corcho: 10 , llorona: 14, surf: 14, powerchord: 14, palmmute: 10, funkgtr: 14, skank: 14, slap: 10, bajo80: 30, fretless: 30, dub: 30, honky: 14, rhodes: 14, saxo: 14, trompeta: 14, metales: 14, armonica: 14, talkbox: 14, gfunk: 14, vozji: 18, vozgrito: 18, vozopera: 18, vozulula: 18, vozlamento: 18, vozscat: 18, vozcoro: 18, vozyeah: 18 , clap808: 10, clapgrande: 10, palmas: 10, clapgate: 10, clapseco: 10, palmasflam: 10, claptrap: 10, clapsnare: 10 }, wbuf = new Float32Array(2048), TRI = 2 * Math.PI / 3, strT = {};
  function base(ty, th) {
    if (ty === 'clap808') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(4 * th));
    if (ty === 'clapgrande') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(5 * th));
    if (ty === 'palmas') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(6 * th));
    if (ty === 'clapgate') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(7 * th));
    if (ty === 'clapseco') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(8 * th));
    if (ty === 'palmasflam') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(9 * th));
    if (ty === 'claptrap') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(10 * th));
    if (ty === 'clapsnare') return .6 + .4 * Math.abs(Math.cos(th)) * (.85 + .15 * Math.cos(11 * th));
    if (ty === 'llorona') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.60 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(12 * th));
    if (ty === 'surf') return Math.min(1.45 / Math.abs(Math.cos(th)), 0.64 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(14 * th));
    if (ty === 'powerchord') return Math.min(1.50 / Math.abs(Math.cos(th)), 0.68 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(16 * th));
    if (ty === 'palmmute') return .8 + .15 * Math.cos(8 * th) * Math.abs(Math.sin(th));
    if (ty === 'funkgtr') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.52 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(8 * th));
    if (ty === 'skank') return Math.min(1.35 / Math.abs(Math.cos(th)), 0.56 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(10 * th));
    if (ty === 'slap') return .8 + .15 * Math.cos(3 * th) * Math.abs(Math.sin(th));
    if (ty === 'bajo80') return .82 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(3 * th));
    if (ty === 'fretless') return .82 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(5 * th));
    if (ty === 'dub') return .82 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(6 * th));
    if (ty === 'honky') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.52 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(8 * th));
    if (ty === 'rhodes') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.60 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(12 * th));
    if (ty === 'saxo') return Math.min(1.50 / Math.abs(Math.cos(th)), 0.68 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(16 * th));
    if (ty === 'trompeta') return Math.min(1.25 / Math.abs(Math.cos(th)), 0.48 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(6 * th));
    if (ty === 'metales') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.60 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(12 * th));
    if (ty === 'armonica') return Math.min(1.35 / Math.abs(Math.cos(th)), 0.56 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(10 * th));
    if (ty === 'talkbox') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.52 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(8 * th));
    if (ty === 'gfunk') return Math.min(1.50 / Math.abs(Math.cos(th)), 0.68 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(16 * th));
    if (ty === 'vozji') return .66 + .22 * Math.abs(Math.sin(3.5 * th)) + .08 * Math.cos(21 * th);
    if (ty === 'vozgrito') return .66 + .22 * Math.abs(Math.sin(1.5 * th)) + .08 * Math.cos(9 * th);
    if (ty === 'vozopera') return .66 + .22 * Math.abs(Math.sin(3.5 * th)) + .08 * Math.cos(21 * th);
    if (ty === 'vozulula') return .66 + .22 * Math.abs(Math.sin(3.5 * th)) + .08 * Math.cos(21 * th);
    if (ty === 'vozlamento') return .66 + .22 * Math.abs(Math.sin(4.0 * th)) + .08 * Math.cos(24 * th);
    if (ty === 'vozscat') return .66 + .22 * Math.abs(Math.sin(3.5 * th)) + .08 * Math.cos(21 * th);
    if (ty === 'vozcoro') return .66 + .22 * Math.abs(Math.sin(1.5 * th)) + .08 * Math.cos(9 * th);
    if (ty === 'vozyeah') return .66 + .22 * Math.abs(Math.sin(1.5 * th)) + .08 * Math.cos(9 * th);
    if (ty === 'lobo') return .62 + .26 * Math.abs(Math.sin(2.5 * th)) + .1 * Math.cos(15 * th);
    if (ty === 'gato') return Math.min(1.20 / Math.abs(Math.cos(th)), 0.48 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'perro') return .78 + .16 * Math.cos(3 * th) * Math.abs(Math.sin(th + 0.3));
    if (ty === 'vaca') return .62 + .26 * Math.abs(Math.sin(3.0 * th)) + .1 * Math.cos(18 * th);
    if (ty === 'gallo') return .62 + .26 * Math.abs(Math.sin(4.0 * th)) + .1 * Math.cos(24 * th);
    if (ty === 'buho') return Math.min(1.35 / Math.abs(Math.cos(th)), 0.60 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(14 * th));
    if (ty === 'delfin') return .78 + .16 * Math.cos(5 * th) * Math.abs(Math.sin(th + 0.5));
    if (ty === 'mosquito') return .62 + .26 * Math.abs(Math.sin(3.0 * th)) + .1 * Math.cos(18 * th);
    if (ty === 'cigarra') return .78 + .16 * Math.cos(6 * th) * Math.abs(Math.sin(th + 0.6));
    if (ty === 'elefante') return .62 + .26 * Math.abs(Math.sin(2.5 * th)) + .1 * Math.cos(15 * th);
    if (ty === 'mono') return .62 + .26 * Math.abs(Math.sin(3.0 * th)) + .1 * Math.cos(18 * th);
    if (ty === 'cuervo') return .62 + .26 * Math.abs(Math.sin(1.5 * th)) + .1 * Math.cos(9 * th);
    if (ty === 'murcielago') return .78 + .16 * Math.cos(5 * th) * Math.abs(Math.sin(th + 0.5));
    if (ty === 'volcan') return .62 + .26 * Math.abs(Math.sin(2.0 * th)) + .1 * Math.cos(12 * th);
    if (ty === 'terremoto') return .62 + .26 * Math.abs(Math.sin(3.0 * th)) + .1 * Math.cos(18 * th);
    if (ty === 'granizo') return .78 + .16 * Math.cos(3 * th) * Math.abs(Math.sin(th + 0.3));
    if (ty === 'cascada') return .62 + .26 * Math.abs(Math.sin(2.5 * th)) + .1 * Math.cos(15 * th);
    if (ty === 'hojas') return .78 + .16 * Math.cos(8 * th) * Math.abs(Math.sin(th + 0.8));
    if (ty === 'cueva') return Math.min(1.35 / Math.abs(Math.cos(th)), 0.60 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(14 * th));
    if (ty === 'geiser') return .62 + .26 * Math.abs(Math.sin(3.0 * th)) + .1 * Math.cos(18 * th);
    if (ty === 'claxon') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.56 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(12 * th));
    if (ty === 'tren') return .78 + .16 * Math.cos(6 * th) * Math.abs(Math.sin(th + 0.6));
    if (ty === 'obra') return .78 + .16 * Math.cos(3 * th) * Math.abs(Math.sin(th + 0.3));
    if (ty === 'puerta') return .62 + .26 * Math.abs(Math.sin(3.0 * th)) + .1 * Math.cos(18 * th);
    if (ty === 'skate') return .78 + .16 * Math.cos(5 * th) * Math.abs(Math.sin(th + 0.5));
    if (ty === 'monedas') return .78 + .16 * Math.cos(8 * th) * Math.abs(Math.sin(th + 0.8));
    if (ty === 'spray') return .78 + .16 * Math.cos(4 * th) * Math.abs(Math.sin(th + 0.4));
    if (ty === 'plastico') return .78 + .16 * Math.cos(8 * th) * Math.abs(Math.sin(th + 0.8));
    if (ty === 'globo') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.56 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(12 * th));
    if (ty === 'tenedor') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.56 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(12 * th));
    if (ty === 'regla') return Math.min(1.20 / Math.abs(Math.cos(th)), 0.48 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'liga') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.64 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(16 * th));
    if (ty === 'copa') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.64 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(16 * th));
    if (ty === 'botella') return Math.min(1.20 / Math.abs(Math.cos(th)), 0.48 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'corcho') return .78 + .16 * Math.cos(5 * th) * Math.abs(Math.sin(th + 0.5));
    if (ty === 'glitch') return .7 + .25 * Math.sign(Math.sin(7 * th)) * Math.abs(Math.cos(3 * th));
    if (ty === 'resorte') return .55 + .4 * Math.abs(Math.sin(6 * th)) * (.6 + .4 * Math.cos(th));
    if (ty === 'motosierra') { const Q = Math.PI / 6, u = ((th % Q) + Q) % Q; return .7 + .3 * u / Q; }
    if (ty === 'alien') return .7 + .2 * Math.cos(3 * th) + .12 * Math.sin(th);
    if (ty === 'monstruo') return .8 + .22 * Math.pow(Math.abs(Math.sin(4 * th)), 6) * (Math.sin(th) < 0 ? 1.4 : .5);
    if (ty === 'burbuja') return .62 + .18 * Math.cos(th) * Math.cos(th);
    if (ty === 'risa') return .7 + .25 * Math.abs(Math.sin(th)) * (Math.sin(th) > 0 ? 1 : .2);
    if (ty === 'telefono') return Math.min(1.1 / Math.abs(Math.cos(th)), .55 / Math.abs(Math.sin(th))) * (.92 + .08 * Math.cos(4 * th));
    if (ty === 'ovni') return Math.min(1.3 / Math.abs(Math.cos(th)), (Math.sin(th) < 0 ? .55 : .32) / Math.abs(Math.sin(th)));
    if (ty === 'pelota') return .72;
    if (ty === 'pato') return .7 + .3 * Math.max(0, Math.cos(th)) * Math.abs(Math.cos(th));
    if (ty === 'cremallera') return .55 + .3 * Math.abs(Math.sin(10 * th));
    if (ty === 'latigo') return .4 + .6 * Math.pow(Math.abs(Math.cos(th / 2)), 8);
    if (ty === 'cohete') return Math.min(.5 / Math.abs(Math.cos(th)), 1.25 / Math.abs(Math.sin(th))) * (Math.sin(th) < 0 ? 1 : .8);
    if (ty === 'tobogan') return .5 + .45 * Math.abs(Math.sin(th + .4 * Math.sin(3 * th)));
    if (ty === 'achis') return .6 + .3 * Math.pow(Math.abs(Math.cos(5 * th)), 2) + .08 * Math.sin(13 * th);
    if (ty === 'tuvoz') return .78 + .16 * Math.sin(9 * th) * Math.pow(Math.abs(Math.cos(th)), 2) + .06 * Math.cos(th); // onda de voz
    const c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th));
    if (ty === 'bajo') return .84 / Math.max(c, s);
    if (ty === 'acido' || ty === 'stab') return 1.2 / (c + s);
    if (ty === 'drone') return Math.min(1.75 / c, .5 / s);
    if (ty === 'hat') return .42 + .8 * Math.pow(Math.abs(Math.sin(2 * th)), 3);
    if (ty === 'perc') { const u = (((th + Math.PI / 2) % TRI) + TRI) % TRI; return .62 / Math.cos(u - Math.PI / 3); }
    if (ty === 'bleep') return .5;
    if (ty === 'organo') { const H = Math.PI / 3, u = ((th % H) + H) % H; return .88 / Math.cos(u - H / 2); }
    if (ty === 'reese') return .7 + .34 * Math.abs(Math.cos(2.5 * th));
    if (ty === 'palmada') return .6 + .4 * Math.abs(Math.cos(th));
    if (ty === 'rimshot') return .45 + .6 * Math.pow(Math.abs(Math.cos(2 * th)), 10);
    if (ty === 'cencerro') { const Q = 2 * Math.PI / 5, u = (((th + Math.PI / 2) % Q) + Q) % Q; return .82 * Math.cos(Math.PI / 5) / Math.cos(u - Math.PI / 5); }
    if (ty === 'shaker') return 1 / Math.sqrt(Math.pow(Math.cos(th) / .5, 2) + Math.pow(Math.sin(th) / 1.05, 2));
    if (ty === 'pandereta') return .95 + .13 * Math.cos(8 * th);
    if (ty === 'conga') return .85 + .18 * Math.sin(th);
    if (ty === 'bongo') return .72 + .3 * Math.pow(Math.abs(Math.cos(th)), 4);
    if (ty === 'tom') { const Q = 2 * Math.PI / 7, u = ((th % Q) + Q) % Q; return .9 * Math.cos(Math.PI / 7) / Math.cos(u - Math.PI / 7); }
    if (ty === 'crash') return .5 + .55 * Math.pow(Math.abs(Math.cos(4 * th)), 3);
    if (ty === 'ride') return .5 + .55 * Math.pow(Math.abs(Math.cos(3 * th)), 6);
    if (ty === 'snarebreak') return .82 / Math.max(Math.abs(Math.cos(th + .785)), Math.abs(Math.sin(th + .785))) + .08 * Math.sin(12 * th);
    if (ty === 'chasquido') return .45 + .45 * Math.pow(Math.abs(Math.sin(th / 2)), 4);
    if (ty === 'piano') return Math.min(1.3 / Math.abs(Math.cos(th)), .62 / Math.abs(Math.sin(th)));
    if (ty === 'pad') return 1 + .14 * Math.sin(2 * th) + .1 * Math.sin(3 * th + 1);
    if (ty === 'pingullo') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.65 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(14 * th));
    if (ty === 'churo') return .6 + .3 * Math.abs(Math.sin(1.5 * th)) + .1 * Math.cos(9 * th);
    if (ty === 'launeddas') return Math.min(1.20 / Math.abs(Math.cos(th)), 0.45 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(6 * th));
    if (ty === 'tanpura') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.85 + .15 * Math.abs(Math.cos(6 * th)));
    if (ty === 'bansuri') return Math.min(1.25 / Math.abs(Math.cos(th)), 0.50 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'dhol') return .82 + .12 * Math.cos(6 * th) * Math.abs(Math.sin(th + 0.6));
    if (ty === 'shamisen') return Math.min(1.25 / Math.abs(Math.cos(th)), 0.50 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'surdo') return .82 + .12 * Math.cos(5 * th) * Math.abs(Math.sin(th + 0.5));
    if (ty === 'agogo') return .82 + .12 * Math.cos(3 * th) * Math.abs(Math.sin(th + 0.3));
    if (ty === 'guacharaca') return .82 + .12 * Math.cos(7 * th) * Math.abs(Math.sin(th + 0.7));
    if (ty === 'claves') return .82 + .12 * Math.cos(6 * th) * Math.abs(Math.sin(th + 0.6));
    if (ty === 'timbales') return .82 + .12 * Math.cos(7 * th) * Math.abs(Math.sin(th + 0.7));
    if (ty === 'kora') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.65 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(14 * th));
    if (ty === 'talkingdrum') return .82 + .12 * Math.cos(4 * th) * Math.abs(Math.sin(th + 0.4));
    if (ty === 'erhu') return Math.min(1.25 / Math.abs(Math.cos(th)), 0.50 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'guzheng') return Math.min(1.20 / Math.abs(Math.cos(th)), 0.45 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(6 * th));
    if (ty === 'gamelan') return Math.min(1.20 / Math.abs(Math.cos(th)), 0.45 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(6 * th));
    if (ty === 'bandoneon') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.85 + .15 * Math.abs(Math.cos(6 * th)));
    if (ty === 'castanuelas') return .82 + .12 * Math.cos(5 * th) * Math.abs(Math.sin(th + 0.5));
    if (ty === 'flamenca') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.85 + .15 * Math.abs(Math.cos(6 * th)));
    if (ty === 'oud') return Math.min(1.35 / Math.abs(Math.cos(th)), 0.60 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(12 * th));
    if (ty === 'darbuka') return .82 + .12 * Math.cos(3 * th) * Math.abs(Math.sin(th + 0.3));
    if (ty === 'ney') return Math.min(1.30 / Math.abs(Math.cos(th)), 0.55 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(10 * th));
    if (ty === 'didgeridoo') return .6 + .3 * Math.abs(Math.sin(1.5 * th)) + .1 * Math.cos(9 * th);
    if (ty === 'tinwhistle') return Math.min(1.40 / Math.abs(Math.cos(th)), 0.65 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(14 * th));
    if (ty === 'bodhran') return .82 + .12 * Math.cos(7 * th) * Math.abs(Math.sin(th + 0.7));
    if (ty === 'mandolina') return Math.min(1.1 / Math.abs(Math.cos(th)), .75 / Math.abs(Math.sin(th))) * (Math.cos(th) < -.5 ? .75 : 1);
    if (ty === 'fisarmonica') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.92 + .08 * Math.sign(Math.sin(10 * th)));
    if (ty === 'tamburello') return .92 + .08 * Math.pow(Math.abs(Math.cos(6 * th)), 10);
    if (ty === 'zampogna') return .55 + .4 * Math.max(0, Math.cos(th)) + .15 * Math.abs(Math.sin(3 * th));
    if (ty === 'taiko') return .95 - .1 * Math.pow(Math.abs(Math.sin(th)), 8);
    if (ty === 'shakuhachi') return Math.min(1.3 / Math.abs(Math.sin(th)), .25 / Math.abs(Math.cos(th)));
    if (ty === 'cuica') return .6 + .35 * Math.pow(Math.max(0, -Math.sin(th)), .7);
    if (ty === 'ktechno') return .96 - .14 * Math.pow(Math.abs(Math.sin(2 * th)), 8);
    if (ty === 'krumble') return .9 + .06 * Math.sin(10 * th);
    if (ty === 'khouse') return 1;
    if (ty === 'kminimal') return .8 + .06 * Math.cos(4 * th);
    if (ty === 'kclasico') return .93 - .12 * Math.pow(Math.max(0, Math.sin(th)), 6);
    if (ty === 'kduro') return .78 + .2 * Math.pow(Math.abs(Math.cos(3 * th)), 6);
    if (ty === 'gramofono') return .55 + .4 * Math.pow(Math.max(0, -Math.cos(th)), 1.5) + .1 * (Math.cos(th) > .95 ? 1 : 0);
    if (ty === 'cajamusica') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (Math.sin(th) < -.85 ? .7 : 1) * .85;
    if (ty === 'radio40') return Math.min(1.25 / Math.abs(Math.cos(th)), .75 / Math.abs(Math.sin(th))) * (Math.abs(Math.cos(th)) > .9 ? .9 : 1);
    if (ty === 'cinta60') return .7 + .25 * Math.abs(Math.sin(2 * th)) * (Math.cos(th) > 0 ? 1 : .4);
    if (ty === 'disco70') return .72 + .22 * Math.pow(Math.abs(Math.cos(4 * th)), 8);
    if (ty === 'gated80') return .95 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (Math.abs(Math.sin(th)) > .7 ? .7 : 1) * .8;
    if (ty === 'modem90') return .6 + .3 * Math.sign(Math.sin(8 * th)) * .5 + .1 * Math.cos(th);
    if (ty === 'campanagigante') return .45 + .6 * Math.pow(Math.max(0, Math.sin(th)), .8) * (Math.abs(Math.cos(th)) < .7 ? 1 : .7);
    if (ty === 'coro') return .62 + .2 * Math.cos(5 * th) * Math.max(0, Math.sin(th));
    if (ty === 'cuerdainf') return .55 + .35 * Math.abs(Math.cos(th)) * Math.abs(Math.sin(th)) * 2;
    if (ty === 'alreves') return .4 + .55 * (((-th / (2 * Math.PI)) % 1) + 1) % 1;
    if (ty === 'tamborgigante') return 1;
    if (ty === 'metro') return Math.min(1.35 / Math.abs(Math.cos(th)), .42 / Math.abs(Math.sin(th))) * (Math.abs(Math.cos(th)) > .6 && Math.abs(Math.cos(th)) < .65 ? .5 : 1);
    if (ty === 'semaforo') return .95 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (Math.abs(Math.sin(th)) > .9 ? .85 : 1) * .75;
    if (ty === 'alarma') return .5 + .5 * Math.abs(Math.sin(th)) * (Math.cos(th) > 0 ? 1 : .55);
    if (ty === 'ascensor') return Math.min(.8 / Math.abs(Math.cos(th)), 1.25 / Math.abs(Math.sin(th))) * (Math.sin(th) > .95 || Math.sin(th) < -.95 ? .9 : 1);
    if (ty === 'lavadora') return (.9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th)))) * (1 - .45 * Math.max(0, 1 - Math.abs(Math.sin(th + .3)) * 3) * 0) * .85;
    if (ty === 'teclado') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.92 + .08 * Math.sign(Math.sin(8 * th)));
    if (ty === 'reloj') return .85 + .1 * Math.pow(Math.abs(Math.cos(6 * th)), 20);
    if (ty === 'braam') return .55 + .55 * Math.pow(Math.max(0, -Math.sin(th)), .8) * (1 - .25 * Math.abs(Math.cos(3 * th)));
    if (ty === 'theremin') return .4 + .45 * Math.abs(Math.sin(th + .6 * Math.sin(3 * th)));
    if (ty === 'timbal') return .9 - .35 * Math.max(0, -Math.sin(th)) * Math.abs(Math.cos(th));
    if (ty === 'latido') { const x = Math.cos(th), y = Math.sin(th); return .62 + .32 * Math.abs(x) * (y > 0 ? 1 : 1.2) - (y < -.9 ? .1 : 0); }
    if (ty === 'respiracion') return .65 + .3 * Math.sin(th) * Math.sin(th);
    if (ty === 'pisada') return Math.min(1.25 / Math.abs(Math.sin(th)), .55 / Math.abs(Math.cos(th))) * (Math.sin(th) < 0 ? .8 : 1);
    if (ty === 'silbido') return .45 + .5 * Math.pow(Math.max(0, Math.cos(th - .5)), 3) + .15;
    if (ty === 'beatbox') return .55 + .45 * Math.abs(Math.sin(2.5 * th));
    if (ty === 'aplauso') return .5 + .45 * Math.abs(Math.cos(th)) * (Math.sin(th) > 0 ? 1 : .6);
    if (ty === 'grillo') return Math.min(1.3 / Math.abs(Math.cos(th)), .38 / Math.abs(Math.sin(th))) * (.85 + .15 * Math.cos(12 * th));
    if (ty === 'rana') return .55 + .3 * Math.abs(Math.cos(th)) + .2 * Math.max(0, -Math.sin(th));
    if (ty === 'ballena') return Math.min(1.25 / Math.abs(Math.cos(th)), .5 / Math.abs(Math.sin(th))) * (Math.cos(th) < -.9 ? 1.1 : 1);
    if (ty === 'pajaro') return .5 + .5 * Math.pow(Math.max(0, Math.cos(th)), 2) + .1 * Math.max(0, -Math.cos(2 * th));
    if (ty === 'abeja') return .55 + .4 * Math.abs(Math.cos(th)) * (Math.abs(Math.sin(th)) < .3 ? 1.1 : 1) + .05 * Math.sin(30 * th);
    if (ty === 'pulsar') return .4 + .7 * Math.pow(Math.abs(Math.cos(th)), 14) + .15;
    if (ty === 'sputnik') return th % (2 * Math.PI) < .35 || Math.abs(th % (2 * Math.PI) - 1.3) < .08 || Math.abs(th % (2 * Math.PI) - 2.6) < .08 || Math.abs(th % (2 * Math.PI) - 4.2) < .08 ? 1.25 : .55;
    if (ty === 'gravitacional') { const u = (((th / (2 * Math.PI)) % 1) + 1) % 1; return .3 + .65 * u * (.85 + .15 * Math.sin(40 * u * u)); }
    if (ty === 'jupiter') return .85 + .06 * Math.sin(6 * th) + .04 * Math.sin(17 * th) - (Math.cos(th - .8) > .93 ? .15 : 0);
    if (ty === 'geiger') return .6 + .35 * (Math.sin(3 * th) > .6 ? 1 : 0) + .05 * Math.cos(15 * th);
    if (ty === 'sonar') return .4 + .5 * Math.pow(Math.max(0, Math.cos(th)), .5) * (Math.abs(Math.sin(th)) < .5 ? 1 : .4);
    if (ty === 'morse') { const u = Math.floor((((th / (2 * Math.PI)) % 1) + 1) % 1 * 12); return [1, .4, 1, 1, 1, .4, 1, .4, .4, 1, 1, .4][u] * .5 + .45; }
    if (ty === 'vidrio') return Math.min(1.25 / Math.abs(Math.sin(th)), .5 / Math.abs(Math.cos(th))) * (Math.sin(th) < 0 ? .7 : 1);
    if (ty === 'madera') return .92 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.95 + .05 * Math.sin(20 * th));
    if (ty === 'metal') return Math.min(1.3 / Math.abs(Math.cos(th)), .3 / Math.abs(Math.sin(th))) * (Math.abs(Math.cos(th)) > .97 ? 1.05 : 1);
    if (ty === 'goma') return .7 + .25 * Math.sin(3 * th + .4 * Math.sin(5 * th));
    if (ty === 'piedra') return .78 + .12 * Math.sin(2 * th + 1) + .08 * Math.sin(5 * th) + .05 * Math.sin(9 * th + 2);
    if (ty === 'agua') return .5 + .12 * Math.cos(6 * th) + .35 * Math.max(0, Math.sin(th));
    if (ty === 'papel') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (.85 + .15 * Math.abs(Math.sin(13 * th)));
    if (ty === 'bambu') return Math.min(1.25 / Math.abs(Math.sin(th)), .42 / Math.abs(Math.cos(th))) * (Math.abs(Math.sin(th)) > .2 && Math.abs(Math.sin(th)) < .28 ? .6 : 1);
    if (ty === 'gota') return .45 + .6 * Math.pow((1 - Math.sin(th)) / 2, 1.2);
    if (ty === 'lluvia') return .75 + .2 * Math.abs(Math.sin(8 * th)) * (Math.sin(th) > 0 ? 1 : 0);
    if (ty === 'viento') return .6 + .35 * Math.sin(2 * th + 1.5 * Math.sin(th));
    if (ty === 'trueno') return .4 + .7 * (Math.abs(Math.sin(4 * th)) > .8 ? 1 : .5) * Math.abs(Math.cos(th));
    if (ty === 'fuego') return .45 + .6 * Math.pow(Math.max(0, -Math.sin(th)), .7) * (.8 + .2 * Math.sin(7 * th));
    if (ty === 'hielo') return .45 + .6 * Math.pow(Math.abs(Math.cos(3 * th)), 8);
    if (ty === 'ola') return .55 + .3 * Math.sin(th + .9 * Math.sin(th)) ;
    if (ty === 'riser') return .3 + .8 * Math.max(0, -Math.sin(th)) * (Math.abs(Math.cos(th)) < .45 ? 1 : .5);
    if (ty === 'bajada') return .3 + .8 * Math.max(0, Math.sin(th)) * (Math.abs(Math.cos(th)) < .45 ? 1 : .5);
    if (ty === 'impacto') return .55 + .5 * Math.pow(Math.abs(Math.cos(4 * th)), 6);
    if (ty === 'tapestop') return .85 - .3 * Math.max(0, Math.cos(th - .6)) * (Math.sin(th) > 0 ? 1 : 0);
    if (ty === 'rewind') return .5 + .45 * ((((-th / (2 * Math.PI)) * 2) % 1 + 1) % 1);
    if (ty === 'laser') return Math.min(1.3 / Math.abs(Math.cos(th)), .18 / Math.abs(Math.sin(th)));
    if (ty === 'sub') return .97;
    if (ty === 'scratch') return .55 + .4 * Math.abs(Math.sin(2 * th)) * (Math.cos(th) > 0 ? 1 : .5);
    if (ty === 'airhorn') return .4 + .65 * Math.max(0, Math.cos(th)) * (1 - .3 * Math.abs(Math.sin(th)));
    if (ty === 'grito') return .5 + .5 * Math.pow(Math.abs(Math.sin(1.5 * th)), .5);
    if (ty === 'ecomc') return .3 + .6 * Math.abs(Math.cos(th)) * ((Math.floor(th / .6) % 2) ? 1 : .55);
    if (ty === 'shepard') return .5 + .5 * (((th / (2 * Math.PI)) % 1 + 1) % 1);
    if (ty === 'risset') return .55 + .45 * Math.pow((((th / (2 * Math.PI)) * 3) % 1 + 1) % 1, 2);
    if (ty === 'fibonacci') { const ph = 1.618034, u = Math.log(1 + ((th + 20 * Math.PI) % (2 * Math.PI))) ; return .45 + .5 * ((u * ph) % 1); }
    if (ty === 'primos') return .6 + .4 * ([2, 3, 5, 7, 11].some((q) => Math.abs(Math.sin(q * th)) > .985) ? 1 : 0);
    if (ty === 'pi') return Math.min(1.1 / Math.abs(Math.cos(th)), .9 / Math.abs(Math.sin(th))) * (Math.sin(th) > .5 && Math.abs(Math.cos(th)) < .55 ? 1 : Math.sin(th) > 0 ? .25 : 1) * .9;
    if (ty === 'fractal') return .7 + .14 * Math.cos(3 * th) + .07 * Math.cos(9 * th) + .035 * Math.cos(27 * th);
    if (ty === 'marimba') return Math.min(1.15 / Math.abs(Math.cos(th)), .4 / Math.abs(Math.sin(th)));
    if (ty === 'kalimba') return .45 + .6 * ((((th / (2 * Math.PI)) * 5) % 1 + 1) % 1 < .5 ? 1 : .55) * Math.abs(Math.cos(th / 2));
    if (ty === 'handpan') return .9 + .1 * Math.cos(9 * th) - .25 * Math.max(0, Math.cos(th) - .8) * 5;
    if (ty === 'steel') return .95 - .15 * Math.pow(Math.abs(Math.sin(th)), 6);
    if (ty === 'tabla') return .55 + .4 * Math.pow(Math.abs(Math.cos(th)), .5);
    if (ty === 'gong') return .9 + .1 * Math.cos(3 * th) + (Math.sin(th) > .95 ? -.2 : 0);
    if (ty === 'campanas') return Math.min(1.3 / Math.abs(Math.sin(th)), .3 / Math.abs(Math.cos(th)));
    if (ty === 'maracas') return .55 + .45 * Math.pow(Math.max(0, Math.cos(th)), 1.5) + .12 * Math.cos(10 * th);
    if (ty === 'cajon') return .9 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (Math.sin(th) < -.6 ? .8 : 1);
    if (ty === 'djembe') return .5 + .55 * Math.pow((1 - Math.sin(th)) / 2, .8);
    if (ty === 'charango') return .55 + .45 * Math.abs(Math.cos(5 * th));
    if (ty === 'zampona') { const k = Math.floor(((th / (2 * Math.PI)) % 1 + 1) % 1 * 5); return .45 + .12 * k; }
    if (ty === 'gaita') return Math.min(1.3 / Math.abs(Math.cos(th)), .22 / Math.abs(Math.sin(th))) * (1 + .3 * Math.max(0, Math.cos(th)));
    if (ty === 'sitar') return .5 + .5 * Math.exp(-Math.pow((Math.atan2(Math.sin(th), Math.cos(th)) - Math.PI / 2) / .7, 2)) + .3 * Math.exp(-Math.pow((Math.atan2(Math.sin(th), Math.cos(th)) + Math.PI / 2) / .9, 2));
    if (ty === 'koto') return Math.min(1.2 / Math.abs(Math.cos(th)), .5 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(13 * th));
    if (ty === 'berimbau') return .5 + .45 * Math.abs(Math.sin(th)) * (Math.sin(th) < 0 ? 1.4 : .6);
    if (ty === 'rondador') { const k = Math.floor(((th / (2 * Math.PI)) % 1 + 1) % 1 * 7); return .5 + .07 * k; }
    if (ty === 'quena') return Math.min(1.25 / Math.abs(Math.cos(th)), .28 / Math.abs(Math.sin(th))) * (Math.cos(th) > .9 ? .8 : 1);
    if (ty === 'bombo') return .92 + .08 * Math.cos(16 * th);
    if (ty === 'marimbae') return Math.min(1.1 / Math.abs(Math.cos(th)), .45 / Math.abs(Math.sin(th))) * (1 - .25 * Math.max(0, Math.sin(3 * th)));
    if (ty === 'cununo') return .65 + .3 * (1 - Math.abs(Math.sin(th))) + .1 * Math.cos(th);
    if (ty === 'guasa') return Math.min(1.3 / Math.abs(Math.cos(th)), .3 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(14 * th));
    if (ty === 'bocina') return .4 + .7 * Math.pow(Math.max(0, Math.cos(th)), 2) + .1 * Math.abs(Math.sin(th));
    if (ty === 'sanjuanito') return .6 + .4 * Math.abs(Math.cos(3 * th)) * (Math.sin(th) > 0 ? 1 : .7);
    if (ty === 'bomba') return .8 + .2 * Math.sign(Math.cos(2 * th)) * .5;
    if (ty === 'logdrum') return .78 + .22 * Math.cos(2 * th) - .1 * Math.abs(Math.sin(th));
    if (ty === 'guira') return .6 + .12 * Math.cos(20 * th);
    if (ty === 'dembow') return .55 + .5 * Math.pow(Math.abs(Math.cos(1.5 * th)), 3);
    if (ty === 'guaracha') { const u = ((th % (2 * Math.PI / 3)) + 2 * Math.PI) % (2 * Math.PI / 3); return .55 + .55 * u / (2 * Math.PI / 3); }
    if (ty === 'cuerdas') return .85 + .15 * Math.sin(7 * th);
    if (ty === 'rave') return .5 + .55 * Math.pow(Math.abs(Math.cos(2.5 * th)), .6);
    if (ty === 'garage') return Math.min(1.2 / Math.abs(Math.cos(th)), .6 / Math.abs(Math.sin(th)));
    if (ty === 'psy') return .7 + .3 * Math.sign(Math.sin(6 * th)) * .5;
    if (ty === 'synthwave') return th % (2 * Math.PI) < Math.PI ? .95 : .45 + .5 * Math.abs(Math.cos(th));
    if (ty === 'flauta') return Math.min(1.3 / Math.abs(Math.cos(th)), .32 / Math.abs(Math.sin(th)));
    if (ty === 'footwork') return .6 + .4 * Math.abs(Math.sin(1.5 * th)) * (Math.cos(th) > 0 ? 1 : .6);
    if (ty === 'jungle') return .65 + .35 * ((Math.floor(th / (Math.PI / 4)) % 2) ? 1 : .4);
    if (ty === 'baile') return .45 + .6 * Math.pow(Math.abs(Math.sin(2 * th)), 2);
    if (ty === 'hardstyle') return .5 + .6 * Math.pow(Math.max(0, Math.cos(th)), 4) + .2 * Math.abs(Math.sin(3 * th));
    if (ty === 'campana') return (.75 + .2 * Math.cos(th)) * (Math.sin(th) < -.85 ? .7 : 1);
    if (ty === 'tr909') return .62 + .5 * Math.pow(Math.abs(Math.sin(4.5 * th)), 8);
    if (ty === 'dx7') { const Q = Math.PI / 4, u = ((th % Q) + Q) % Q; return .9 * Math.cos(Math.PI / 8) / Math.cos(u - Math.PI / 8); }
    if (ty === 'moog') return .82 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * (1 - .18 * Math.max(0, Math.sin(th)));
    if (ty === 'sh101') return .55 + .55 * Math.abs(Math.sin(1.5 * th));
    if (ty === 'prophet') return Math.min(1.15 / Math.abs(Math.cos(th)), .78 / Math.abs(Math.sin(th))) * (.9 + .1 * Math.cos(8 * th));
    if (ty === 'hammond') return .95 + .1 * Math.pow(Math.abs(Math.sin(5 * th)), .3) - .12;
    if (ty === 'clavinet') return .5 + .5 * Math.pow(Math.abs(Math.cos(th)), .4) * (.8 + .2 * Math.cos(6 * th));
    if (ty === 'vocoder') return .8 + .25 * Math.sin(2 * th) * Math.sin(3 * th);
    if (ty === 'speak') return 1 / Math.sqrt(Math.pow(Math.cos(th) / 1.1, 2) + Math.pow(Math.sin(th) / .62, 2)) * (Math.sin(th) > .7 ? .85 : 1);
    if (ty === 'arpegiador') return .6 + .45 * ((th / (2 * Math.PI) * 4) % 1);
    if (ty === 'tr808') return .45 + .55 * Math.abs(Math.cos(th));
    if (ty === 'sirena') { const u = ((th % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); return .6 + .5 * Math.pow(Math.abs(Math.sin(2 * u)), .5); }
    if (ty === 'hoover') return .55 + .55 * Math.pow(Math.abs(Math.sin(th / 2 + .8)), 2);
    if (ty === 'wobble') return .82 + .26 * Math.sin(3 * th + .6);
    if (ty === 'super') { const u = th * 8 / (2 * Math.PI); return .72 + .4 * (u - Math.floor(u)); }
    if (ty === 'voz') { let d = th - Math.PI * .1; d = Math.atan2(Math.sin(d), Math.cos(d)); return 1.05 - .8 * Math.exp(-(d * d) / .5); } // media luna
    if (ty === 'zap') return .4 + .85 * Math.pow(Math.abs(Math.cos(1.5 * th + .4)), 7); // tres puntas
    if (ty === 'ruido') return 1 + .26 * Math.sin(3 * th + 1) + .16 * Math.sin(5 * th + 2.3) + .1 * Math.sin(7 * th);
    return ty === 'acorde' ? 1.05 : 1;
  }
  function shape(f, x, y, r) {
    const a = playing && f.au ? f.au.an : null, k = KW[f.ty], gain = 1.3 / MIX[f.ty], off = rot(f) / len(f) * 2 * Math.PI; // la figura gira junto con su patrón
    if (a) a.getFloatTimeDomainData(wbuf);
    g2.beginPath();
    for (let i = 0; i < NP; i++) {
      const j = i <= NP / 2 ? i : NP - i, w = a ? Math.max(-1, Math.min(1, wbuf[j * k] * gain)) : 0, th = i / NP * 2 * Math.PI - Math.PI / 2, rr = r * Math.max(.15, base(f.ty, th) + w * .55);
      const X = x + Math.cos(th + off) * rr, Y = y + Math.sin(th + off) * rr; if (i) g2.lineTo(X, Y); else g2.moveTo(X, Y);
    }
    g2.closePath(); g2.fill();
    if (f.ty === 'acorde') { g2.fillStyle = BG; g2.beginPath(); g2.arc(x, y, r * .42, 0, 2 * Math.PI); g2.fill(); }
    if (f.ty === 'stab') { const q = r * .62; g2.fillStyle = BG; g2.beginPath(); for (let i = 0; i < 4; i++) { const an = off + i * Math.PI / 2 - Math.PI / 2, X = x + Math.cos(an) * q, Y = y + Math.sin(an) * q; if (i) g2.lineTo(X, Y); else g2.moveTo(X, Y); } g2.closePath(); g2.fill(); }
    if (f.ty === 'bleep') { g2.lineWidth = 1.2; g2.beginPath(); g2.arc(x, y, r * 1.05, off, off + Math.PI * 1.7); g2.stroke(); }
  }
  /* ---------- fondo del suelo, compás y duendes ---------- */
  const INKRGB = [236, 236, 229], tinte = (rgb, w) => 'rgb(' + INKRGB.map((c, i) => Math.round(c + (rgb[i] - c) * w)).join(',') + ')';
  let lastT = 0, barNow = null;
  function fondo(now) {
    const s = BR.su, t = performance.now() / 1000, bp = playing ? (((now - start) / (STEP * 4)) % 1 + 1) % 1 : 1, pu = 1 - bp;
    g2.save(); g2.beginPath(); g2.rect(A.x, A.y, A.w, A.h); g2.clip(); g2.strokeStyle = LINE; g2.fillStyle = LINE; g2.lineWidth = 1;
    if (s === 'minimal' || s === 'groove') { g2.globalAlpha = .55 * .6 + .4 * pu; for (let y = A.y + 24; y < A.y + A.h; y += 48) for (let x = A.x + 24; x < A.x + A.w; x += 48) g2.fillRect(x - 1, y - 1, 2, 2); }
    else if (s === 'tech') { g2.globalAlpha = .55 * .6 + .4 * pu; let r = 0; g2.beginPath(); for (let y = A.y + 18; y < A.y + A.h; y += 36, r++) for (let x = A.x + 10 + (r % 2 ? 22 : 0); x < A.x + A.w; x += 36) { g2.moveTo(x, y + 4); g2.lineTo(x + 8, y - 4); } g2.stroke(); }
    else if (s === 'melodico') { g2.globalAlpha = .55 * .9; for (let k = 0; k < 6; k++) { const y0 = A.y + A.h * (k + .5) / 6; g2.beginPath(); for (let x = A.x; x <= A.x + A.w; x += 8) { const y = y0 + 11 * Math.sin(x / 70 + t * .5 + k * 1.3); if (x === A.x) g2.moveTo(x, y); else g2.lineTo(x, y); } g2.stroke(); } }
    else { g2.globalAlpha = .55 * .5 + .4 * pu; g2.beginPath(); for (let x = A.x + 16; x < A.x + A.w; x += 32) { g2.moveTo(x, A.y); g2.lineTo(x, A.y + A.h); } for (let y = A.y + 16; y < A.y + A.h; y += 32) { g2.moveTo(A.x, y); g2.lineTo(A.x + A.w, y); } g2.stroke(); }
    g2.restore(); g2.globalAlpha = 1;
  }
  function compas(now) {
    if (playing) { for (const q of barQ) if (q[0] <= now) barNow = q; } else barNow = null;
    const b = barNow ? barNow[1] % 8 : -1, x0 = A.x + A.w - 8 * 9 + 3, y = A.y - 16;
    for (let i = 0; i < 8; i++) { g2.fillStyle = i === b ? INK : LINE; g2.fillRect(x0 + i * 9, y, 6, 6); }
    if (barNow) { g2.fillStyle = MUTE; g2.fillRect(x0, y + 9, 69 * barNow[3], 1); }
    const tx = barNow ? notaDe(barNow[2]) + (innerWidth < 430 ? '' : ' · ' + (b + 1) + '/8') : '';
    if (tx !== compas.tx) { compas.tx = tx; $('estado').textContent = tx; }
  }
  /* ---------- leyes: órbitas. La física solo mueve las figuras; el sonido responde como siempre ---------- */
  const MASA = { ktechno: 2, krumble: 2, khouse: 2, kminimal: 1.8, kclasico: 2, kduro: 2, disco70: 1.4, tamborgigante: 1.7, campanagigante: 1.5, braam: 1.6, timbal: 1.4, latido: 1.5, ballena: 1.4, trueno: 1.4, sub: 1.7, impacto: 1.4, bombo: 1.5, bomba: 1.3, logdrum: 1.6, guaracha: 1.4, psy: 1.4, footwork: 1.6, moog: 1.5, sh101: 1.3, kick: 2, bajo: 1.5, reese: 1.5, wobble: 1.5, tr808: 1.6, drone: 1.4, acorde: 1.2, organo: 1.2, stab: 1.1 }, masa = (f) => (MASA[f.ty] || 1) * f.vol, ORBT = [0, 120, 60, 30], ORBL = ['ÓRBITAS', 'ÓRB ·', 'ÓRB ··', 'ÓRB ···'];
  const TOC = new Set(); let bangs = [];
  let orbN = 0, orbAcc = 0, orbSave = 0; orbN = 0; // órbitas quedó fuera: los motores hacen ese papel
  function sunOf(f) {
    let best = null, bs = 0, cur = 0; const [x, y] = px(f), m = masa(f);
    for (const o of F) { if (o === f || o.in || o.mu) continue; const mo = masa(o); if (mo < m * 1.15) continue; const [ox, oy] = px(o), sc = mo / (30 + Math.hypot(ox - x, oy - y)); if (f.ob && f.ob.s === o.id) cur = sc; if (sc > bs) { bs = sc; best = o; } }
    if (f.ob && cur > 0 && bs < cur * 1.5) return F.find((o) => o.id === f.ob.s) || best;
    return best;
  }
  function orbitas(dt) { if (MOT === 'bandeja') return;
    if (!orbN || !playing) return;
    const held = new Set(); for (const d of drags.values()) { if (d.fs) for (const q of d.fs) held.add(q.f); if (d.h) held.add(d.h); }
    const order = F.filter((f) => !f.in && !f.mu).sort((a, b) => masa(b) - masa(a)); let moved = false;
    for (const f of order) {
      if (held.has(f)) { f.ob = null; continue; }
      const sun = sunOf(f); if (!sun) { f.ob = null; continue; }
      const [sx, sy] = px(sun), [x, y] = px(f);
      if (!f.ob || f.ob.s !== sun.id) { const th = Math.atan2(y - sy, x - sx); f.ob = { s: sun.id, r: Math.max(24, Math.hypot(x - sx, y - sy)), th, t0: th, dir: f.ob && f.ob.dir ? f.ob.dir : 1 }; }
      const o = f.ob, T = ORBT[orbN] * Math.pow(o.r / 100, 1.5) / Math.sqrt(masa(sun) / 2); o.th += o.dir * 2 * Math.PI / T * dt;
      const c = Math.cos(o.th), s = Math.sin(o.th), x0 = A.x + .12 * A.w, x1 = A.x + .88 * A.w, y0 = A.y + .12 * A.h, y1 = A.y + .88 * A.h;
      let lim = 1e9; if (c > 1e-6) lim = Math.min(lim, (x1 - sx) / c); else if (c < -1e-6) lim = Math.min(lim, (x0 - sx) / c); if (s > 1e-6) lim = Math.min(lim, (y1 - sy) / s); else if (s < -1e-6) lim = Math.min(lim, (y0 - sy) / s);
      const r = Math.max(20, Math.min(o.r * (1 + .3 * Math.sin(o.th - o.t0)), lim));
      f.x = c01((sx + c * r - A.x) / A.w); f.y = c01((sy + s * r - A.y) / A.h); moved = true;
    }
    for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
      const a = order[i], b = order[j], key = a.id + '|' + b.id; if (!a.ob && !b.ob) continue; if ((a.ob && a.ob.s === b.id) || (b.ob && b.ob.s === a.id)) continue;
      const [ax, ay] = px(a), [bx, by] = px(b), d = Math.hypot(ax - bx, ay - by), lim = rad(a) + rad(b) + 6;
      if (d > lim + 10) { TOC.delete(key); continue; } if (d > lim || TOC.has(key) || held.has(a) || held.has(b)) continue;
      TOC.add(key); if (a.ob) a.ob.dir *= -1; if (b.ob) b.ob.dir *= -1;
      bangs.push([(ax + bx) / 2, (ay + by) / 2, performance.now()]); if (bangs.length > 12) bangs.shift(); window.__choques = (window.__choques || 0) + 1;
      computeK(); const p = PR[key] || PR[b.id + '|' + a.id];
      if (p && a.au && b.au) { try { const n = ctx.createBufferSource(), gn = ctx.createGain(); n.buffer = pluckBuf(strInfo(p).idx, 0, p.a, p.b); gn.gain.value = .8; n.connect(gn); gn.connect(strG); n.start(Math.max(ctx.currentTime, nTime)); n.onended = () => { try { gn.disconnect(); } catch (e) {} }; strQ.push([nTime, p.key]); } catch (e) {} }
    }
    orbAcc += dt; orbSave += dt;
    if (moved && orbAcc > .1) { orbAcc = 0; computeK(); liveParams(); }
    if (moved && orbSave > 8) { orbSave = 0; save(); }
  }
  function setOrb() { orbN = (orbN + 1) % 4; if (!orbN) for (const f of F) f.ob = null; try { localStorage.setItem('lienzo-orbitas', String(orbN)); } catch (e) {} paintOrb(); }
  function paintOrb() { const b = $('orb'); if (!b) return; b.textContent = ORBL[orbN]; b.setAttribute('aria-pressed', orbN > 0); }
  function drawOrb() {
    if (!orbN) return; g2.strokeStyle = MUTE; g2.lineWidth = 1; g2.setLineDash([1, 5]);
    for (const f of F) { if (!f.ob || f.in) continue; const s = F.find((o) => o.id === f.ob.s); if (!s) continue; const [sx, sy] = px(s); g2.globalAlpha = .45; g2.beginPath(); g2.arc(sx, sy, f.ob.r, 0, 2 * Math.PI); g2.stroke(); }
    g2.setLineDash([]); g2.strokeStyle = INK; const tn = performance.now();
    for (const q of bangs) { const a = (tn - q[2]) / 450; if (a < 0 || a > 1) continue; g2.globalAlpha = .8 * (1 - a); g2.beginPath(); g2.arc(q[0], q[1], 4 + 26 * a, 0, 2 * Math.PI); g2.stroke(); }
    g2.globalAlpha = 1;
  }

  function duendes(now) {
    const t = performance.now() / 1000, dt = Math.min(.1, lastT ? t - lastT : 0); lastT = t; duMove(dt); orbitas(dt); fisica(dt); drawOrb();
    const bp = playing ? (((now - start) / (STEP * 4)) % 1 + 1) % 1 : 0;
    for (const q of meetQ) { const a = (now - q[0]) / (STEP * 16); if (a < 0 || a > 1) continue; const da = DU.find((d) => d.id === q[1]), db = DU.find((d) => d.id === q[2]); if (!da || !db) continue; const [x1, y1] = duPx(da), [x2, y2] = duPx(db); g2.strokeStyle = INK; g2.lineWidth = 1; g2.globalAlpha = .5 * (1 - a); if (!q[3]) g2.setLineDash([2, 5]); g2.beginPath(); g2.moveTo(x1, y1); g2.lineTo(x2, y2); g2.stroke(); g2.setLineDash([]); }
    for (const d of DU) {
      const c = DCH[d.ch], [x0, y0] = duPx(d), rd = RDU(d); let x = x0, y = y0;
      if (d.ch === 'alegre') y = y0 - Math.abs(Math.sin(bp * Math.PI)) * 6; else if (d.ch === 'nervio') { x += (Math.random() - .5) * 3; y += (Math.random() - .5) * 3; } else if (d.ch === 'sonador') y = y0 + Math.sin(t * .8) * 4;
      g2.strokeStyle = c.col; g2.fillStyle = c.col; g2.lineWidth = 1; g2.setLineDash([]);
      g2.globalAlpha = .1; g2.beginPath(); g2.arc(x0, y0, rd, 0, 2 * Math.PI); g2.fill(); g2.globalAlpha = .7; g2.stroke();
      for (const f of F) { if (!f.dz || f.in || f.ty === 'kick' || !f.dz.act.some((p) => p.id === d.id)) continue; const [fx, fy] = px(f); g2.globalAlpha = .9; g2.lineWidth = 1.5; g2.beginPath(); g2.arc(fx, fy, rad(f) + 16, 0, 2 * Math.PI); g2.stroke(); g2.lineWidth = 1; }
      d.tr.forEach((p, i) => { g2.globalAlpha = (d.ch === 'melanc' ? .7 : .45) * i / d.tr.length; g2.beginPath(); g2.arc(A.x + p[0] * A.w, A.y + p[1] * A.h + (d.ch === 'melanc' ? (d.tr.length - i) * .25 : 0), d.ch === 'melanc' ? 1.5 : 1.1, 0, 2 * Math.PI); g2.fill(); });
      for (const f of F) { if (!f.dz || f.in || f.ty === 'kick') continue; const p = f.dz.parts.find((q) => q.id === d.id); if (!p) continue; const on = f.dz.act.includes(p), [fx, fy] = px(f); g2.globalAlpha = on ? .5 : .15; if (!on) g2.setLineDash([2, 5]); g2.beginPath(); g2.moveTo(x, y); g2.lineTo(fx, fy); g2.stroke(); g2.setLineDash([]); }
      for (const q of duQ) { if (q[1] !== d.id) continue; const a = (now - q[0]) / .32; if (a < 0 || a > 1) continue; const f = F.find((o) => o.id === q[2]); if (!f) continue; const [fx, fy] = px(f); g2.globalAlpha = 1 - a * .5; g2.beginPath(); g2.arc(x + (fx - x) * a, y + (fy - y) * a, 2.6, 0, 2 * Math.PI); g2.fill(); }
      g2.globalAlpha = 1; g2.shadowColor = c.col; g2.shadowBlur = 14;
      if (d.ch === 'alegre') { for (let i = 0; i < 12; i++) { const an = i / 12 * 2 * Math.PI + t * 1.3 * (i % 2 ? 1 : -1), rr = 5 + 2.5 * Math.sin(t * 2.1 + i * 1.7); g2.beginPath(); g2.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 1.4, 0, 2 * Math.PI); g2.fill(); } g2.beginPath(); g2.arc(x, y, 3, 0, 2 * Math.PI); g2.fill(); }
      else if (d.ch === 'melanc') { g2.beginPath(); g2.arc(x, y, 3.2, 0, 2 * Math.PI); g2.fill(); for (let i = 1; i <= 7; i++) { g2.globalAlpha = .9 - i * .1; g2.beginPath(); g2.arc(x + Math.sin(t * .9 + i * .6) * 1.5, y + i * 3.2, Math.max(.6, 2.4 - i * .25), 0, 2 * Math.PI); g2.fill(); } }
      else if (d.ch === 'nervio') { const a0 = Math.floor(t * 9) * 1.1; g2.lineWidth = 1.4; g2.beginPath(); for (let i = 0; i < 3; i++) { const an = a0 + i * 2 * Math.PI / 3, px2 = x + Math.cos(an) * 8, py2 = y + Math.sin(an) * 8; if (i) g2.lineTo(px2, py2); else g2.moveTo(px2, py2); } g2.closePath(); g2.stroke(); g2.fillRect(x - 1, y - 1, 2, 2); g2.lineWidth = 1; }
      else { for (let i = 0; i < 3; i++) { g2.globalAlpha = [.75, .4, .18][i]; g2.beginPath(); g2.arc(x, y, 3 + i * 4.5 + Math.sin(t * 1.1 + i) * 1.5, 0, 2 * Math.PI); if (i) g2.stroke(); else g2.fill(); } }
      g2.globalAlpha = 1;
      g2.shadowBlur = 0;
      if (d.id === dsel) { const [hx, hy] = duHandle(d); g2.strokeStyle = c.col; g2.globalAlpha = .5; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(hx, hy); g2.stroke(); g2.globalAlpha = 1; g2.fillStyle = BG; g2.fillRect(hx - 4, hy - 4, 8, 8); g2.strokeRect(hx - 4, hy - 4, 8, 8); g2.fillStyle = c.col; }
      g2.shadowBlur = 0; g2.globalAlpha = 1;
    }
  }
  /* ---------- visuales: cada familia se ve distinta cuando suena ---------- */
  const FXV = []; let lastV = 0;
  const BL = { b: [], d: null }, BLR = 6, BLMAX = 6;
  function blLanza(x, y, vx, vy) { const sp = Math.hypot(vx, vy) || 1, s = Math.max(160, Math.min(900, sp)) / sp, deg = Math.round((1 - c01((y - A.y) / A.h)) * 9) - 2; BL.b.push({ x, y, vx: vx * s, vy: vy * s, deg, tr: [] }); if (BL.b.length > BLMAX) BL.b.shift(); }
  function billar(dt) { // bolas de luz que rebotan; cada figura que tocan suena
    const x0 = A.x + BLR, x1 = A.x + A.w - BLR, y0 = A.y + BLR, y1 = A.y + A.h - BLR, vs = F.filter((f) => !f.in), t = performance.now() / 1000;
    for (const b of BL.b) { for (let sub = 0; sub < 3; sub++) { const h = dt / 3; b.x += b.vx * h; b.y += b.vy * h;
        if (b.x < x0) { b.x = x0; b.vx = Math.abs(b.vx); } else if (b.x > x1) { b.x = x1; b.vx = -Math.abs(b.vx); } if (b.y < y0) { b.y = y0; b.vy = Math.abs(b.vy); } else if (b.y > y1) { b.y = y1; b.vy = -Math.abs(b.vy); }
        for (const f of vs) { const [fx, fy] = px(f), dx = b.x - fx, dy = b.y - fy, d = Math.hypot(dx, dy) || .01, rr = rad(f) * 1.35 + BLR + 10; if (d >= rr) continue; const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; f.bq = Math.max(f.bq || 0, .85); f.bn = b.deg; } b.x = fx + nx * rr; b.y = fy + ny * rr; } }
      b.tr.push([b.x, b.y, t]); while (b.tr.length && t - b.tr[0][2] > .35) b.tr.shift(); }
  }
  function blVis() {
    g2.save(); for (const b of BL.b) { g2.strokeStyle = HOT; g2.lineWidth = 2; for (let i = 1; i < b.tr.length; i++) { g2.globalAlpha = .5 * i / b.tr.length; g2.beginPath(); g2.moveTo(b.tr[i - 1][0], b.tr[i - 1][1]); g2.lineTo(b.tr[i][0], b.tr[i][1]); g2.stroke(); } g2.globalAlpha = 1; g2.fillStyle = HOT; g2.beginPath(); g2.arc(b.x, b.y, BLR, 0, 6.283); g2.fill(); }
    if (BL.d) { const d = BL.d; g2.strokeStyle = HOT; g2.globalAlpha = .7; g2.lineWidth = 1; g2.setLineDash([3, 4]); g2.beginPath(); g2.moveTo(d.x0, d.y0); g2.lineTo(d.x, d.y); g2.stroke(); g2.setLineDash([]); g2.globalAlpha = .9; g2.fillStyle = HOT; g2.beginPath(); g2.arc(d.x0, d.y0, BLR, 0, 6.283); g2.fill(); }
    g2.restore();
  }
  /* VIDA: juego de la vida de 16 × 8. Columna = momento del compás, fila = nota. Cada compás nace una generación nueva */
  const VC = 16, VR = 8, VD = { g: new Uint8Array(VC * VR), hist: [], gen: 0, d: null, val: 1 };
  function vidaSiembra(p) { for (let i = 0; i < VD.g.length; i++) VD.g[i] = Math.random() < (p || .3) ? 1 : 0; VD.hist = []; }
  function vidaPaso() {
    const g = VD.g, n = new Uint8Array(g.length); let pop = 0;
    for (let r = 0; r < VR; r++) for (let c = 0; c < VC; c++) { let k = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) k += g[((r + dr + VR) % VR) * VC + (c + dc + VC) % VC]; const on = g[r * VC + c] ? k === 2 || k === 3 : k === 3; n[r * VC + c] = on ? 1 : 0; pop += on; }
    const h = n.join(''); if (pop < 4 || VD.hist.includes(h)) { vidaSiembra(.28); VD.gen++; return; } VD.hist.push(h); if (VD.hist.length > 4) VD.hist.shift(); VD.g = n; VD.gen++;
  }
  const vidaCelda = (x, y) => { const c = Math.floor((x - A.x) / A.w * VC), r = Math.floor((y - A.y) / A.h * VR); return c >= 0 && c < VC && r >= 0 && r < VR ? r * VC + c : -1; };
  function vidaVis(now) {
    const cw = A.w / VC, ch = A.h / VR, ps = playing ? Math.floor(((((now - start) / STEP) % 16) + 16) % 16) : -1;
    g2.save(); g2.strokeStyle = LINE; g2.lineWidth = 1; g2.globalAlpha = .35; g2.beginPath(); for (let c = 0; c <= VC; c++) { g2.moveTo(A.x + c * cw, A.y); g2.lineTo(A.x + c * cw, A.y + A.h); } for (let r = 0; r <= VR; r++) { g2.moveTo(A.x, A.y + r * ch); g2.lineTo(A.x + A.w, A.y + r * ch); } g2.stroke();
    for (let r = 0; r < VR; r++) for (let c = 0; c < VC; c++) { if (!VD.g[r * VC + c]) continue; const on = c === ps; g2.globalAlpha = on ? .85 : .22; g2.fillStyle = on ? HOT : INK; g2.fillRect(A.x + c * cw + 3, A.y + r * ch + 3, cw - 6, ch - 6); }
    if (ps >= 0) { g2.globalAlpha = .5; g2.strokeStyle = HOT; g2.strokeRect(A.x + ps * cw + .5, A.y + .5, cw - 1, A.h - 1); }
    g2.restore();
  }
  /* ESCRIBE: cada letra es un golpe o una nota. Vocales = melodía, b p m = kick, t d k c q g = percusión, s z x f j h = hat, el resto = bajo */
  const ESN = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-ZÑ ]/g, '').slice(0, 32);
  function escPat() { const w = ESN(PAL0) || 'JAY', L = w.length <= 16 ? 16 : 32, o = []; for (let i = 0; i < L; i++) o.push(w.length <= 16 ? w[i % w.length] : w[i] || ' '); return o; }
  const VOC = { A: 0, E: 2, I: 4, O: 5, U: 7 };
  function escribeFig(ch) { const vs = F.filter((f) => f.au && !f.in && !f.mu && f.ty !== 'acido' && f.ty !== 'drone' && samp(f)), pk = (fn) => vs.find(fn);
    if (ch in VOC) return [pk(radarAlto) || null, VOC[ch]];
    if ('BPM'.includes(ch)) return [pk((f) => KICKS.has(f.ty)) || null, 0];
    if ('TDKCQG'.includes(ch)) return [pk((f) => FPER.has(f.ty)) || null, 0];
    if ('SZXFJH'.includes(ch)) { const ps = vs.filter((f) => FPER.has(f.ty)); return [ps[1] || ps[0] || null, 0]; }
    if (ch === ' ') return [null, 0];
    const b = pk((f) => FBAJ.has(f.ty)) || pk(radarAlto); return [b || null, ('LRNÑVWY'.indexOf(ch) % 5) - 7]; }
  function escribeVis(now) {
    const pat = escPat(), w = ESN(PAL0) || 'JAY', L = pat.length, ps = playing ? Math.floor(((((now - start) / STEP) % L) + L) % L) : -1, n = Math.min(w.length, 16), sz = Math.min(64, A.w / (n + 1) * 1.25), y = A.y + A.h * .5;
    g2.save(); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '300 ' + Math.round(sz) + 'px ' + C('--mono');
    for (let i = 0; i < n; i++) { const x = A.x + A.w * (i + .5) / n, on = ps >= 0 && (L === 16 ? ps % w.length === i : ps === i); g2.globalAlpha = on ? 1 : .28; g2.fillStyle = on ? HOT : INK; g2.fillText(w[i], x, y); if (on) { g2.fillRect(x - sz * .3, y + sz * .62, sz * .6, 2); } }
    if (w.length > 16) { g2.font = '300 ' + Math.round(sz * .6) + 'px ' + C('--mono'); for (let i = 16; i < w.length; i++) { const x = A.x + A.w * (i - 16 + .5) / Math.min(16, w.length - 16), on = ps === i; g2.globalAlpha = on ? 1 : .22; g2.fillStyle = on ? HOT : INK; g2.fillText(w[i], x, y + sz * 1.3); } }
    g2.restore();
  }
  /* SOPLAR: el soplido abre la música; sin soplar se cierra */
  const SO = { a: 0, an: null, buf: null, pide: false, dedo: 0, mic: false };
  function soplarMic() { if (SO.pide) return; SO.pide = true; const md = navigator.mediaDevices; if (!md || !md.getUserMedia) { toast('SOPLAR', 'sin micrófono: mantén el dedo en el lienzo para soplar', 1); return; }
    md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }).then((st) => { const go = () => { const s = ctx.createMediaStreamSource(st), an = ctx.createAnalyser(); an.fftSize = 1024; s.connect(an); SO.an = an; SO.buf = new Float32Array(an.fftSize); SO.mic = true; }; if (ctx) go(); else initAudio().then(go); }).catch(() => toast('SOPLAR', 'el micrófono no se puede aquí: mantén el dedo en el lienzo para soplar', 1)); }
  function soplarPaso(dt) { let lv = 0; if (SO.an) { SO.an.getFloatTimeDomainData(SO.buf); let e = 0; for (const x of SO.buf) e += x * x; lv = Math.min(1, Math.sqrt(e / SO.buf.length) * 9); } if (SO.dedo) lv = Math.max(lv, Math.min(1, (performance.now() - SO.dedo) / 900)); const k = lv > SO.a ? 1 - Math.exp(-dt * 12) : 1 - Math.exp(-dt * 1.6); SO.a += (lv - SO.a) * k;
    const tf = MOT === 'soplar' ? Math.round(220 * Math.pow(90, SO.a)) : 20000; if (SLP && ctx && Math.abs(tf - (SO.tf || 0)) > 15) { SO.tf = tf; SLP.frequency.setTargetAtTime(tf, ctx.currentTime, .03); } }
  function soplarVis() { const t = performance.now() / 1000, a = SO.a, cx = A.x + A.w / 2, cy = A.y + A.h / 2; g2.save(); g2.strokeStyle = HOT; g2.lineWidth = 1;
    for (let k = 0; k < 18; k++) { const y = A.y + A.h * ((k * .618) % 1), off = ((t * (40 + 300 * a) + k * 97) % (A.w + 200)) - 100, len = 20 + 120 * a; g2.globalAlpha = .08 + .5 * a; g2.beginPath(); g2.moveTo(A.x + off, y); g2.lineTo(A.x + off + len, y); g2.stroke(); }
    g2.globalAlpha = .9; g2.beginPath(); g2.arc(cx, cy, 8 + 40 * a, 0, 6.283); g2.stroke(); g2.globalAlpha = .4; g2.beginPath(); g2.arc(cx, cy, 48, -Math.PI / 2, -Math.PI / 2 + a * 2 * Math.PI); g2.stroke(); g2.restore(); }
  const TZ = { d: null };
  function tzFin(ok) {
    const d = TZ.d; TZ.d = null; if (!d || !ok) return; const p0 = d.pts[0], lenPx = d.pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - d.pts[i - 1][0], p[1] - d.pts[i - 1][1]) : 0), 0);
    if (lenPx < 12) { // toque: borra el trazo que esté ahí
      for (const f of F) { if (!f.tz) continue; if (f.tz.pts.some((q) => Math.hypot(A.x + q[0] * A.w - p0[0], A.y + q[1] * A.h - p0[1]) < 14)) { f.tz = null; save(); toast('TRAZO', 'borrado · ' + LBL[f.ty] + ' vuelve a sonar normal', 1); return; } } return; }
    const one = F.filter((f) => sel.has(f.id) && !f.in); let o = one.length === 1 ? one[0] : null;
    if (!o) { const cand = F.filter((f) => !f.in && f.ty !== 'acido' && f.ty !== 'drone'), alto = cand.filter(radarAlto), pool = alto.length ? alto : cand; let bd = 1e9; for (const f of pool) { const [fx, fy] = px(f), dd = Math.hypot(fx - p0[0], fy - p0[1]); if (dd < bd) { bd = dd; o = f; } } }
    if (!o) return toast('TRAZO', 'agrega una figura primero', 1);
    const pts = d.pts.map((p) => [c01((p[0] - A.x) / A.w), c01((p[1] - A.y) / A.h)]); o.tz = { pts, n: tzNotes(pts) }; save(); toast('TRAZO', 'lo toca ' + LBL[o.ty] + ' · toca la línea para borrarla', 1);
  }
  function tzVis(now) { // trazos, de quién son, y la línea que recorre el compás
    const ps = playing ? ((((now - start) / STEP) % 16) + 16) % 16 : -1, xp = A.x + A.w * ps / 16;
    g2.save(); g2.lineCap = 'butt'; g2.lineJoin = 'miter';
        for (const f of F) { if (!f.tz || f.in) continue; const col = f.col && COLS[f.col.c] ? COLS[f.col.c] : INK, P = f.tz.pts.map((q) => [A.x + q[0] * A.w, A.y + q[1] * A.h]);
      g2.strokeStyle = col; g2.globalAlpha = .65; g2.lineWidth = 2; g2.beginPath(); P.forEach((q, i) => (i ? g2.lineTo(q[0], q[1]) : g2.moveTo(q[0], q[1]))); g2.stroke();
      const [fx, fy] = px(f); g2.globalAlpha = .25; g2.lineWidth = 1; g2.setLineDash([2, 5]); g2.beginPath(); g2.moveTo(fx, fy); g2.lineTo(P[0][0], P[0][1]); g2.stroke(); g2.setLineDash([]);
      g2.globalAlpha = .5; g2.fillStyle = col; for (const q of f.tz.n.pp || []) if (q) g2.fillRect(A.x + q[0] * A.w - 1.5, A.y + q[1] * A.h - 1.5, 3, 3); if (ps >= 0) { const q = f.tz.n.pp && f.tz.n.pp[Math.floor(ps)]; if (q) { g2.globalAlpha = .95; g2.fillStyle = HOT; g2.fillRect(A.x + q[0] * A.w - 4, A.y + q[1] * A.h - 4, 8, 8); } } }
    if (TZ.d) { g2.strokeStyle = HOT; g2.globalAlpha = .9; g2.lineWidth = 2; g2.beginPath(); TZ.d.pts.forEach((q, i) => (i ? g2.lineTo(q[0], q[1]) : g2.moveTo(q[0], q[1]))); g2.stroke(); }
    g2.restore();
  }
  function bjVis() { // nivel de burbuja en el centro: muestra hacia dónde cae todo
    const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R0 = 22, gl = Math.hypot(BJ.gx, BJ.gy), bx = cx - BJ.gx / 1100 * R0 * .8, by = cy - BJ.gy / 1100 * R0 * .8;
    g2.save(); g2.strokeStyle = LINE; g2.lineWidth = 1; g2.beginPath(); g2.arc(cx, cy, R0, 0, 6.283); g2.stroke(); g2.beginPath(); g2.moveTo(cx - 5, cy); g2.lineTo(cx + 5, cy); g2.moveTo(cx, cy - 5); g2.lineTo(cx, cy + 5); g2.stroke();
    g2.fillStyle = HOT; g2.globalAlpha = .9; g2.beginPath(); g2.arc(bx, by, 5, 0, 6.283); g2.fill();
    if (gl > 40) { g2.strokeStyle = HOT; g2.globalAlpha = .5; const ux = BJ.gx / gl, uy = BJ.gy / gl; g2.beginPath(); g2.moveTo(cx + ux * (R0 + 6), cy + uy * (R0 + 6)); g2.lineTo(cx + ux * (R0 + 6 + Math.min(40, gl / 30)), cy + uy * (R0 + 6 + Math.min(40, gl / 30))); g2.stroke(); }
    g2.restore();
  }
  function radarVis(now) { // brazo que gira, anillos de nota y marcas de tiempo
    const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R0 = Math.min(A.w, A.h) / 2, Lr = radarL(), ph = playing ? ((((now - start) / STEP) % Lr) + Lr) % Lr / Lr : 0, an = ph * 2 * Math.PI;
    g2.save(); g2.strokeStyle = LINE; g2.lineWidth = 1; for (let k = 1; k <= 7; k++) { g2.globalAlpha = k % 2 ? .5 : .25; g2.beginPath(); g2.arc(cx, cy, R0 * k / 7, 0, 6.283); g2.stroke(); }
    g2.globalAlpha = .7; for (let i = 0; i < Lr; i++) { const a = i / Lr * 2 * Math.PI, l = i % 4 === 0 ? 10 : 4; g2.beginPath(); g2.moveTo(cx + Math.sin(a) * (R0 - l), cy - Math.cos(a) * (R0 - l)); g2.lineTo(cx + Math.sin(a) * R0, cy - Math.cos(a) * R0); g2.stroke(); }
    if (playing) { for (let k = 0; k < 14; k++) { const a = an - k * .045; g2.globalAlpha = .22 * (1 - k / 14); g2.fillStyle = HOT; g2.beginPath(); g2.moveTo(cx, cy); g2.arc(cx, cy, R0, a - Math.PI / 2 - .045, a - Math.PI / 2); g2.closePath(); g2.fill(); } g2.globalAlpha = .9; g2.strokeStyle = HOT; g2.lineWidth = 1.5; g2.beginPath(); g2.moveTo(cx, cy); g2.lineTo(cx + Math.sin(an) * R0, cy - Math.cos(an) * R0); g2.stroke(); }
    g2.globalAlpha = 1; g2.fillStyle = BG; g2.strokeStyle = HOT; g2.lineWidth = 1; g2.fillRect(cx - 13, cy - 9, 26, 18); g2.strokeRect(cx - 13, cy - 9, 26, 18); g2.fillStyle = INK; g2.textAlign = 'center'; g2.fillText(RSPD === 1 ? '1×' : RSPD === 2 ? '½×' : '2×', cx, cy + 1); g2.restore();
  }
  function golpesVis(now) {
    if (!playing) { lastV = now; FXV.length = 0; return; }
    for (const [ht, id] of hits) { if (ht <= lastV || ht > now) continue; const f = F.find((q) => q.id === id); if (!f || f.in) continue; const [x, y] = px(f), col = f.col && COLS[f.col.c] ? COLS[f.col.c] : INK, fa = KICKS.has(f.ty) ? 'k' : famF(f);
      if (fa === 'k') FXV.push({ k: 'k', t0: ht, x, y, col: HOT });
      else if (fa === 'per') for (let i = 0; i < 6; i++) { const an = Math.random() * 6.283, sp = 40 + Math.random() * 70; FXV.push({ k: 'p', t0: ht, x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, col }); }
      else if (fa === 'baj') FXV.push({ k: 'b', t0: ht, x, y, col });
      else if (fa === 'mel') FXV.push({ k: 'm', t0: ht, x: x + (Math.random() - .5) * 8, y, col });
      else FXV.push({ k: 'a', t0: ht, x, y, col }); }
    lastV = now; if (FXV.length > 260) FXV.splice(0, FXV.length - 260);
    let wash = 0; for (let i = FXV.length - 1; i >= 0; i--) { const e = FXV[i], a = now - e.t0, life = { k: .45, p: .5, b: .9, m: .8, a: .6 }[e.k]; if (a > life) { FXV.splice(i, 1); continue; } const u = a / life;
      g2.strokeStyle = e.col; g2.fillStyle = e.col;
      if (e.k === 'k') { if (wash++ < 2) { g2.globalAlpha = .035 * (1 - u); g2.fillRect(0, 0, W, H); } g2.globalAlpha = .5 * (1 - u); g2.lineWidth = 1.5; g2.beginPath(); g2.arc(W / 2, H / 2, 20 + u * Math.max(W, H) * .55, 0, 6.283); g2.stroke(); }
      else if (e.k === 'p') { g2.globalAlpha = .85 * (1 - u); g2.fillRect(e.x + e.vx * a - 1, e.y + e.vy * a - 1, 2, 2); }
      else if (e.k === 'b') { g2.lineWidth = 1; for (const d of [0, .18]) { const v = u - d; if (v < 0) continue; g2.globalAlpha = .55 * (1 - v); g2.beginPath(); g2.arc(e.x, e.y, 14 + v * 120, 0, 6.283); g2.stroke(); } }
      else if (e.k === 'm') { g2.globalAlpha = .7 * (1 - u); g2.lineWidth = 1; g2.beginPath(); g2.moveTo(e.x, e.y - 14 - u * 70); g2.lineTo(e.x, e.y - 14 - u * 70 - 18); g2.stroke(); }
      else if (wash++ < 2) { g2.globalAlpha = .03 * (1 - u); g2.fillRect(0, 0, W, H); } }
    g2.globalAlpha = 1;
  }

  /* ===== paleta por suelo: cada suelo tiene su color de acento y el fondo se tiñe apenas ===== */
  const PAL = { minimal: '#ff5a26', tech: '#3ec6ff', melodico: '#b18cff', electro: '#39ff88', techno: '#ff2d55', afro: '#ffb23e', amapiano: '#ffd84a', reggaeton: '#ff4fd8', cumbia: '#2fe0c4', garage: '#8aa0ff', dnb: '#c6ff3a' };
  const hx3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), BG0 = hx3(C('--bg').length === 7 ? C('--bg') : '#0b0b0a'); let palC = hx3(PAL.minimal), palSu = '', palT = 0;
  function paleta() {
    const tg = hx3(PAL.minimal), t = performance.now(), dt = Math.min(.1, (t - (palT || t)) / 1000); palT = t; const k = 1 - Math.exp(-dt * 2.2);
    for (let i = 0; i < 3; i++) palC[i] += (tg[i] - palC[i]) * k;
    const c = palC.map((v) => Math.round(v)); HOT = 'rgb(' + c.join(',') + ')'; BG = 'rgb(' + BG0.map((v, i) => Math.round(v + (c[i] - v) * .04)).join(',') + ')';
    if (palSu !== BR.su) { palSu = BR.su; try { document.documentElement.style.setProperty('--hot', PAL.minimal); } catch (e) {} }
  }
  /* ===== estelas: las figuras dejan rastro al moverse ===== */
  function estelas() {
    const t = performance.now() / 1000, life = VJON ? 1.4 : .7; g2.lineCap = 'butt';
    for (const f of F) {
      if (f.in) { f.tr = null; continue; } const [x, y] = px(f), tr = f.tr || (f.tr = []), l = tr[tr.length - 1];
      if (!l || Math.hypot(x - l[0], y - l[1]) > 3) tr.push([x, y, t]); while (tr.length && t - tr[0][2] > life) tr.shift(); if (tr.length > 40) tr.splice(0, tr.length - 40);
      if (tr.length < 3) continue; const col = f.col && COLS[f.col.c] ? COLS[f.col.c] : INK, w = Math.max(1, rad(f) * (VJON ? .5 : .32));
      g2.strokeStyle = col; for (let i = 1; i < tr.length; i++) { const u = 1 - (t - tr[i][2]) / life; if (u <= 0) continue; g2.globalAlpha = (VJON ? .45 : .3) * u * u; g2.lineWidth = w * u; g2.beginPath(); g2.moveTo(tr[i - 1][0], tr[i - 1][1]); g2.lineTo(tr[i][0], tr[i][1]); g2.stroke(); }
      g2.globalAlpha = 1;
    }
  }
  const FPS = { n: 0, t0: 0, v: 0, peor: 0, l: 0 };
  function frame() {
    { const t = performance.now(); if (FPS.l) FPS.peor = Math.max(FPS.peor, t - FPS.l); FPS.l = t; FPS.n++; if (t - FPS.t0 > 1000) { FPS.v = Math.round(FPS.n * 1000 / (t - FPS.t0)); const el = $('fps'); if (el) { el.textContent = FPS.v + ' CUADROS/S · PEOR ' + Math.round(FPS.peor) + ' ms'; el.classList.toggle('x', FPS.v < 50); } FPS.n = 0; FPS.t0 = t; FPS.peor = 0; } }
    const now = ctx ? ctx.currentTime : 0; paleta();
    g2.setTransform(DPR, 0, 0, DPR, 0, 0); g2.fillStyle = BG; g2.fillRect(0, 0, RW, RH); g2Mundo(); g2.fillRect(0, 0, W, H); g2.font = FONT; g2.textBaseline = 'middle';
    if (ED.f) edPlayhead(now); miniMapa();
    fondo(now); { const r = OIDOS[OIDO]; if (r && CAM.x != null) { g2.save(); g2.strokeStyle = HOT; g2.lineWidth = 1 / S; g2.globalAlpha = .55; g2.setLineDash([3 / S, 6 / S]); g2.beginPath(); g2.arc(CAM.x, CAM.y, r * .55, 0, 2 * Math.PI); g2.stroke(); g2.globalAlpha = .2; g2.beginPath(); g2.arc(CAM.x, CAM.y, r * 1.4, 0, 2 * Math.PI); g2.stroke(); g2.setLineDash([]); g2.globalAlpha = .8; const c = 6 / S; g2.beginPath(); g2.moveTo(CAM.x - c, CAM.y); g2.lineTo(CAM.x + c, CAM.y); g2.moveTo(CAM.x, CAM.y - c); g2.lineTo(CAM.x, CAM.y + c); g2.stroke(); g2.restore(); } }
    ruedaDibuja(); camLineas(); ordenDibuja();
    for (const b of BAR) { const c = COLS[b.c], on = b.id === BSEL || (MODO === 'tocar' && !!deckDe(b)); g2.save(); g2.strokeStyle = INK; g2.fillStyle = INK; g2.globalAlpha = on ? .1 : .05; g2.beginPath(); g2.arc(b.x, b.y, b.r, 0, 2 * Math.PI); g2.fill(); g2.globalAlpha = on ? .9 : .5; g2.lineWidth = (on ? 1.5 : 1) / S; g2.setLineDash(on ? [] : [4 / S, 6 / S]); g2.stroke(); g2.setLineDash([]); g2.globalAlpha = .95; g2.font = FONT.replace(/[\d.]+px/, (10 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle'; const ly = b.y - b.r - 10 / S; g2.fillStyle = BG; const lb = bEtiqueta(b), tw = g2.measureText(lb).width + 22 / S; g2.fillRect(b.x - tw / 2, ly - 8 / S, tw, 16 / S); g2.fillStyle = c; g2.fillRect(b.x - tw / 2 + 4 / S, ly - 3 / S, 6 / S, 6 / S); g2.fillStyle = MODO === 'tocar' && deckDe(b) && MZ.esp[deckDe(b)] ? HOT : INK; if (MODO === 'tocar' && !deckDe(b)) g2.globalAlpha = .45; g2.fillText(lb, b.x + 6 / S, ly); if (b.r * S < 150 && !ENSET) { const fm = famBar(b), u = 5 / S, bw = 4 / S, x0 = b.x - (5 * (bw + 2 / S)) / 2, y0 = b.y + b.r * .62; g2.globalAlpha = .9; fm.forEach((n, k) => { g2.fillStyle = n ? INK : LINE; const hh = n ? Math.min(5, n) * u : 1 / S; g2.fillRect(x0 + k * (bw + 2 / S), y0 - hh, bw, hh); }); } { const cm = camelot(b), cw = 24 / S, cx0 = b.x + tw / 2 + 3 / S; g2.globalAlpha = 1; g2.fillStyle = cm.col; g2.fillRect(cx0, ly - 8 / S, cw, 16 / S); g2.fillStyle = BG; g2.textAlign = 'center'; g2.fillText(cm.code, cx0 + cw / 2, ly); g2.strokeStyle = cm.col; g2.globalAlpha = on ? .85 : .5; g2.lineWidth = 3 / S; g2.beginPath(); g2.arc(b.x, b.y, b.r + 4 / S, -Math.PI / 2 - .35, -Math.PI / 2 + .35); g2.stroke(); } g2.restore(); } g2.font = FONT; g2.textBaseline = 'middle';
    if (MOT === 'radar') radarVis(now); if (MOT === 'bandeja') bjVis(); if (MOT === 'trazo') tzVis(now); if (MOT === 'billar') blVis(); if (MOT === 'vida') vidaVis(now); if (MOT === 'escribe') escribeVis(now); if (MOT === 'soplar') soplarVis(); estelas(); golpesVis(now); huella(now); compas(now);
    g2.strokeStyle = LINE; g2.lineWidth = 1; const cm = 10;
    for (const [cx, cy, sx, sy] of [[A.x, A.y, 1, 1], [A.x + A.w, A.y, -1, 1], [A.x, A.y + A.h, 1, -1], [A.x + A.w, A.y + A.h, -1, -1]]) { g2.beginPath(); g2.moveTo(cx + sx * cm, cy); g2.lineTo(cx, cy); g2.lineTo(cx, cy + sy * cm); g2.stroke(); }
    g2.globalAlpha = .45; g2.setLineDash([2, 8]); for (let k = 1; k < 4; k++) { const y = A.y + A.h * k / 4; g2.beginPath(); g2.moveTo(A.x, y); g2.lineTo(A.x + A.w, y); g2.stroke(); } g2.setLineDash([]); g2.globalAlpha = 1;
    if ([...drags.values()].some((d) => d.fs && d.moved)) { g2.fillStyle = MUTE; g2.textAlign = 'left'; g2.fillText('oscuro', A.x, A.y + A.h + 14); g2.fillText('↑ más notas', A.x, A.y - 13); g2.textAlign = 'right'; g2.fillText('brillante', A.x + A.w, A.y + A.h + 14); }
    // líneas: vibran cuando suena el híbrido
    for (const q of strQ) if (q[0] <= now) strT[q[1]] = Math.max(strT[q[1]] || 0, q[0]);
    cap(strT, 200);
    for (const k in PR) {
      const p = PR[k]; if (p.k <= 0) continue;
      const [x1, y1] = px(p.a), [x2, y2] = px(p.b), age = playing && strT[k] ? now - strT[k] : 9, amp = age < 1 ? 7 * Math.exp(-age * 3.5) : 0, si = strInfo(p);
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      g2.globalAlpha = .15 + .7 * p.k; g2.strokeStyle = INK; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(x1, y1);
      if (amp > .2) { const ph = Math.cos(age * 6.283 * si.rate); for (let i = 1; i <= 20; i++) { const u = i / 20, o = amp * Math.sin(Math.PI * u) * ph; g2.lineTo(x1 + dx * u + nx * o, y1 + dy * u + ny * o); } } else g2.lineTo(x2, y2);
      g2.stroke();
      if (p.k > .4 && L > 56 && (sel.has(p.a.id) || sel.has(p.b.id))) { g2.fillStyle = MUTE; g2.textAlign = 'center'; g2.fillText(si.mode, x1 + dx / 2 + nx * 11, y1 + dy / 2 + ny * 11); }
      g2.globalAlpha = 1;
    }
    // figuras
    const last = {}; for (const [ht, id] of hits) if (ht <= now) last[id] = ht;
    let gNow = -1; for (const q of stepQ) if (q[0] <= now) gNow = q[2];
    aroPlace();
    const o1 = one();
    for (const f of F) {
      if (f.in) continue;
      const [x, y] = px(f); { const sx = OX + x * S, sy = OY + y * S; if (sx < -80 || sy < -80 || sx > RW + 80 || sy > RH + 80) continue; } // fuera de la pantalla: no se dibuja
      let lt = last[f.id]; for (const n of nb(f)) if (n.p.m > .5 && last[n.o.id] !== undefined && (lt === undefined || last[n.o.id] > lt)) lt = last[n.o.id];
      const age = playing && lt !== undefined ? now - lt : 9, p = age < .28 ? 1 - age / .28 : 0, r = (rad(f) + 3 * (EAT[f.id] ? EAT[f.id].length : 0)) * (1 + .35 * p), col = f.col && COLS[f.col.c] ? COLS[f.col.c] : f.dz && f.ty !== 'kick' ? DCH[f.dz.ch].col : INK, on = sel.has(f.id);
      g2.fillStyle = col; g2.strokeStyle = col; if (f.mu) g2.globalAlpha = f.wk ? .3 + .3 * Math.abs(Math.sin(performance.now() / 160)) : .2; else if ((playing && gNow >= 0 && descansa(f, gNow)) || calla(f)) g2.globalAlpha = .3; shape(f, x, y, r); g2.globalAlpha = 1; if (f.col && COLS[f.col.c]) { g2.strokeStyle = COLS[f.col.c]; g2.globalAlpha = .25 + .6 * f.col.a; g2.lineWidth = 1; g2.beginPath(); g2.arc(x, y, r + 5 + 4 * f.col.a, 0, 2 * Math.PI); g2.stroke(); g2.globalAlpha = 1; } if (f.mu) { g2.globalAlpha = .7; g2.lineWidth = 1; g2.setLineDash([2, 4]); g2.beginPath(); g2.arc(x, y, rad(f) + 15, 0, 2 * Math.PI); g2.stroke(); g2.setLineDash([]); g2.globalAlpha = 1; }
      if (EAT[f.id]) EAT[f.id].forEach((e, i) => { const an = performance.now() / 700 + i * 2.1, q = Math.max(4, r * .42); e.dx = x + Math.cos(an) * q; e.dy = y + Math.sin(an) * q; g2.fillStyle = BG; g2.beginPath(); g2.arc(e.dx, e.dy, 2 + 2.5 * Math.max(0, e.bites / 24), 0, 2 * Math.PI); g2.fill(); });
      const es = edge(f); if (es > 0) { g2.strokeStyle = col; g2.lineWidth = 1; for (let q = 1; q <= 2; q++) { g2.globalAlpha = es * .35 / q; g2.beginPath(); g2.arc(x, y, 22 + q * 9 + p * 4, 0, 2 * Math.PI); g2.stroke(); } g2.globalAlpha = 1; }
      const n = len(f), rr = rad(f) + 9, ro = samp(f) ? 0 : rot(f), hs = f.ty === 'bajo' ? PAT[bassPat(f)].map((q) => q[0]) : f.ty === 'acido' ? null : playing && gNow >= 0 ? stepsAt(f, gNow) : stepsOf(f), rsp = samp(f) && playing && gNow >= 0 && esResp(f, gNow), apt = f.ty === 'acido' ? acidPatN(f) : null, cur = playing && gNow >= 0 ? Math.floor(gNow / slow(f)) % n : -1;
      const dux = f.dz && samp(f) ? duSteps(f) : NONE, dkeep = f.dz && f.dz.thin > .15 && samp(f) && f.ty !== 'kick' ? keepSteps(f) : null;
      for (let i = 0; i < n; i++) {
        const src = (i - ro + n) % n, ang = i / n * 2 * Math.PI - Math.PI / 2, hit = apt ? !!apt[src] : hs.includes(src), dx = x + Math.cos(ang) * rr, dy = y + Math.sin(ang) * rr, sz = i === cur ? 3.2 : hit ? 2.2 : 1.4;
        const ex = !hit && dux.includes(src), gone = hit && dkeep && !dkeep.includes(src), s2 = ex && i !== cur ? 2.6 : gone && i !== cur ? 1.6 : sz; g2.fillStyle = i === cur ? HOT : ex ? DCH.alegre.col : gone ? DCH.melanc.col : hit ? (rsp ? HOT : INK) : MUTE; g2.globalAlpha = (i === cur ? 1 : gone ? .45 : hit || ex ? .9 : .35) * (on ? 1 : i === cur ? .8 : hit || ex ? .6 : .3); g2.fillRect(dx - s2 / 2, dy - s2 / 2, s2, s2);
      }
      g2.globalAlpha = 1;
      if ((f.fr || 1) > 1 && samp(f)) { const fr = f.fr, mk = mascara(f) || [], vc = playing && gNow >= 0 ? vuelta(f, gNow) % fr : -1, w = fr > 4 ? 5 : 7; for (let k = 0; k < fr; k++) { g2.fillStyle = k === vc ? HOT : INK; g2.globalAlpha = k === vc ? 1 : mk[k] ? .8 : .25; g2.fillRect(x - fr * w / 2 + k * w + 1, y + rr + 7 - (mk[k] === 2 ? 1 : 0), w - 2, mk[k] ? (mk[k] === 2 ? 4 : 3) : 2); } g2.globalAlpha = 1; }
      if (on) { g2.strokeStyle = INK; g2.lineWidth = 1; const b = rr + 7, t = 5; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g2.beginPath(); g2.moveTo(x + sx * b, y + sy * (b - t)); g2.lineTo(x + sx * b, y + sy * b); g2.lineTo(x + sx * (b - t), y + sy * b); g2.stroke(); } }
      if (f === o1) { const [hx, hy] = handle(f); g2.fillStyle = BG; g2.fillRect(hx - 4, hy - 4, 8, 8); g2.strokeStyle = INK; g2.strokeRect(hx - 4, hy - 4, 8, 8); }
      let up = false; for (const o of F) { if (o === f || o.in) continue; const [ox, oy] = px(o); if (Math.hypot(ox - x, oy - y) < 56 && (oy > y || (oy === y && F.indexOf(o) > F.indexOf(f)))) up = true; }
      g2.fillStyle = on ? INK : MUTE; g2.textAlign = 'center'; if (on) g2.fillText(LBL[f.ty] + ' ' + idOf(f), x, up ? y - rad(f) - 24 : y + rad(f) + 26);
      if (f.fx) { g2.fillStyle = HOT; g2.fillRect(x - 7, (up ? y - rad(f) - 24 : y + rad(f) + 26) + 7, 14, 1.5); } // rayita: esta figura tiene código
      if (f._off || f.esp) { g2.save(); g2.globalAlpha = f.esp ? .45 : .66; g2.fillStyle = BG; g2.beginPath(); g2.arc(x, y, rad(f) + 18, 0, 2 * Math.PI); g2.fill(); g2.restore(); } // no suena: apagada · espera la frase: a medias
    }
    rxDibuja();
    // tejido: la zona donde dos figuras se enciman se ve rayada
    for (const k in PR) {
      const p = PR[k]; if (p.w < .02) continue; const [x1, y1] = px(p.a), [x2, y2] = px(p.b), ra = rad(p.a), rb = rad(p.b), gap = 5 - 2 * p.w;
      g2.save(); g2.beginPath(); g2.arc(x1, y1, ra, 0, 2 * Math.PI); g2.clip(); g2.beginPath(); g2.arc(x2, y2, rb, 0, 2 * Math.PI); g2.clip();
      g2.strokeStyle = HOT; g2.globalAlpha = .45 + .5 * p.w; g2.lineWidth = 1.6; const x0 = Math.min(x1 - ra, x2 - rb), xm = Math.max(x1 + ra, x2 + rb), y0 = Math.min(y1 - ra, y2 - rb), ym = Math.max(y1 + ra, y2 + rb), hh = ym - y0;
      g2.beginPath(); for (let x = x0 - hh; x < xm; x += gap) { g2.moveTo(x, ym); g2.lineTo(x + hh, y0); } g2.stroke(); g2.restore();
    }
    duendes(now);
    if (waves.length) {
      waves = waves.filter((w) => now - w.t0 < STEP * 22);
      for (const w of waves) { const rr = (now - w.t0) / STEP * WSTEP; if (rr <= 0) continue; g2.strokeStyle = HOT; g2.lineWidth = 1; g2.globalAlpha = Math.max(0, .8 - rr / (WSTEP * 22)); g2.beginPath(); g2.arc(w.x, w.y, rr, 0, 2 * Math.PI); g2.stroke(); }
      g2.globalAlpha = 1;
    }
    if (box && !box.wave && !boxTiny()) { g2.strokeStyle = INK; g2.lineWidth = 1; g2.setLineDash([3, 4]); g2.strokeRect(Math.min(box.x0, box.x1), Math.min(box.y0, box.y1), Math.abs(box.x1 - box.x0), Math.abs(box.y1 - box.y0)); g2.setLineDash([]); }
    if (playing) {
      let cur = -1; for (const q of stepQ) if (q[0] <= now) cur = q[1];
      [...$('steps').children].forEach((el, k) => el.classList.toggle('on', k === cur));
      an.getFloatTimeDomainData(tbuf); let pk = 0; for (const v of tbuf) pk = Math.max(pk, Math.abs(v)); window.__nivel = Math.max(window.__nivel || 0, pk); if (window.__anM) { window.__anM.getFloatTimeDomainData(wbuf); let q2 = 0; for (const v of wbuf) q2 += v * v; window.__mq = (window.__mq || 0) + q2; window.__mn = (window.__mn || 0) + wbuf.length; let qa = 0; for (const v of tbuf) qa += v * v; window.__aq = (window.__aq || 0) + qa; window.__an = (window.__an || 0) + tbuf.length; } { let q = 0; for (const v of tbuf) q += v * v; window.__rms = Math.max(window.__rms || 0, Math.sqrt(q / tbuf.length)); window.__sq = (window.__sq || 0) + q; window.__sn = (window.__sn || 0) + tbuf.length; }
      $('meter').style.width = Math.min(100, pk * 100) + '%';
    } else { [...$('steps').children].forEach((el) => el.classList.remove('on')); $('meter').style.width = '0'; }
    requestAnimationFrame(frame);
  }
  window.__lienzo = {
    grabaPCM: (on) => { if (!ctx) return null; if (on) { const sp = ctx.createScriptProcessor(4096, 2, 2), L = [], R = []; sp.onaudioprocess = (e) => { L.push(new Float32Array(e.inputBuffer.getChannelData(0))); R.push(new Float32Array(e.inputBuffer.getChannelData(1))); }; recOut.connect(sp); sp.connect(ctx.destination); window.__pcm = { sp, L, R, sr: ctx.sampleRate }; return true; } const p = window.__pcm; if (!p) return null; p.sp.disconnect(); try { recOut.disconnect(p.sp); } catch (e) {} const n = p.L.reduce((s, a) => s + a.length, 0), out = new Float32Array(n * 2); let o = 0; for (let i = 0; i < p.L.length; i++) { for (let j = 0; j < p.L[i].length; j++) { out[o++] = p.L[i][j]; out[o++] = p.R[i][j]; } } window.__pcm = null; window.__pcmOut = out; return { n, sr: p.sr }; },
    pcmTrozo: (a, b) => Array.from(window.__pcmOut.subarray(a, b)),
    bufs: () => Object.keys(cache).filter((k) => k.startsWith('tuvoz')).map((k) => [k.slice(0, 40), +cache[k].duration.toFixed(3), cache[k].numberOfChannels]),
    addFig: (ty) => { add(ty); return F.length; }, demo: (k) => { const b = demoCrea(k); return b ? b.id : null; }, demos: () => Object.keys(DEMOS), pq: (o) => { const b = pqImportar(o); return b ? b.id : null; }, figs: () => F.filter((f) => !f.in).map((f) => ({ k: f.k, ty: f.ty, v: f.v, bar: (barrioDe(f) || {}).n })), escFig: (z, i) => ((ESCZ[z] || [])[i] || { F: [] }).F.map((q) => ({ k: q.k, ty: q.ty, v: q.v })), setSonido: (i, v) => { sel.clear(); sel.add(F.filter((f) => !f.in)[i].id); setSound(v); }, elegir: (i) => { sel.clear(); const f = F.filter((q) => !q.in)[i]; if (f) sel.add(f.id); paintUI(); return !!f; }, selTodo: () => { for (const f of F) sel.add(f.id); paintUI(); return sel.size; }, borrar: () => removeSel(), deshacer: () => deshacer(), loop: () => Object.assign({}, LOOPZ), guard: () => Object.assign({}, GUARD), romper: () => { const o = ctx.createOscillator(), w = ctx.createWaveShaper(); w.curve = new Float32Array([NaN, NaN, NaN]); o.connect(w); w.connect(master); o.start(); return true; }, salida: () => { if (!an) return { db: -99 }; const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let e = 0, nan = 0; for (const x of d) { if (!Number.isFinite(x)) nan++; else e += x * x; } const sinA = (() => { let k = 0; for (const f of F) if (f.au && f.au.an && !f._off) { const q = new Float32Array(256); f.au.an.getFloatTimeDomainData(q); if (q.some((x) => !Number.isFinite(x))) k++; } return k; })(); return { db: Math.round(10 * Math.log10(e / d.length + 1e-12)), nan, figsNaN: sinA, ctx: ctx && ctx.state, au: F.filter((f) => f.au).length, A: mzBar('a') && mzBar('a').n, B: mzBar('b') && mzBar('b').n, xf: MZ.xf }; }, rsp: async (accion) => { if (accion === 'guardar') await rspGuardar(true); const ks = await rspTx('r', 'readonly', (o) => o.getAllKeys()); return { n: (ks || []).length, ult: ks && ks.length ? ks[ks.length - 1] : 0 }; }, fps: () => FPS.v, orden: () => BAR.map((b) => b.n), debugAu: () => ({ au: F.filter((f) => f.au).length, wv: Object.keys(WV).length, cn: Object.keys(CN).length, pat: Object.keys(PAT).length, fp: Object.keys(FP).length, f: F.length, esp: F.filter((f) => f.esp).length, drones: F.filter((f) => f.au && f.au.dr).length }), vista: (v) => { if (v) vista(v); return VISTA; }, armar: () => escArmar(), escInfo: (z) => (ESCZ[z || focoZ()] || []).map((q) => (q ? [q.n || '', q.len || 0, q.F.length] : null)), cdj: (o) => { o = o || {}; if (o.lista) { MZB[o.lista] = !MZB[o.lista]; paintMz(); } if (o.cargar) { const r = o.cargar; MZB[r[0]] = false; mzCarga(r[0], BAR[r[1]].id); } const p = $('mz'), q = (k) => { const el = p.querySelector('.mzd[data-k=' + k + ']'), r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), lista: [...el.querySelectorAll('.mzb.on .mzbi')].map((y) => y.textContent) }; }; const mx = p.querySelector('.mzmx').getBoundingClientRect(); return { unido: !!FLOT.unido, flot: p.classList.contains('flot'), a: q('a'), b: q('b'), mx: { x: Math.round(mx.left), y: Math.round(mx.top), w: Math.round(mx.width) }, sig: ($('mzsig') || {}).textContent, A: MZ.a && bNombre(mzBar('a')), B: MZ.b && bNombre(mzBar('b')) }; }, cam: () => BAR.map((b) => ({ n: b.n, c: camelot(b).code, x: Math.round(b.x), y: Math.round(b.y), r: Math.round(b.r), figs: F.filter((f) => !f.in && barrioDe(f) === b).length })), barMover: (i, dx, dy) => { const b = BAR[i]; if (!b) return null; const fs = F.filter((f) => !f.in && barrioDe(f) === b); for (const f of fs) { const [x, y] = px(f); f.x = c01((x + dx - A.x) / A.w); f.y = c01((y + dy - A.y) / A.h); } b.x += dx; b.y += dy; BARV++; barGuarda(); return fs.length; }, escDe: (z) => (ESCZ[z] || []).map((q) => (q ? q.F.length : 0)), cad: (n) => { if (n !== undefined) { CAD = n; cadBar = -1; } return CAD; },
    rxPasos: (i) => Array.from(rxPasos(F[i]).slice(0, 32)), rxTy: () => F.map((f) => [f.ty, f.r, f.s]),
    nav: (o) => { if (o) { if (o.zoom) navIr(null, null, S * o.zoom, 1); if (o.todo) navTodo(); if (o.cancion) navCancion(); } return { S: +S.toFixed(3), Sfit: +Sfit.toFixed(3), x: Math.round(CAM.x), y: Math.round(CAM.y), fit: CAM.fit, pct: $('znp').textContent, mano: NAV.mano }; },
    midiPrueba: (nb) => { const g0 = 0, m = midiArchivo(g0, nb || 2, 'PRUEBA'); return { bytes: m.length, cab: Array.from(m.slice(0, 14)), pistas: (m[10] << 8) | m[11] }; }, abl: () => { const b = $('recabl'); return { boton: !!b, texto: b && b.textContent }; },
    cp: (o) => { if (o) { if (o.modo) CP.modo = o.modo; if (o.mezclar) cpMezclar(); if (o.cadena !== undefined) { CP.cad = o.cadena; MZ.domBar = MZ.bar; } if (o.tick) cpTick(); } const p = cpPlan(); const gs = F.filter((f) => f.au && f.au.xg).map((f) => [deckDe(barrioDe(f)), capaDe(f), +f.au.xgv.toFixed(2)]); return { gs, capa: CP.capa, modo: CP.modo, on: CP.on, n: CP.n, corte: CP.corte, cad: CP.cad, xf: +MZ.xf.toFixed(3), bar: MZ.bar, bar0: CP.bar0, plan: p && { n: p.n, corte: p.corte, dk: p.dk, dt: +p.dt.toFixed(1), de: bNombre(p.A), a: bNombre(p.B) }, eq: { a: MZ.d.a.eq.slice(), b: MZ.d.b.eq.slice() }, A: bNombre(mzBar('a')), B: bNombre(mzBar('b')) }; },
    rueda: (o) => { if (o) { if (o.ordenar) setOrdenar(o.ordenar); if (o.rueda) setRueda(); if (o.puente !== undefined) setPuente(o.puente); if (o.key !== undefined) { const b = BAR[o.i]; b.key = o.key; b.maj = !!o.maj; if (o.su) b.su = o.su; barGuarda(); } } return { orden: BAR.map((b) => { const d = setDatos(b); return [b.n, d.a, d.maj ? 'M' : 'm', d.bpm, d.e, Math.round(b.x), Math.round(b.y), b.r]; }), fluidez: setFluidez(), rueda: !!(MAPA && MAPA.rueda), W: Math.round(W), H: Math.round(H) }; },
    setInfo: () => ({ n: BAR.length, cards: [...document.querySelectorAll('#set .sc')].map((c) => c.textContent), cur: (barrioCam() || {}).n || '' }), setNueva: (su) => setNueva(su), setIr: (i) => camVuela(BAR[i]), ayuda: (on) => { ayuPon(on); return { on: AY.on, marcados: document.querySelectorAll('[data-h]').length }; },
    rx: (on) => { if (on !== undefined) rxPon(on); const r = rxMedir(); return { n: r.n, sonando: r.sonando, choques: r.choques.map((c) => [c.a.ty, c.b.ty, rxHz(c.k), +c.c.toFixed(2)]), tension: +r.tension.toFixed(3), tpar: r.tpar.map((t) => [t.a.ty, t.b.ty, +t.r.toFixed(2)]), ritmo: r.ritmo && Object.fromEntries(Object.entries(r.ritmo).map(([k, v]) => [k, +(+v).toFixed(3)])), bal: r.bal && r.bal.map((b) => +b.db.toFixed(1)), issues: r.issues.map((i) => i.t) }; }, rxAcc: (i, j) => { const it = RX.res.issues[i]; if (it && it.acc[j]) rxAccion(it.acc[j][1], it.acc[j][2]); },
    cue: (o) => { if (o) { if (o.modo) cueModo(o.modo); if (o.on) { CUE.on[o.on] = !CUE.on[o.on]; liveParams(); } if (o.mix !== undefined) CUE.mix = o.mix; } return { modo: CUE.modo, on: Object.assign({}, CUE.on), ch: ctx ? ctx.destination.channelCount : null, max: ctx ? ctx.destination.maxChannelCount : null, figs: F.filter((f) => f.au && f.au.cue).map((f) => [f.ty, f.au.cuev, f.au.xgv]) }; },
    midi: (d, learn) => { if (learn !== undefined) { MIDI.learn = !!learn; MIDI.sel = typeof learn === 'string' ? learn : null; } if (d) midiMsg(d); return { map: Object.assign({}, MIDI.map), learn: MIDI.learn, sel: MIDI.sel }; },
    mezcla: (o) => { if (o) { if (o.modo) mzModo(o.modo); if (o.xf !== undefined) { MZ.xf = o.xf; liveParams(); } if (o.carga) mzCarga(o.carga[0], BAR[o.carga[1]].id); if (o.corte) { const d = MZ.d[o.corte[0]]; d.eq[o.corte[1]] = d.eq[o.corte[1]] ? 0 : 1; liveParams(); } if (o.fl) { MZ.d[o.fl[0]].fl = o.fl[1]; liveParams(); } if (o.tempo) mzTempo(o.tempo); if (o.ayuda !== undefined) { MZ.ayuda = o.ayuda; liveParams(); } if (o.tick) mzTick(); }
      return { modo: MODO, a: MZ.a && bNombre(mzBar('a')), b: MZ.b && bNombre(mzBar('b')), xf: MZ.xf, esp: Object.assign({}, MZ.esp), bar: MZ.bar, bpm: +BR.bpm.toFixed(2), meta: MZ.bpm, su: BR.su, pend: BR.pend, key: BR.key, keyPend: BR.keyPend, ag: MZ.ag, choque: mzChoque(), debil: mzDebil(),
        figs: F.map((f) => { const b = barrioDe(f); return { id: f.id.slice(-6), in: !!f.in, ty: f.ty, bar: b ? bNombre(b) : '', au: !!f.au, off: !!f._off, esp: !!f.esp, g: f.au ? +((f.ty === 'acido' ? f.au.out : f.au.g).gain.value).toFixed(3) : null, lo: f.au && f.au.bzv ? f.au.bzv[0] : null, fq: f.au && f.au.bzv ? Math.round(f.au.bzv[3]) : null }; }),
        barrios: BAR.map((b) => ({ n: bNombre(b), su: b.su, key: b.key, vol: b.vol, eco: b.eco })), cam: barrioCam() ? bNombre(barrioCam()) : '' }; },
    suelo: (k) => { if (k) applySuelo(k); return BR.su; },
    pal: () => ({ hot: HOT, bg: BG, css: getComputedStyle(document.documentElement).getPropertyValue('--hot').trim() }), estela: () => F.reduce((s, f) => s + (f.tr ? f.tr.length : 0), 0),
    voz: (arr) => { if (arr) vozNueva(Float32Array.from(arr), 'prueba'); return { hay: vozHay(), boton: $('grv').textContent, visible: $('grv').style.display !== 'none' }; }, vozLimpia: (arr, sr) => { const o = vozLimpia(Float32Array.from(arr), sr); return o ? o.length : 0; },
    dup: dupSel, sel: (i) => { sel.clear(); sel.add(F[i].id); paintUI(); },
    col: (i, c, a) => { if (c !== undefined) { colSet(F[i], c, a == null ? .6 : a); save(); } return F[i].col || null; }, fxde: (i) => fxOf(F[i]).map((q) => q[0] + '(' + q[1].map((v) => +v.toFixed(2)).join(',') + ')').join('.'), aroPos: (k) => { const b = aro.children[k], r = b.getBoundingClientRect(); return !aro.classList.contains('on') ? null : [r.left + r.width / 2, r.top + r.height / 2]; }, aroAbre: (v) => { aroOn = v !== false; aroPlace(); return aroOn; },
    fr: (i, v) => { if (v) { F[i].fr = v; save(); } return F[i].fr || 1; }, pasosEn: (i, g) => stepsAt(F[i], g),
    mask: (i) => mascara(F[i]), nivel: (i, g) => nivel(F[i], g),
    bpm: () => ({ bpm: +BR.bpm.toFixed(2), meta: SU().bpm, step: STEP }), suelos: () => Object.keys(SUELOS),
    groove: (i, g) => ({ fuerza: +humano(F[i], g).toFixed(3), corre: +(mueve(F[i], g) * 1000).toFixed(1), fantasma: fantasma(F[i], g) }),
    tono: (k) => { if (k !== undefined) { if (playing) BR.keyPend = k; else BR.key = k; paintTono(); } return { key: BR.key, pend: BR.keyPend, boton: $('ton').textContent }; },
    explosion: () => { explosion(); return F.filter((f) => f.tw && f.tw.then).length; }, redoble: (on) => { redoble(on); return LIVE.red ? [...LIVE.red.ids].length : null; },
    cadena: () => { cadTap(); return { cad: CAD, now: escNow, pend: escPend }; }, esc: () => { const z = escFoco(); return { z, cad: CAD, now: escNow, pend: escPend, llenas: ESC.map((s) => !!s), zonas: Object.keys(ESCZ).filter((q) => ESCZ[q].some(Boolean)) }; }, escTap: (i, k) => escTap(i, k ? MZ[k] : undefined), escGuardar: (i) => escSave(i),
    modo: () => ({ maj: BR.maj, pend: BR.majPend, boton: $('mod').textContent, escala: SCALE.join(','), nota: notaDe(0) + '|' + notaDe(3) }),
    auto: (on) => { if (on !== undefined) autoSet(on); return { on: AUTO.on, log: AUTO.log.slice(-12), n: F.length, su: BR.su }; },
    palabra: (w) => { if (w !== undefined) { PAL0 = w; $('esin').value = w; } return { w: ESN(PAL0), pat: escPat().join('') }; }, soplo: (v) => { if (v !== undefined) SO.dedo = v ? performance.now() - 2000 : 0; return { a: +SO.a.toFixed(2), f: SLP ? Math.round(SLP.frequency.value) : null, mic: SO.mic }; },
    vida: (paso) => { if (paso) vidaPaso(); return { gen: VD.gen, pob: VD.g.reduce((s, v) => s + v, 0) }; },
    bl: (x, y, vx, vy) => { if (x !== undefined) blLanza(A.x + x * A.w, A.y + y * A.h, vx, vy); return BL.b.map((b) => [Math.round(b.x), Math.round(b.y), b.deg]); },
    tz: (i, pts) => { const f = F[i]; if (pts) { f.tz = { pts, n: tzNotes(pts) }; save(); } return f.tz ? f.tz.n : null; },
    bj: (gx, gy) => { if (gx !== undefined) { BJ.gx = gx; BJ.gy = gy; } return { gx: BJ.gx, gy: BJ.gy, sens: BJ.sens, vel: F.map((f) => (f.bv ? Math.round(Math.hypot(f.bv.vx, f.bv.vy)) : 0)), pos: F.map((f) => [+f.x.toFixed(2), +f.y.toFixed(2)]) }; },
    motor: (k) => { if (k) setMotor(k); return { mot: MOT, pend: MOTpend, spd: RSPD, boton: $('mot').textContent, pos: F.map((f) => radarPos(f).idx) }; },
    fusion: () => Object.values(PR).filter((p) => p.w >= .1).map((p) => [p.a.ty, p.b.ty, +p.w.toFixed(2)]), fuCache: () => Object.keys(cache).filter((k) => k.startsWith('fu:')).length,
    deshacer: () => { deshacer(); return { pasos: HIST.length, n: F.length }; }, rehacer: () => { rehacer(); return REDO.length; }, hist: () => HIST.length, histPar: () => [HIST[HIST.length - 1], histCur], estado: () => { histFija(true); return histCur; }, fija: () => histFija(true), barAbre: (i) => { BSEL = BAR[i].id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); return true; }, barTam: (i, r) => { barEscala(BAR[i], r); barGuarda(); save(); return BAR[i].r; }, borrarCancion: (i) => borrarCancion(BAR[i]),
    loop: (nb) => { if (nb) loopWav(nb); return { on: !!LP.on, listo: !!LP.ult, bytes: window.__loopBytes || 0, nombre: LP.ult ? LP.ult.name : null }; },
    lienzos: () => ({ n: LZL.length, nombres: LZL.map((s) => s.n), db: !!LDB, uid: !!LUID }), lzApply: (s) => lzApply(s), lzSnap: () => lzSnap('PRUEBA'),
    ed: (i, v, s) => { const f = F[i]; if (v === 'abrir') { edAbrir(f); return true; } if (v === 'todo') { ED.f = f; edTodo(); return f.ed; } if (v === 'auto') { ED.f = f; edBorrar(); return f.ed; } if (v !== undefined) { ED.f = f; edToca(v, s); } return { ed: f.ed, pasos: [0, 1, 2, 3, 4, 5, 6, 7].slice(0, f.fr || 1).map((q) => edAplicar(f, q, baseVuelta(f, q))) }; },
    mst: () => ({ MST, LP }),
    bufDe: (i) => { const b = abuf(F[i]); if (!b) return null; const d = b.getChannelData(0); let s = 0; for (let k = 0; k < Math.min(d.length, 20000); k++) s += Math.abs(d[k]); return [d.length, +s.toFixed(2)]; },
    barrios: (k) => { if (k === 'nuevo') barrioNuevo(); return { bar: BAR.map((b) => ({ id: b.id, c: b.c, r: b.r, a: b.a, x: Math.round(b.x), y: Math.round(b.y) })), dentro: F.map((f) => { const b = barrioDe(f); return b ? b.c : null; }), fx: F.map((f) => fxOf(f).map((q) => q[0]).join('.')) }; }, barMueve: (i, x, y) => { BAR[i].x = x; BAR[i].y = y; barGuarda(); barrioAplica(); return fxOf(F[0]).map((q) => q[0]).join('.'); },
    estudio: () => document.querySelector('.app').classList.contains('est'),
    sonidos: () => ({ lista: SMPL.map((s) => [s.id, s.n, s.b.length]), figuras: F.filter((f) => f.ty === 'tuvoz').map((f) => f.smp || '_') }), smpNuevo: (arr, n) => { VDEST = { n, add: true }; vozNueva(Float32Array.from(arr), 'prueba'); }, cel: () => document.querySelector('.app').classList.contains('cel'),
    stems: () => ({ listo: !!(LP.stems && LP.stems.ok), info: window.__stems || null, de: F.map((f) => stemDe(f)) }), stemsZip: () => stemsZip(),
    toma: () => ({ n: TOMA.n, ult: LP.ult ? { toma: !!LP.ult.toma, n: LP.ult.L.length, larga: !!LP.ult.larga, name: LP.ult.name } : null, rec: !!REC, blob: !!recBlob }), despierto: () => !!WAKE,
    canciones: () => ({ actual: LZCUR, lista: LZL.map((s) => [s.id, s.n, s.t, s.F ? s.F.length : 0]), db: !!LDB, uid: !!LUID, st: LZST }), lzSync: () => lzSync(),
    mapa: () => ({ W: Math.round(W), H: Math.round(H), S: +S.toFixed(3), Sfit: +Sfit.toFixed(3), cam: { x: Math.round(CAM.x), y: Math.round(CAM.y), fit: CAM.fit }, mapa: MAPA, R: +R.toFixed(2) }), camMueve: (dx, dy) => camMueve(dx, dy), camZoom: (k) => camZoom(k, RW / 2, RH / 2), verTodo: (v) => verTodo(v), mapaAgranda: () => mapaAgranda(), oido: (k) => { if (k) setOido(k); return { oido: OIDO, t: F.map((f) => +oidoT(f).toFixed(2)), vol: F.map((f) => (f.au ? +(f.au.lastVol || 0).toFixed(3) : null)) }; }, prs: () => Object.keys(PR).sort().join(';'),
    master: (k) => (k ? masterTap(k) : window.__master || null), panes: () => F.map((f) => (f.au && f.au.pn ? +f.au.pn.pan.value.toFixed(2) : null)),
    vivo: () => ({ iman: !!LIVE.iman, frz: LIVE.frz ? LIVE.frz.gs : false, fm: Object.assign({}, LIVE.fm), solo: LIVE.solo, pos: F.map((f) => [+f.x.toFixed(2), +f.y.toFixed(2)]), cut: LIVE.cut, bajon: LIVE.bajon, pend: LIVE.bajonPend, up: LIVE.up, drop: LIVE.drop, hp: LHP ? Math.round(LHP.frequency.value) : 0, vol: F.map((f) => (f.au ? +(f.au.lastVol || 0).toFixed(2) : null)) }),
    fxv: () => FXV.length, vj: (on) => { window.__setVJ(on); return document.querySelector('.app').classList.contains('vj'); }, rec: () => ({ on: !!REC, listo: !!recBlob, bytes: window.__recBytes || 0, tipo: recBlob ? recBlob.type : (REC ? REC.mimeType : '') }),
    reglas: () => F.map((f) => (RU[f.id] ? RU[f.id].k : '')), pasos: (i) => stepsOf(F[i]), golpes: () => hits.map((h) => [h[0], h[1]]), nota: (i, pn) => notaRegla(F[i], pn), t: () => ctx.currentTime, st0: () => start,
    brain: () => Object.assign({ n: SU().n }, BR), suelo: setSuelo, du: () => DU.map((d) => ({ or: d.or, ch: d.ch, vol: d.vol, x: d.x, y: d.y, tg: d.tg, stay: d.stay, hold: d.hold, arr: d.arr })), dz: () => F.map((f) => (f.dz ? +f.dz.w.toFixed(2) : 0)), dzv: (i) => { const z = F[i].dz; return z ? { ch: z.act.map((p) => p.ch), todos: z.parts.map((p) => p.ch), al: z.al, me: z.me, ne: z.ne, so: z.so, lift: z.lift, bri: +z.bri.toFixed(2), spc: z.spc } : null; }, hits: () => hits.length, dfx: () => F.map((f) => (f.au ? f.au.dfx : null)), duSet: (i, x, y, ch, og) => { const d = DU[i]; d.x = x; d.y = y; d.hold = 99; if (ch) d.ch = ch; if (og) d.or = og; }, orgs: () => ORG.map((o) => o.k), orz: (i) => (F[i].dz ? F[i].dz.or.k : null), apat: (i) => acidPatN(F[i]).map((q) => (q ? q[0] : '.')).join(' '), bpat: (i) => PAT[bassPat(F[i])].map((q) => q[0] + ':' + q[2]).join(' '), duHandle: (i) => { const r = cv.getBoundingClientRect(), h = duHandle(DU[i]); return [h[0] + r.left, h[1] + r.top]; }, acid: (i) => F[i].au && F[i].au.last, steps: (i) => stepsOf(F[i]), dusteps: (i) => duSteps(F[i]), duPos: (i) => { const r = cv.getBoundingClientRect(), p = duPx(DU[i]); return [p[0] + r.left, p[1] + r.top]; }, mv: mvSemi, semi, reloj: () => ({ t: ctx ? ctx.currentTime - start : 0, bar: BR.bar, paso: gStep, hu: HU.length, wb: Object.keys(WB).length, esc: ESC.filter(Boolean).length }), en: (v) => { if (v !== undefined) EN = v; return EN; }, rec: () => ({ on: !!REC, listo: !!recBlob, bytes: window.__recBytes || 0, tipo: recBlob ? recBlob.type : '' }), tw: () => F.map((f) => !!f.tw), mvs: () => F.map((f) => (f.mv ? Math.round(Math.hypot(f.mv.vx, f.mv.vy)) : 0)), orb: () => ({ n: orbN, f: F.map((f) => (f.ob ? { sol: f.ob.s.split('_')[0], r: Math.round(f.ob.r) } : null)) }), mu: () => F.map((f) => (f.wk ? 'despertando' : f.mu ? 'duerme' : 'suena')), esc2: () => { escFoco(); return { llenas: ESC.map((s) => !!s), ahora: escNow, pend: escPend }; }, keys: () => Object.keys(cache),
    F: () => F.map((f) => ({ id: f.id, ty: f.ty, x: f.x, y: f.y, v: f.v, s: f.s, r: f.r, n: len(f), vol: +f.vol.toFixed(2), au: !!f.au })), handle: (i) => { const r = cv.getBoundingClientRect(), h = handle(F[i]); return [OX + h[0] * S + r.left, OY + h[1] * S + r.top]; }, sel: () => [...sel], add, fx: () => ({ todo: gfx, etapas: MFX.st ? MFX.st.length : 0, figuras: F.map((f) => (f.fx || '') + ':' + (f.au && f.au.st ? f.au.st.length : 0)) }), set: (i, o) => { Object.assign(F[i], o); after(); }, eaten: () => F.filter((f) => f.in).map((f) => { const r = cv.getBoundingClientRect(); return { ty: f.ty, bites: f.bites, x: (f.dx || 0) + r.left, y: (f.dy || 0) + r.top }; }), weave: () => Object.values(PR).filter((p) => p.w > 0).map((p) => p.a.ty + '+' + p.b.ty + ' ' + p.w.toFixed(2)), wv: () => Object.keys(WV).length,
    pos: (i) => { const r = cv.getBoundingClientRect(), p = px(F[i]); return [OX + p[0] * S + r.left, OY + p[1] * S + r.top]; }, mundo: () => ({ W: Math.round(W), H: Math.round(H), S: +S.toFixed(3), R: Math.round(R) }),
    area: () => { const r = cv.getBoundingClientRect(); return [r.left + OX + A.x * S, r.top + OY + A.y * S, A.w * S, A.h * S]; },
    pairs: () => Object.values(PR).map((p) => p.a.ty + '+' + p.b.ty + ' ' + p.k.toFixed(2) + ' ' + strInfo(p).mode), cables: () => Object.keys(CN).length, plucks: () => strQ.length, nodes: () => F.filter((f) => f.au).length,
    mem: () => ({ cache: Object.keys(cache).length, PL: Object.keys(PL).length, FP: Object.keys(FP).length, hits: hits.length }),
  };
  window.addEventListener('resize', () => { resize(); computeK(); modoCel(); modoEstudio(); });
  try { let lw = 0, lh = 0; new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (Math.abs(r.width - lw) > .5 || Math.abs(r.height - lh) > .5) { lw = r.width; lh = r.height; resize(); computeK(); } }).observe(cv); } catch (e) {} // el lienzo puede cambiar de tamaño después de cargar
  modoCel(); modoEstudio(); paintSnd(); resize(); computeK(); paintUI(); paintOrb(); requestAnimationFrame(frame);
})();
