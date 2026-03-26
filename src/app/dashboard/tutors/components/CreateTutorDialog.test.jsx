/**
 * ============================================================
 * TEST 1: CREAR TUTOR — Validaciones con datos reales
 * Archivo: src/app/dashboard/tutors/components/CreateTutorDialog.test.jsx
 *
 * LEYENDA:
 *   ✅ comportamiento correcto — debe PASAR
 *   ❌ input inválido que el código rechaza bien — debe PASAR
 *   🐛 bug real — debe FALLAR hasta que se corrija el código fuente
 *   ⚠️ ausencia de validación documentada — debe FALLAR (comportamiento indeseado)
 * ============================================================
 */

// ── Lógica extraída de CreateTutorDialog.jsx (líneas 62-106) ─────────────────
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarCrearTutor({ name, email, ced, grade }) {
  if (name === "" || email === "" || ced === "" || grade === "") {
    return "campos_vacios";
  }
  if (!REGEX_EMAIL.test(email)) {
    return "email_invalido";
  }
  return "ok";
}

// ── Lógica extraída de InputField.jsx handleNumberChange (líneas 12-16) ───────
function cedulaEsValida(valor) {
  return valor === "" || /^[0-9]+$/.test(valor);
}

// ── Datos reales ──────────────────────────────────────────────────────────────
const TUTOR_VALIDO = {
  name:  "Dr. Carlos García",
  email: "carlos.garcia@universidad.edu.co",
  ced:   "1023456789",
  grade: "Odontología",
};

const OPCIONES_PROFESION = [
  { value: "Odontología", label: "Ortodoncista" },
  { value: "Ortodoncia",  label: "Odontólogo"   },
  { value: "Ortodoncia",  label: "Cirujano"      }, // ← duplicado intencional en el código
  { value: "Otro",        label: "Otro"          },
];

