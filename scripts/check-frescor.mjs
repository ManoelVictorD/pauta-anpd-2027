import { FONTE } from "../src/lib/pauta.js";
const hoje = new Date().toISOString().slice(0, 10);
console.log(`fonte registrada em ${FONTE.registradoEm}, validade ate ${FONTE.validadeAte}, hoje ${hoje}`);
if (hoje > FONTE.validadeAte) { console.error("FONTE VENCIDA: revisar a pauta na ANPD"); process.exit(1); }
console.log("frescor OK");
