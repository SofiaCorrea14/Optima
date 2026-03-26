// ── Lógica extraída de UploadUsersExcel.jsx ───────────────────────────────────
const BASE_URL = "https://optima-backend-alejo.onrender.com";

function resolverURLExcel(userType) {
  if (userType === "estudiantes") return `${BASE_URL}/studentExcel`;
  if (userType === "tutores")     return `${BASE_URL}/tutorExcel`;
  return null;
}

function resolverPlantilla(userType) {
  if (userType === "estudiantes") return "/templates/templateStudent.xlsx";
  if (userType === "tutores")     return "/templates/templateTutor.xlsx";
  return null;
}

function construirFormData(archivo) {
  if (!archivo) throw new TypeError("No se adjuntó ningún archivo");
  const formData = new FormData();
  formData.append("excel", archivo);
  return formData;
}

// Validación de tipo que NO existe en el código pero debería existir
function archivoEsExcel(file) {
  const tiposValidos = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  return tiposValidos.includes(file.type);
}

// Validación de tamaño que NO existe en el código pero debería existir
const LIMITE_BYTES = 5 * 1024 * 1024; // 5 MB
function archivoDentroDelLimite(file) {
  return file.size <= LIMITE_BYTES;
}

// ── Datos reales ──────────────────────────────────────────────────────────────
const EXCEL_VALIDO = new File(
  ["col1,col2\nTutor1,tutor1@mail.com"],
  "tutores_2024_1.xlsx",
  { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }
);
const ARCHIVO_PDF   = new File(["data"], "documento.pdf",  { type: "application/pdf" });
const ARCHIVO_EXE   = new File(["data"], "virus.exe",      { type: "application/x-msdownload" });
const ARCHIVO_GRANDE = new File(
  [new ArrayBuffer(11 * 1024 * 1024)],
  "masivo.xlsx",
  { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }
);

// ══════════════════════════════════════════════════════════════════════════════
describe("CARGAR TUTORES POR EXCEL — validaciones con datos reales", () => {

  // ── 4.1 URL y plantilla ───────────────────────────────────────────────────
  describe("4.1 URL y plantilla según userType", () => {

    test("userType='tutores' → URL termina en /tutorExcel", () => {
      expect(resolverURLExcel("tutores")).toBe(`${BASE_URL}/tutorExcel`);
    });

    test("userType='estudiantes' → URL termina en /studentExcel", () => {
      expect(resolverURLExcel("estudiantes")).toBe(`${BASE_URL}/studentExcel`);
    });

    test("plantilla tutores → '/templates/templateTutor.xlsx'", () => {
      expect(resolverPlantilla("tutores")).toBe("/templates/templateTutor.xlsx");
    });

    test("plantilla estudiantes → '/templates/templateStudent.xlsx'", () => {
      expect(resolverPlantilla("estudiantes")).toBe("/templates/templateStudent.xlsx");
    });

    test(" userType desconocido debería lanzar error — actualmente devuelve null sin avisar", () => {
      // FIX: lanzar un error o mostrar toast si userType no es válido
      expect(resolverURLExcel("profesores")).not.toBeNull();
      //                                     ↑ FALLA: devuelve null silenciosamente
    });
  });

  // ── 4.2 Validación de archivo ─────────────────────────────────────────────
  describe("4.2 Validación del archivo", () => {

    test(" archivo=null → lanza TypeError", () => {
      expect(() => construirFormData(null)).toThrow(TypeError);
    });

    test(" archivo=undefined → lanza TypeError", () => {
      expect(() => construirFormData(undefined)).toThrow(TypeError);
    });

    test(" Excel válido → no lanza excepción", () => {
      expect(() => construirFormData(EXCEL_VALIDO)).not.toThrow();
    });

    test(" FormData contiene clave 'excel' con el archivo correcto", () => {
      const fd = construirFormData(EXCEL_VALIDO);
      expect(fd.get("excel").name).toBe("tutores_2024_1.xlsx");
    });
  });

  // ── 4.3 BUGs: sin validación de tipo ni tamaño ────────────────────────────
  describe("4.3  BUGs — sin validación de tipo ni tamaño", () => {

    test(" BUG: un PDF no es Excel — el código debería rechazarlo antes del POST", () => {
      // FIX: agregar if (!archivoEsExcel(selectedFile[0])) toast.error(...)
      expect(archivoEsExcel(ARCHIVO_PDF)).toBe(true);
      //                                  ↑ FALLA: es false — no es un Excel válido
    });

    test(" BUG: un .exe no es Excel — el código debería rechazarlo antes del POST", () => {
      // FIX: validar tipo MIME en handleUpload() antes de llamar axios.post()
      expect(archivoEsExcel(ARCHIVO_EXE)).toBe(true);
      //                                  ↑ FALLA: es false — no es un Excel válido
    });

    test(" BUG: archivo de 11 MB debería ser rechazado — no hay límite de tamaño", () => {
      // FIX: agregar validación de tamaño en handleUpload(): file.size <= 5MB
      expect(archivoDentroDelLimite(ARCHIVO_GRANDE)).toBe(true);
      //                                              ↑ FALLA: 11MB > 5MB
    });

    test("el Excel válido sí pasa validación de tipo", () => {
      expect(archivoEsExcel(EXCEL_VALIDO)).toBe(true);
    });

    test(" el Excel válido sí está dentro del límite de tamaño", () => {
      expect(archivoDentroDelLimite(EXCEL_VALIDO)).toBe(true);
    });
  });
});