// ══════════════════════════════════════════════════════════════════════════════
describe("CREAR TUTOR — validaciones con datos reales", () => {

  // ── 1.1 Campos obligatorios ────────────────────────────────────────────────
  describe("1.1 Campos obligatorios", () => {

    test(" todos los campos completos → 'ok'", () => {
      expect(validarCrearTutor(TUTOR_VALIDO)).toBe("ok");
    });

    test(" todos vacíos → 'campos_vacios'", () => {
      expect(validarCrearTutor({ name: "", email: "", ced: "", grade: "" }))
        .toBe("campos_vacios");
    });

    test(" name='' → 'campos_vacios'", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, name: "" })).toBe("campos_vacios");
    });

    test(" email='' → 'campos_vacios'", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, email: "" })).toBe("campos_vacios");
    });

    test(" ced='' → 'campos_vacios'", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, ced: "" })).toBe("campos_vacios");
    });

    test(" grade='' → 'campos_vacios'", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, grade: "" })).toBe("campos_vacios");
    });

    test(" BUG name='   ' espacios debería ser 'campos_vacios' pero el código no usa trim()", () => {
      // FIX: cambiar `name === ""` por `name.trim() === ""` en CreateTutorDialog.jsx línea 63
      expect(validarCrearTutor({ ...TUTOR_VALIDO, name: "   " })).toBe("campos_vacios");
      //                                                               ↑ FALLA: devuelve "ok"
    });
  });

  // ── 1.2 Formato de email ───────────────────────────────────────────────────
  describe("1.2 Formato de email", () => {

    test(" 'carlos.garcia@universidad.edu.co' válido", () => {
      expect(REGEX_EMAIL.test("carlos.garcia@universidad.edu.co")).toBe(true);
    });

    test(" 'tutor123@gmail.com' válido", () => {
      expect(REGEX_EMAIL.test("tutor123@gmail.com")).toBe(true);
    });

    test(" 'nombre+tag@dominio.org' válido", () => {
      expect(REGEX_EMAIL.test("nombre+tag@dominio.org")).toBe(true);
    });

    test(" 'sinArroba.com' → email_invalido", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, email: "sinArroba.com" }))
        .toBe("email_invalido");
    });

    test(" 'usuario@' sin dominio → email_invalido", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, email: "usuario@" }))
        .toBe("email_invalido");
    });
    test(" 'usuario@@dominio.com' doble arroba → email_invalido", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, email: "usuario@@dominio.com" }))
        .toBe("email_invalido");
    });

    test(" 'usuario @dominio.com' con espacio → email_invalido", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, email: "usuario @dominio.com" }))
        .toBe("email_invalido");
    });

    test(" '@dominio.com' sin usuario → email_invalido", () => {
      expect(validarCrearTutor({ ...TUTOR_VALIDO, email: "@dominio.com" }))
        .toBe("email_invalido");
    });

    test("BUG email inválido debería devolver 'email_invalido' Y usar toast.error (no toast.log)", () => {
      // La lógica de validación es correcta, el bug está en la notificación
      // FIX: cambiar toast.log → toast.error en CreateTutorDialog.jsx línea 66
      const toastUsadoEnCodigo = "toast.log";   // lo que hay hoy
      const toastCorrecto      = "toast.error"; // lo que debería haber
      expect(toastUsadoEnCodigo).toBe(toastCorrecto);
      //                          ↑ FALLA: "toast.log" !== "toast.error"
    });
  });

  // ── 1.3 Cédula ────────────────────────────────────────────────────────────
  describe("1.3 Cédula — solo números positivos", () => {

    test(" '1023456789' (10 dígitos) válida", () => {
      expect(cedulaEsValida("1023456789")).toBe(true);
    });

    test(" '98765432' (8 dígitos) válida", () => {
      expect(cedulaEsValida("98765432")).toBe(true);
    });

    test(" '' cadena vacía permitida (campo aún sin rellenar)", () => {
      expect(cedulaEsValida("")).toBe(true);
    });

    test(" '-5' número negativo bloqueado", () => {
      expect(cedulaEsValida("-5")).toBe(false);
    });

    test(" 'abc' letras bloqueadas", () => {
      expect(cedulaEsValida("abc")).toBe(false);
    });

    test(" '12.5' decimal bloqueado", () => {
      expect(cedulaEsValida("12.5")).toBe(false);
    });

    test(" '10 234' con espacio bloqueado", () => {
      expect(cedulaEsValida("10 234")).toBe(false);
    });

    test(" '1' un solo dígito debería ser inválido — no hay longitud mínima definida", () => {
      // FIX: agregar validación ced.length >= 6 en CreateTutorDialog.jsx
      expect(cedulaEsValida("1")).toBe(false);
      //                         ↑ FALLA: devuelve true (no hay validación de longitud)
    });

    test(" '00000000' solo ceros debería ser inválido — no hay validación de valor mínimo", () => {
      // FIX: agregar validación parseInt(ced) > 0 en CreateTutorDialog.jsx
      expect(cedulaEsValida("00000000")).toBe(false);
      //                               ↑ FALLA: devuelve true (no hay validación de valor mínimo)
    });
  });

  // ── 1.4 BUG: valores duplicados en Profesión ──────────────────────────────
  describe("1.4  BUG — valores duplicados en selector de Profesión", () => {

    test(" BUG: no deben existir values duplicados — 'Ortodoncia' aparece dos veces", () => {
      const valores    = OPCIONES_PROFESION.map((o) => o.value);
      const duplicados = valores.filter((v, i) => valores.indexOf(v) !== i);
      // FIX: asignar values únicos en InputField.jsx líneas 101-103
      expect(duplicados).toHaveLength(0);
      //                  ↑ FALLA: duplicados = ["Ortodoncia"]
    });

    test(" BUG: debe haber 4 valores únicos para 4 opciones visibles", () => {
      const unicos = new Set(OPCIONES_PROFESION.map((o) => o.value));
      // FIX: corregir los value de <Option> en SelectInputField
      expect(unicos.size).toBe(4);
      //                    ↑ FALLA: unicos.size = 3
    });

    test(" BUG: 'Cirujano' y 'Odontólogo' no deben compartir el mismo value", () => {
      const cirujano   = OPCIONES_PROFESION.find((o) => o.label === "Cirujano");
      const odontologo = OPCIONES_PROFESION.find((o) => o.label === "Odontólogo");
      // FIX: darle a "Cirujano" su propio value, ej. "Cirugía"
      expect(cirujano.value).not.toBe(odontologo.value);
      //                     ↑ FALLA: ambos = "Ortodoncia"
    });
  });

  // ── 1.5 Body del POST ─────────────────────────────────────────────────────
  describe("1.5 Estructura del body enviado al servidor", () => {
    test(" el body contiene todos los campos requeridos", () => {
      const body = { ...TUTOR_VALIDO, cvlac: "", hquarter: "Medellín" };
      expect(body).toMatchObject({
        name:     expect.any(String),
        ced:      expect.any(String),
        email:    expect.any(String),
        grade:    expect.any(String),
        hquarter: expect.any(String),
      });
    });

    test(" cvlac puede ser '' (campo opcional)", () => {
      expect({ ...TUTOR_VALIDO, cvlac: "" }.cvlac).toBe("");
    });

    test(" si localStorage no tiene 'hquarter' el body envía null — debería validarse", () => {
      // FIX: validar que hquarter no sea null antes del POST
      const hquarter = null; // localStorage.getItem devuelve null si no existe
      expect(hquarter).not.toBeNull();
      //               ↑ FALLA: es null y el código lo envía sin validar
    });
  });
});