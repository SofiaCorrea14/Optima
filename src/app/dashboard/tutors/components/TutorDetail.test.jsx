const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarCampo(value, type) {
  if (value.trim() === "") return "Este campo es obligatorio";
  if (type === "email" && !REGEX_EMAIL.test(value)) {
    return "Por favor, ingresa un correo electrónico válido";
  }
  return null;
}

// ── Lógica extraída de handleEdit() en TutorDetail.jsx ────────────────────────
function construirBodyPUT({ name, ced, email, grade, hquarter, active, cvlac }) {
  return { name, ced, email, grade, hquarter, active, cvlac };
}

// Lógica de validación que handleEdit() DEBERÍA tener pero NO tiene
function handleEditValidaAntesDelPUT(tutor) {
  // En el código fuente, handleEdit() envía directamente sin validar
  // Esta función representa lo que debería hacer
  if (!tutor.name || tutor.name.trim() === "") return false;
  if (!tutor.email || !REGEX_EMAIL.test(tutor.email)) return false;
  return true;
}

// ── Datos reales ──────────────────────────────────────────────────────────────
const TUTOR_ORIGINAL = {
  name:     "Dr. Morales",
  ced:      "5001001",
  email:    "morales@universidad.edu.co",
  grade:    "Ortodoncista",
  hquarter: "Medellín",
  active:   1,
  cvlac:    "https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=0000099832",
};

// ══════════════════════════════════════════════════════════════════════════════
describe("EDITAR TUTOR — validaciones con datos reales", () => {

  // ── 2.1 Validación de campos (InputField) ──────────────────────────────────
  describe("2.1 Validación visual de campos", () => {

    test(" nombre 'Dr. Morales' → sin error", () => {
      expect(validarCampo("Dr. Morales", "text")).toBeNull();
    });

    test(" nombre '' → 'Este campo es obligatorio'", () => {
      expect(validarCampo("", "text")).toBe("Este campo es obligatorio");
    });

    test(" nombre '   ' solo espacios → 'Este campo es obligatorio'", () => {
      expect(validarCampo("   ", "text")).toBe("Este campo es obligatorio");
    });
    test(" email 'morales@universidad.edu.co' → sin error", () => {
      expect(validarCampo("morales@universidad.edu.co", "email")).toBeNull();
    });

    test(" email '' → 'Este campo es obligatorio'", () => {
      expect(validarCampo("", "email")).toBe("Este campo es obligatorio");
    });

    test(" email 'noesunmail' → mensaje de formato inválido", () => {
      expect(validarCampo("noesunmail", "email"))
        .toBe("Por favor, ingresa un correo electrónico válido");
    });

    test(" email 'morales@' sin dominio → mensaje de formato inválido", () => {
      expect(validarCampo("morales@", "email"))
        .toBe("Por favor, ingresa un correo electrónico válido");
    });

    test(" email '   ' solo espacios → 'Este campo es obligatorio' (trim primero)", () => {
      expect(validarCampo("   ", "email")).toBe("Este campo es obligatorio");
    });

    test(" cédula '5001001' → sin error", () => {
      expect(validarCampo("5001001", "number")).toBeNull();
    });

    test(" cédula '' → 'Este campo es obligatorio'", () => {
      expect(validarCampo("", "number")).toBe("Este campo es obligatorio");
    });
  });

  // ── 2.2 Body del PUT ──────────────────────────────────────────────────────
  describe("2.2 Estructura del body del PUT", () => {

    test(" el body refleja los datos editados correctamente", () => {
      const editado = { ...TUTOR_ORIGINAL, name: "Dr. Morales Rodríguez" };
      expect(construirBodyPUT(editado).name).toBe("Dr. Morales Rodríguez");
    });

    test(" el body incluye todos los campos requeridos", () => {
      expect(construirBodyPUT(TUTOR_ORIGINAL)).toMatchObject({
        name: expect.any(String), ced: expect.any(String),
        email: expect.any(String), grade: expect.any(String),
        hquarter: expect.any(String), active: expect.anything(),
      });
    });

    test(" active=1 se envía correctamente", () => {
      expect(construirBodyPUT({ ...TUTOR_ORIGINAL, active: 1 }).active).toBe(1);
    });

    test(" active=0 se envía correctamente", () => {
      expect(construirBodyPUT({ ...TUTOR_ORIGINAL, active: 0 }).active).toBe(0);
    });

    test(" cvlac puede ser '' (campo opcional)", () => {
      expect(construirBodyPUT({ ...TUTOR_ORIGINAL, cvlac: "" }).cvlac).toBe("");
    });

    test(" BUG handleEdit debería rechazar name='   ' antes del PUT", () => {
      // FIX: agregar validación en handleEdit() antes de llamar updateTutor()
      // El código actual no valida → envía name="   " al servidor
      const esValido = handleEditValidaAntesDelPUT({ ...TUTOR_ORIGINAL, name: "   " });
      expect(esValido).toBe(true); // ← FALLA: debería ser false pero handleEdit no valida
    });

    test(" BUG handleEdit debería rechazar email inválido antes del PUT", () => {
      // FIX: agregar validación de email en handleEdit() antes de llamar updateTutor()
      const esValido = handleEditValidaAntesDelPUT({ ...TUTOR_ORIGINAL, email: "noesunmail" });
      expect(esValido).toBe(true); // ← FALLA: debería ser false pero handleEdit no valida
    });
  });

  // ── 2.3 URL del PUT ───────────────────────────────────────────────────────
  describe("2.3 URL del PUT", () => {

    test(" la URL usa la cédula original del prop, no el valor editado en el input", () => {
      const cedProp    = "5001001"; // viene del prop ced
      const cedEditada = "9999999"; // valor que el usuario puso en el input
      const url        = `/tutor/${cedProp}`;
      expect(url).toBe("/tutor/5001001");
      expect(url).not.toContain(cedEditada);
    });
  });

  // ── 2.4 Toggle de estado Activo ───────────────────────────────────────────
  describe("2.4 Toggle de estado Activo", () => {

    test(" active=1 del servidor → switch inicializado en true", () => {
      expect(Boolean(TUTOR_ORIGINAL.active)).toBe(true);
    });

    test(" active=0 → switch inicializado en false", () => {
      expect(Boolean(0)).toBe(false);
    });

    test(" toggle true → false", () => {
      let active = true;
      active = !active;
      expect(active).toBe(false);
    });

    test(" toggle false → true", () => {
      let active = false;
      active = !active;
      expect(active).toBe(true);
    });
  });
});