
// ── Lógica extraída de UploadDocuments.jsx ────────────────────────────────────
const BASE_URL = "https://optima-backend-alejo.onrender.com";

function resolverURLUpload(code) {
  return `${BASE_URL}/uploadDocument/${code}`;
}

function calcularAval(avalChecked) {
  return avalChecked === true ? 2 : 1;
}

function archivoAdjunto(selectedFile) {
  return selectedFile !== null && selectedFile.length > 0;
}

function construirFormData(archivos, avalChecked) {
  if (!archivoAdjunto(archivos)) throw new Error("Debes Adjuntar un Archivo");
  const formData = new FormData();
  formData.append("aval", calcularAval(avalChecked));
  for (let i = 0; i < archivos.length; i++) {
    formData.append(i, archivos[i]);
  }
  return formData;
}

// Validación de tipo que NO existe en el código pero debería existir
const TIPOS_PERMITIDOS = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];
function tipoEsPermitido(file) {
  return TIPOS_PERMITIDOS.includes(file.type);
}

// ── Datos reales ──────────────────────────────────────────────────────────────
const PROYECTO_CODES = ["PRY-2024-001", "PRY-2024-015", "SEMILLERO-003"];

const ARCHIVO_PDF   = new File(["data"], "informe_avance.pdf",  { type: "application/pdf" });
const ARCHIVO_DOCX  = new File(["data"], "acta_reunion.docx",   { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
const ARCHIVO_IMG   = new File(["data"], "foto_evidencia.jpg",  { type: "image/jpeg" });
const ARCHIVO_EXE   = new File(["data"], "instalador.exe",      { type: "application/x-msdownload" });
const ARCHIVO_JS    = new File(["data"], "script.js",           { type: "text/javascript" });

function crearFileList(...archivos) {
  return { length: archivos.length, ...archivos };
}

// ══════════════════════════════════════════════════════════════════════════════
describe("CARGAR ARCHIVOS AL PROYECTO — validaciones con datos reales", () => {

  // ── 5.1 URL del POST ──────────────────────────────────────────────────────
  describe("5.1 Construcción de URL del POST", () => {

    test(" URL para 'PRY-2024-001' es correcta", () => {
      expect(resolverURLUpload("PRY-2024-001"))
        .toBe(`${BASE_URL}/uploadDocument/PRY-2024-001`);
    });

    test(" URL para 'SEMILLERO-003' es correcta", () => {
      expect(resolverURLUpload("SEMILLERO-003"))
        .toBe(`${BASE_URL}/uploadDocument/SEMILLERO-003`);
    });

    test(" la URL siempre contiene '/uploadDocument/'", () => {
      PROYECTO_CODES.forEach((code) => {
        expect(resolverURLUpload(code)).toContain("/uploadDocument/");
      });
    });

    test(" la URL termina con el código del proyecto", () => {
      PROYECTO_CODES.forEach((code) => {
        expect(resolverURLUpload(code)).toMatch(new RegExp(`${code}$`));
      });
    });
  });

  // ── 5.2 Validación de archivo adjunto ─────────────────────────────────────
  describe("5.2 Validación — archivo adjunto", () => {

    test(" selectedFile=null → no hay archivo", () => {
      expect(archivoAdjunto(null)).toBe(false);
    });

    test(" FileList vacía (length=0) → no hay archivo", () => {
      expect(archivoAdjunto({ length: 0 })).toBe(false);
    });

    test(" FileList con un archivo → hay archivo", () => {
      expect(archivoAdjunto(crearFileList(ARCHIVO_PDF))).toBe(true);
    });

    test("FileList con múltiples archivos → hay archivo", () => {
      expect(archivoAdjunto(crearFileList(ARCHIVO_PDF, ARCHIVO_DOCX))).toBe(true);
    });

    test(" sin archivo → construirFormData lanza 'Debes Adjuntar un Archivo'", () => {
      expect(() => construirFormData(null, false)).toThrow("Debes Adjuntar un Archivo");
    });

    test(" FileList vacía → construirFormData lanza error", () => {
      expect(() => construirFormData({ length: 0 }, false)).toThrow("Debes Adjuntar un Archivo");
    });
  });

  // ── 5.3 Lógica del campo aval ─────────────────────────────────────────────
  describe("5.3 Cálculo del valor de aval", () => {

    test(" avalChecked=false → aval=1", () => {
      expect(calcularAval(false)).toBe(1);
    });

    test(" avalChecked=true → aval=2", () => {
      expect(calcularAval(true)).toBe(2);
    });

    test(" FormData envía aval='1' sin switch activado", () => {
      const fd = construirFormData(crearFileList(ARCHIVO_PDF), false);
      expect(fd.get("aval")).toBe("1");
    });

    test(" FormData envía aval='2' con switch activado", () => {
      const fd = construirFormData(crearFileList(ARCHIVO_PDF), true);
      expect(fd.get("aval")).toBe("2");
    });
  });

  // ── 5.4 FormData con múltiples archivos ───────────────────────────────────
  describe("5.4 FormData con múltiples archivos", () => {

    test(" un archivo → clave '0' con el archivo correcto", () => {
      const fd = construirFormData(crearFileList(ARCHIVO_PDF), false);
      expect(fd.get("0").name).toBe("informe_avance.pdf");
    });

    test(" dos archivos → claves '0' y '1' correctas", () => {
      const fd = construirFormData(crearFileList(ARCHIVO_PDF, ARCHIVO_DOCX), false);
      expect(fd.get("0").name).toBe("informe_avance.pdf");
      expect(fd.get("1").name).toBe("acta_reunion.docx");
    });

    test(" tres archivos → claves '0', '1' y '2' correctas", () => {
      const fd = construirFormData(crearFileList(ARCHIVO_PDF, ARCHIVO_DOCX, ARCHIVO_IMG), false);
      expect(fd.get("0").name).toBe("informe_avance.pdf");
      expect(fd.get("1").name).toBe("acta_reunion.docx");
      expect(fd.get("2").name).toBe("foto_evidencia.jpg");
    });
  });

  // ── 5.5 BUG: sin validación de tipo de archivo ───────────────────────────
  describe("5.5  BUG — sin validación de tipo de archivo", () => {

    test(" BUG: accept='' debería ser una lista blanca de tipos permitidos", () => {
      // FIX: cambiar accept="" por accept=".pdf,.doc,.docx,.jpg,.png" en InputUploadFiles.jsx
      const acceptActual   = "";
      const acceptCorrecto = ".pdf,.doc,.docx,.jpg,.png";
      expect(acceptActual).toBe(acceptCorrecto);
      //                    ↑ FALLA: acceptActual = ""
    });

    test(" BUG: un .exe no debería pasar la validación de tipo", () => {
      // FIX: agregar validación tipoEsPermitido() en handleUpload() antes del POST
      expect(tipoEsPermitido(ARCHIVO_EXE)).toBe(true);
      //                                   ↑ FALLA: .exe no está en TIPOS_PERMITIDOS
    });

    test(" BUG: un .js no debería pasar la validación de tipo", () => {
      // FIX: misma corrección que el anterior
      expect(tipoEsPermitido(ARCHIVO_JS)).toBe(true);
      //                                  ↑ FALLA: .js no está en TIPOS_PERMITIDOS
    });

    test(" PDF sí es un tipo permitido", () => {
      expect(tipoEsPermitido(ARCHIVO_PDF)).toBe(true);
    });

    test(" DOCX sí es un tipo permitido", () => {
      expect(tipoEsPermitido(ARCHIVO_DOCX)).toBe(true);
    });

    test(" JPG sí es un tipo permitido", () => {
      expect(tipoEsPermitido(ARCHIVO_IMG)).toBe(true);
    });
  });
});