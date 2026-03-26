
// @google/genai guidelines followed: Use GoogleGenAI, Type, and direct .text property.
import { GoogleGenAI, Type } from "@google/genai";
import { SelectionState, LearningSituation } from "./types";
import { CDA_DATA, COMPETENCES } from "./constants";

const KITS_COMPONENTS = {
  'Maleta audiovisual': "Kit complet de croma i il·luminació (softboxes, paraigües, teles), Cercle de llum LED, Micròfons (taula XLR, lavalier simple i doble sense fil, sense fil de mà), Taula de so USB de 12 canals, Amplificador d'auriculars, Gravadora d'àudio digital portàtil, Càmera de vídeo 4K, Càmera d'acció 4K, Caixa d'estudi fotogràfic, Trípodes i Estabilitzador de mà (Gimbal).",
  'conjunt de sensors i actuadors primària amb reptes': "Placa d'extensió micro:shield, Sensor d'humitat del terra, Pantalla OLED, Sensor de col·lisió o fi de cursa, Sensor infraroig (x3), Sensor PIR, Sensor de distància per ultrasons, Tira de 30 leds (1m), Motor amb roda (x2), Servomotor (x2).",
  'conjunt de sensors i actuadors secundària bàsic': "Sensor de llum, Sensor d'humitat del terra, Sensor de temperatura, Pantalla OLED, Sensor de col·lisi o fi de cursa, Sensor infraroig (x3), Sensor PIR, Sensor de distància per ultrasons, Tira de 30 LEDs (1m), Motor amb roda (x2), Servomotor (x2).",
  'conjunt de sensors i actuadors secundària avançat': "Sensor de so/micròfon, Giroscopi i acceleròmetre, Sensor CO2, Sensor d'humitat i temperatura, Sensor pressió baromètrica, LED blanc, LED groc, LED verd, LED vermell, LED RGB, Brunzidor, Relé, Bomba d'aigua, Receptor IR i comandament, Emissor IR, Polsador.",
  'Màquines maker': "Impressora 3D, Talladora làser, Màquina de tall de vinil, Brodadora."
};

const SENSORS_TECH_INFO: Record<string, string> = {
  // Primària & Comuns
  'Servomotor': "Voltatge: 4,8-6 V. Tipus de senyal: Digital/Analògic (PWM). Connexió: 3 pins (GVS: Terra-Voltatge-Senyal).",
  'Tira de 30 leds (1m)': "Voltatge: 5 V (o 3.0-3.3V segons versió). Tipus de senyal: Digital. Connexió: 3 pins (GVS). Protecció IP30.",
  'Motor amb roda': "Voltatge: 3-6 V (fins a 12V en secundària). Tipus de senyal: Digital. Connexió: Clavilla JST (per a micro:shield tallar o usar cables mascle-mascle).",
  'Sensor PIR': "Voltatge: 3,3-5 V (o 3.0-3.3V 100mA). Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Sensor de distància per ultrasons': "Voltatge: 5 V. Tipus de senyal: Digital/Analògic segons model. Connexió: 4 pins (VCC, Trig/Disparador, Echo/Receptor, Ground).",
  'Sensor de col·lisió o fi de cursa': "Voltatge: 3-12 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Sensor infraroig': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Sensor d\'humitat del terra': "Voltatge: 3,3-5 V. Tipus de senyal: Analògic. Connexió: 3 pins (GVS).",
  'Pantalla OLED': "Voltatge: 3-5 V. Tipus de senyal: I2C. Connexió: 4 pins al port I2C (GND, VCC, SCL, SDA).",
  'Placa d\'extensió micro:shield': "Bateria recarregable 2200 mAh 3,7 V. Connexions GVS 3,3V i 3,3V-5V, ports I2C, brunzidor i 4 leds Neopixel integrats.",
  
  // Secundària Bàsic (específics o variants)
  'Sensor de llum': "Voltatge: 5 V. Tipus de senyal: Analògic (TEMT6000). Connexió: 3 pins (GVS).",
  'Sensor de temperatura': "Voltatge: 5 V. Tipus de senyal: Analògic (LM35). Connexió: 3 pins (GVS).",
  'Tira de 30 LEDs (1m)': "Voltatge: 3.0-3.3V 100mA. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",

  // Secundària Avançat
  'Sensor de so/micròfon': "Voltatge: 5 V. Tipus de senyal: Analògic. Connexió: 3 pins (GVS).",
  'Giroscopi i acceleròmetre': "Voltatge: 3-5 V. Tipus de senyal: Analògic/I2C. Connexió: I2C (G-V-SDA-SCL).",
  'Sensor CO2': "Voltatge: 5 V. Tipus de senyal: Analògic/I2C (CCS811B). Connexió: I2C (G-V-SDA-SCL).",
  'Sensor d\'humitat i temperatura': "Voltatge: 5 V. Tipus de senyal: Analògic (DHT-11). Connexió: 3 pins (GVS).",
  'Sensor pressió baromètrica': "Voltatge: 5 V. Tipus de senyal: Analògic/I2C. Connexió: I2C (G-V-SDA-SCL).",
  'LED blanc': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'LED groc': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'LED verd': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'LED vermell': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'LED RGB': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 4 pins (Green-Red-Blue-Terra / G-R-B-V).",
  'Brunzidor': "Voltatge: 3.3-5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Relé': "Voltatge: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Bomba d\'aigua': "Voltatge: 3-5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Receptor IR i comandament': "Voltatge Receptor: 5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS). Comandament: Pila CR2025 3V.",
  'Emissor IR': "Voltatge: 5 V a 388 KhZ. Tipus de senyal: Digital. Connexió: 3 pins (GVS).",
  'Polsador': "Voltatge: 3.3-5 V. Tipus de senyal: Digital. Connexió: 3 pins (GVS)."
};

