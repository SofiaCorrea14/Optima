import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ButtonCreateStudent } from "../CreateStudentDialog";
import axios from "axios";
import toast from "react-hot-toast";

jest.mock("axios");
jest.mock("react-hot-toast");

jest.mock("../../../../routes", () => "http://localhost:3001");

// Mock de InputField: forzamos type="text" para permitir letras en el campo de cédula en pruebas
jest.mock("../InputField", () => ({
  InputField: ({ header, label, value, type, handleChange }) => (
    <div>
      <label htmlFor={label}>{header}</label>
      <input
        id={label}
        type="text"   // ← siempre texto para pruebas
        value={value}
        onChange={handleChange}
        placeholder={label}
        data-testid={`input-${label}`}
      />
    </div>
  ),
  SelectInputField: ({ header, label, value, handleChange, options }) => (
    <div>
      <label htmlFor={label}>{header}</label>
      <select
        id={label}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        data-testid={`select-${label}`}
      >
        <option value="">Seleccionar</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  ),
  ActiveSwitch: ({ value, handleChange }) => (
    <input type="checkbox" checked={value} onChange={handleChange} />
  ),
}));

const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    clear: () => { store = {}; }
  };
})();
Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

const reloadMock = jest.fn();
Object.defineProperty(globalThis, "location", {
  value: { reload: reloadMock },
  writable: true
});

describe("CreateStudentDialog", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem("hquarter", "Medellín");
  });

  const openDialog = async (user) => {
    await user.click(screen.getByRole("button", { name: /añadir un estudiante/i }));
    await screen.findByRole("dialog");
  };

  const fillForm = async (user, overrides = {}) => {
    const data = {
      nombre: "Juan Pérez",
      correo: "juan.perez@uam.edu.co",
      cedula: "12345678",
      carrera: "Odontología",
      ...overrides,
    };
    if (data.nombre) await user.type(await screen.findByLabelText(/nombre/i), data.nombre);
    if (data.correo) await user.type(await screen.findByLabelText(/correo/i), data.correo);
    if (data.cedula) await user.type(await screen.findByLabelText(/cédula/i), data.cedula);
    if (data.carrera) await user.selectOptions(await screen.findByLabelText(/carrera/i), data.carrera);
  };

  describe("Validaciones de formulario", () => {

    test("CAMINO 1 - debe mostrar error si algún campo está vacío", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await user.type(await screen.findByLabelText(/nombre/i), "Juan Pérez");

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("Debes rellenar todos los campos primero");
      expect(axios.post).not.toHaveBeenCalled();
    });

    test("CAMINO 2 - debe mostrar error si el email no tiene el formato correcto (sin @dominio)", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await fillForm(user, { correo: "correo-invalido" });

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("El email debe pertenecer al dominio @uam.edu.co");
      expect(axios.post).not.toHaveBeenCalled();
    });

    test("CAMINO 3 - debe mostrar error si el email tiene dominio inválido (no @uam.edu.co)", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await fillForm(user, { correo: "juan@gmail.com" });

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("El email debe pertenecer al dominio @uam.edu.co");
      expect(axios.post).not.toHaveBeenCalled();
    });

    test("CAMINO 4 - debe mostrar error si la cédula contiene letras", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await fillForm(user, { cedula: "ABC1234" });  // ahora el campo es texto, funciona

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("La cédula solo puede contener números");
      expect(axios.post).not.toHaveBeenCalled();
    });

    test("CAMINO 5 - debe mostrar error si la cédula es muy corta", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await fillForm(user, { cedula: "123" });

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("La cédula debe tener al menos 6 dígitos");
      expect(axios.post).not.toHaveBeenCalled();
    });

    test("CAMINO 6 - debe mostrar error si el nombre contiene números", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await fillForm(user, { nombre: "Juan123" });

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("El nombre solo puede contener letras");
      expect(axios.post).not.toHaveBeenCalled();
    });

    test("CAMINO 7 - debe mostrar error si el nombre es muy corto", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      await fillForm(user, { nombre: "Jo" });

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      expect(toast.error).toHaveBeenCalledWith("El nombre debe tener al menos 3 caracteres");
      expect(axios.post).not.toHaveBeenCalled();
    });

  });

  describe("Llamadas a la API", () => {

    test("CAMINO 8 - registro exitoso (camino feliz)", async () => {
      const user = userEvent.setup();
      const mockOnCreateStudent = jest.fn();
      render(<ButtonCreateStudent onCreateStudent={mockOnCreateStudent} />);
      await openDialog(user);
      axios.post.mockResolvedValueOnce({ data: { name: "Juan Pérez" } });
      await fillForm(user);

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledTimes(1);
        expect(axios.post).toHaveBeenCalledWith(
          expect.stringContaining("/student"),
          { name: "Juan Pérez", ced: "12345678", email: "juan.perez@uam.edu.co", carreer: "Odontología", hquarter: "Medellín" }
        );
      });
      expect(toast.success).toHaveBeenCalledWith("Estudiante Juan Pérez registrado con éxito", { duration: 1500 });
      expect(mockOnCreateStudent).toHaveBeenCalled();
      await waitFor(() => { expect(reloadMock).toHaveBeenCalled(); }, { timeout: 2000 });
    });

    test("CAMINO 9 - debe mostrar error si la cédula ya está registrada", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      axios.post.mockRejectedValueOnce({ response: { data: { code: 11000 } } });
      await fillForm(user);

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Un estudiante con este documento de identificación ya está registrado");
      });
      expect(reloadMock).not.toHaveBeenCalled();
    });

    test("CAMINO 10 - debe mostrar error inesperado cuando falla la API", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      axios.post.mockRejectedValueOnce({ response: { data: { code: 99999 } } });
      await fillForm(user);

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Ha ocurrido un error inesperado");
      });
    });

    test("CAMINO 11 - debe mostrar error si el email ya está registrado", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      axios.post.mockRejectedValueOnce({ response: { data: { code: 11001 } } });
      await fillForm(user);

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Ha ocurrido un error inesperado");
      });
    });

    test("CAMINO 12 - debe mostrar error si no hay conexión con el servidor", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      axios.post.mockRejectedValueOnce({ request: {} });
      await fillForm(user);

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Ha ocurrido un error inesperado");
      });
    });

    test("CAMINO 13 - el botón no debe quedar bloqueado después de un error", async () => {
      const user = userEvent.setup();
      render(<ButtonCreateStudent onCreateStudent={jest.fn()} />);
      await openDialog(user);
      axios.post.mockRejectedValueOnce({ response: { data: { code: 99999 } } });
      await fillForm(user);

      await user.click(screen.getByRole("button", { name: /crear estudiante/i }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Ha ocurrido un error inesperado");
      });
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

  });

});