// Generate a learning situation using Gemini 3.1 Pro with retry logic
export const generateLearningSituation = async (state: SelectionState): Promise<LearningSituation> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });
  const cycleData = CDA_DATA[state.cycle];
  
  const selectedCriteriaTexts = state.selectedCriteriaIds
    .map(id => {
      const c = cycleData.criteria.find(crit => crit.id === id);
      return c ? `[ID: ${c.id}] ${c.description}` : null;
    })
    .filter((val): val is string => val !== null);
  
  const selectedCompTitles = state.selectedCompetenceIds
    .map(cid => COMPETENCES.find(c => c.id === cid)?.title)
    .filter(Boolean);

  const robotInfoParts: string[] = [];
  if (state.robots && state.robots.length > 0) {
    robotInfoParts.push(`Categories d'eines seleccionades: ${state.robots.join(', ')}.`);
    
    const allSelectedElements = Object.values(state.kitElements || {}).flat();

    Object.entries(state.kitElements || {}).forEach(([kitName, elements]) => {
      if (elements.length === 0) return;
      
      robotInfoParts.push(`Elements seleccionats de "${kitName}": ${elements.join(', ')}.`);
      
      // Add technical info for selected sensors
      const techDetails = elements
        .map(el => {
          const baseName = el.replace(/\s*\(x\d+\)$/, '');
          return baseName in SENSORS_TECH_INFO ? `${el}: ${SENSORS_TECH_INFO[baseName]}` : null;
        })
        .filter(Boolean)
        .join(" | ");
      
      if (techDetails) {
        robotInfoParts.push(`DETALLS TÈCNICS DELS COMPONENTS (${kitName}): ${techDetails}`);
      }
    });

    if (state.robots.includes('Maleta audiovisual') || allSelectedElements.some(e => e.toLowerCase().includes('maleta'))) {
      robotInfoParts.push("IMPORTANT: Com que es fa servir la Maleta Audiovisual, proposa programari gratuït per a l'edició: CapCut o OpenShot per a vídeo/croma, Audacity per a àudio, i OBS Studio per a gravació.");
    }
    
    const isFloorRobot = allSelectedElements.some(r => 
      r.toLowerCase().includes('bot') || 
      r.toLowerCase().includes('tale') || 
      r.toLowerCase().includes('cubetto') || 
      r.toLowerCase().includes('mouse')
    );
    
    const usesBlockProgramming = allSelectedElements.some(r => 
        !r.toLowerCase().includes('bot') && 
        !r.toLowerCase().includes('tale') && 
        !r.toLowerCase().includes('cubetto') &&
        !r.toLowerCase().includes('mouse') &&
        !r.toLowerCase().includes('programari') &&
        !r.toLowerCase().includes('maleta') &&
        !r.toLowerCase().includes('maker')
    );

    if (isFloorRobot) {
      robotInfoParts.push("Un dels robots és de terra: la programació s'ha de presentar mitjançant seqüenciació amb botons físics o targetes.");
    }
    if (usesBlockProgramming) {
      robotInfoParts.push("Es fa servir robòtica amb blocs (com Micro:bit, mBot, etc.): detalla els blocs mBlock/Scratch necessari.");
    }
  }
  const robotInfo = robotInfoParts.length > 0 ? `IMPORTANT: El projecte s'ha de centrar en les eines següents. ${robotInfoParts.join(" ")}` : "";

  const prompt = `
    ACTUA COM UN COORDINADOR PEDAGÒGIC EXPERT (ESTIL MENTORIA 4.0).
    Genera una Situació d'Aprenentatge (SdA) estructurada com un "REPTE" tecnològic real en CATALÀ.
    
    DADES DEL GRUP:
    - TÍTOL: ${state.title}
    - CICLE: ${state.cycle} (Promoció: ${state.birthYear})
    - SESSIONS TOTALS: ${state.sessions} sessions de ${state.sessionDuration} min.
    - COMPETÈNCIES CDA: ${selectedCompTitles.join(", ")}
    ${robotInfo}

    IMPORTANT: El nombre TOTAL d'activitats (sumant inicials, desenvolupament, síntesi i transferència) ha de ser EXACTAMENT ${state.sessions}. 
    Distribueix les sessions de manera lògica (ex: si són 2 sessions, potser una inicial i una de desenvolupament/síntesi).
    Les sessions han d'estar numerades seqüencialment de 1 a ${state.sessions} al camp 'sessio'.

    CRITERIS CDA SELECCIONATS:
    ${selectedCriteriaTexts.join("\n")}

    REGLA D'OR - LLENGUATGE INCLUSIU:
    Totes les teves respostes han de seguir estrictament els criteris de llenguatge no sexista en CATALÀ.

    REQUISIT CRUCIAL PER A "PROGRAMACIÓ":
    Si la sessió implica programació (especialment en CD5), has d'omplir l'objecte 'programacio' amb detall docent i pistes.

    REQUISIT DUA (Disseny Universal per a l'Aprenentatge):
    La SdA ha de ser inclusiva i flexible. Omple l'objecte 'dua' amb estratègies concretes basades en els 3 principis:
    - Motivació i compromís (Xarxes afectives - El PER QUÈ de l'aprenentatge).
    - Representació (Xarxes de reconeixement - El QUÈ de l'aprenentatge).
    - Acció i expressió (Xarxes estratègiques - El COM de l'aprenentatge).
    L'objectiu és detectar i minimitzar barreres, tenint en compte la variabilitat de tot l'alumnat (discapacitat, altes capacitats, etc.).

    GRAELLA D'AUTOAVALUACIÓ:
    Genera una graella d'autoavaluació per a l'alumnat (camp 'autoavaluacio'). 
    Ha de tenir uns 4-5 ítems clau relacionats amb el repte tecnològic i el treball en equip.
    Cada ítem ha de tenir 4 nivells de progressió (nivell1: Inicial, nivell2: En procés, nivell3: Assolit, nivell4: Excel·lent).

    FORMAT DE SORTIDA: JSON PUR segons l'esquema.
  `;

  const maxRetries = 3;
  let lastError: any = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          temperature: 1,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titol: { type: Type.STRING },
              descripcioContext: { type: Type.STRING },
              descripcioRepte: { type: Type.STRING },
              extensions: { type: Type.ARRAY, items: { type: Type.STRING } },
              materialsGlobals: { type: Type.ARRAY, items: { type: Type.STRING } },
              criterisAvaluacio: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    accio: { type: Type.STRING },
                    saber: { type: Type.STRING },
                    context: { type: Type.STRING }
                  },
                  required: ["id", "accio", "saber", "context"]
                }
              },
              activitats: {
                type: Type.OBJECT,
                properties: {
                  inicials: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { sessio: { type: Type.INTEGER }, titol: { type: Type.STRING }, descripcio: { type: Type.STRING }, pasAPas: { type: Type.ARRAY, items: { type: Type.STRING } }, eines: { type: Type.ARRAY, items: { type: Type.STRING } }, producte: { type: Type.STRING }, programacio: { type: Type.OBJECT, properties: { pistesAlumnat: { type: Type.STRING }, solucioDocent: { type: Type.STRING }, blocsPrincipals: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { categoria: { type: Type.STRING }, nom: { type: Type.STRING } }, required: ["categoria", "nom"] } } }, required: ["pistesAlumnat", "solucioDocent", "blocsPrincipals"] } }, required: ["sessio", "titol", "descripcio", "pasAPas", "eines", "producte"] } },
                  desenvolupament: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { sessio: { type: Type.INTEGER }, titol: { type: Type.STRING }, descripcio: { type: Type.STRING }, pasAPas: { type: Type.ARRAY, items: { type: Type.STRING } }, eines: { type: Type.ARRAY, items: { type: Type.STRING } }, producte: { type: Type.STRING }, programacio: { type: Type.OBJECT, properties: { pistesAlumnat: { type: Type.STRING }, solucioDocent: { type: Type.STRING }, blocsPrincipals: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { categoria: { type: Type.STRING }, nom: { type: Type.STRING } }, required: ["categoria", "nom"] } } }, required: ["pistesAlumnat", "solucioDocent", "blocsPrincipals"] } }, required: ["sessio", "titol", "descripcio", "pasAPas", "eines", "producte"] } },
                  sintesi: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { sessio: { type: Type.INTEGER }, titol: { type: Type.STRING }, descripcio: { type: Type.STRING }, pasAPas: { type: Type.ARRAY, items: { type: Type.STRING } }, eines: { type: Type.ARRAY, items: { type: Type.STRING } }, producte: { type: Type.STRING }, programacio: { type: Type.OBJECT, properties: { pistesAlumnat: { type: Type.STRING }, solucioDocent: { type: Type.STRING }, blocsPrincipals: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { categoria: { type: Type.STRING }, nom: { type: Type.STRING } }, required: ["categoria", "nom"] } } }, required: ["pistesAlumnat", "solucioDocent", "blocsPrincipals"] } }, required: ["sessio", "titol", "descripcio", "pasAPas", "eines", "producte"] } },
                  transferencia: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { sessio: { type: Type.INTEGER }, titol: { type: Type.STRING }, descripcio: { type: Type.STRING }, pasAPas: { type: Type.ARRAY, items: { type: Type.STRING } }, eines: { type: Type.ARRAY, items: { type: Type.STRING } }, producte: { type: Type.STRING }, programacio: { type: Type.OBJECT, properties: { pistesAlumnat: { type: Type.STRING }, solucioDocent: { type: Type.STRING }, blocsPrincipals: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { categoria: { type: Type.STRING }, nom: { type: Type.STRING } }, required: ["categoria", "nom"] } } }, required: ["pistesAlumnat", "solucioDocent", "blocsPrincipals"] } }, required: ["sessio", "titol", "descripcio", "pasAPas", "eines", "producte"] } }
                },
                required: ["inicials", "desenvolupament", "sintesi", "transferencia"]
              },
              dua: {
                type: Type.OBJECT,
                properties: {
                  motivacio: { type: Type.ARRAY, items: { type: Type.STRING } },
                  representacio: { type: Type.ARRAY, items: { type: Type.STRING } },
                  accioExpressio: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["motivacio", "representacio", "accioExpressio"]
              },
              autoavaluacio: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    nivell1: { type: Type.STRING },
                    nivell2: { type: Type.STRING },
                    nivell3: { type: Type.STRING },
                    nivell4: { type: Type.STRING }
                  },
                  required: ["item", "nivell1", "nivell2", "nivell3", "nivell4"]
                }
              }
            },
            required: ["titol", "descripcioContext", "descripcioRepte", "activitats", "criterisAvaluacio", "materialsGlobals", "dua", "autoavaluacio"]
          }
        }
      });

      const jsonText = response.text;
      if (!jsonText) throw new Error("No text content returned from API.");
      return JSON.parse(jsonText.trim()) as LearningSituation;
    } catch (error: any) {
      lastError = error;
      // If it's a 503 (Service Unavailable) or 429 (Too Many Requests), we retry
      if ((error.status === 'UNAVAILABLE' || error.code === 503 || error.code === 429) && attempt < maxRetries) {
        console.warn(`Gemini ocupat (intent ${attempt + 1}). Reintentant en uns segons...`);
        await new Promise(resolve => setTimeout(resolve, 3000 * (attempt + 1)));
        continue;
      }
      console.error("Error Gemini:", error);
      throw error;
    }
  }
  throw lastError;
};
