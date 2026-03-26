import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreateProjectDialog from "../CreateProjectDialog";
import axios from "axios";
import toast from "react-hot-toast";

jest.mock("axios");
jest.mock("react-hot-toast");
jest.mock("../../../../routes", () => "http://localhost:3001");

jest.mock("../MultiSearchBar", () => ({
  __esModule: true,
  default: ({ onSelectChange, userType }) => (
    <button
      data-testid={`select-${userType}`}
      onClick={() => onSelectChange([{ value: "12345678", label: "Juan Pérez" }])}
    >
      Seleccionar {userType}
    </button>
  ),
}));

jest.mock("../MultiSearchBarTutor", () => ({
  __esModule: true,
  default: ({ onSelectChange, userType }) => (
    <button
      data-testid={`select-tutor-${userType}`}
      onClick={() => onSelectChange([{ value: "99999999", label: "Dr. García" }])}
    >
      Seleccionar {userType}
    </button>
  ),
}));

jest.mock("../TypeProjectSelect", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => (
    <button data-testid="select-type" onClick={() => onSelectChange("Odontología")}>
      Seleccionar tipo
    </button>
  ),
}));

jest.mock("../CategoryProjectSelect", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => (
    <button data-testid="select-category" onClick={() => onSelectChange("Investigación")}>
      Seleccionar categoría
    </button>
  ),
}));

jest.mock("../YearSelect", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => (
    <button data-testid="select-year" onClick={() => onSelectChange("2024")}>
      Seleccionar año
    </button>
  ),
}));

jest.mock("../SelectSemester", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => (
    <button data-testid="select-semester" onClick={() => onSelectChange("1")}>
      Seleccionar cohorte
    </button>
  ),
}));

jest.mock("../AvalProjectSwitch", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => (
    <input
      type="checkbox"
      data-testid="aval-switch"
      onChange={(e) => onSelectChange(e.target.checked)}
    />
  ),
}));

jest.mock("@material-tailwind/react", () => {
  const actual = jest.requireActual("@material-tailwind/react");
  return {
    ...actual,
    Input: ({ label, value, onChange }) => (
      <div>
        <label htmlFor="input-nombre">{label}</label>
        <input
          id="input-nombre"
          data-testid="input-nombre"
          value={value}
          onChange={onChange}
        />
      </div>
    ),
  };
});

const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

const reloadMock = jest.fn();
Object.defineProperty(globalThis, "location", {
  value: { reload: reloadMock },
  writable: true,
});

describe("CreateProjectDialog - Asociación de estudiantes al crear proyecto", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem("hquarter", "Medellín");
  });

  const openDialog = async (user) => {
    await user.click(screen.getByTestId("open-dialog"));
    await screen.findByRole("dialog");
  };

  const setNombre = (value) => {
    const nameInput = screen.getByTestId("input-nombre");
    fireEvent.change(nameInput, { target: { value } });
  };

  const clickSelect = async (user, testId) => {
    await user.click(screen.getByTestId(testId));
  };

  const getSubmitButton = () => screen.getByTestId("submit-project");

  test("CAMINO 1 - crea proyecto y asocia estudiantes correctamente", async () => {
    const user = userEvent.setup();
    render(<CreateProjectDialog />);
    await openDialog(user);

    axios.post.mockResolvedValueOnce({ data: { code: "PRJ001" } });

    setNombre("Proyecto de Prueba");
    await clickSelect(user, "select-type");
    await clickSelect(user, "select-category");
    await clickSelect(user, "select-year");
    await clickSelect(user, "select-semester");
    await user.click(screen.getByTestId("select-del estudiante"));

    await user.click(getSubmitButton());

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1);
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining("/project"),
        expect.objectContaining({
          name: "Proyecto de Prueba",
          type: "Odontología",
          category: "Investigación",
          year: "2024",
          part: "1",
          studentList: [{ ced: "12345678", name: "Juan Pérez", project_code: undefined }],
          studentsQuantity: 1,
          hquarter: "Medellín",
        })
      );
    });

    expect(toast.success).toHaveBeenCalledWith(
      expect.stringContaining("PRJ001"),
      { duration: 1000 }
    );

    await waitFor(() => {
      expect(reloadMock).toHaveBeenCalled();
    }, { timeout: 2000 });
  });

  test("CAMINO 2 - debe mostrar error si los campos están vacíos", async () => {
    const user = userEvent.setup();
    render(<CreateProjectDialog />);
    await openDialog(user);

    await user.click(getSubmitButton());

    expect(toast.error).toHaveBeenCalledWith(
      "Debes llenar todos los campos, si ya están llenos, recuerda que el nombre del proyecto no puede tener estos caracteres: ,  {  }"
    );
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("CAMINO 3 - debe mostrar error si el nombre tiene caracteres inválidos", async () => {
    const user = userEvent.setup();
    render(<CreateProjectDialog />);
    await openDialog(user);

    setNombre("Proyecto {invalido}");
    await clickSelect(user, "select-type");
    await clickSelect(user, "select-category");
    await clickSelect(user, "select-year");
    await clickSelect(user, "select-semester");

    await user.click(getSubmitButton());

    expect(toast.error).toHaveBeenCalledWith(
      "Debes llenar todos los campos, si ya están llenos, recuerda que el nombre del proyecto no puede tener estos caracteres: ,  {  }"
    );
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("CAMINO 4 - crea proyecto sin estudiantes asignados", async () => {
    const user = userEvent.setup();
    render(<CreateProjectDialog />);
    await openDialog(user);

    axios.post.mockResolvedValueOnce({ data: { code: "PRJ002" } });

    setNombre("Proyecto de Prueba");
    await clickSelect(user, "select-type");
    await clickSelect(user, "select-category");
    await clickSelect(user, "select-year");
    await clickSelect(user, "select-semester");

    await user.click(getSubmitButton());

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining("/project"),
        expect.objectContaining({
          studentList: [],
          studentsQuantity: 0,
        })
      );
    });

    expect(toast.success).toHaveBeenCalledWith(
      expect.stringContaining("PRJ002"),
      { duration: 1000 }
    );
  });

  test("CAMINO 5 - debe mostrar error si la API falla al registrar", async () => {
    const user = userEvent.setup();
    render(<CreateProjectDialog />);
    await openDialog(user);

    // Simular error de red (sin response)
    axios.post.mockRejectedValueOnce(new Error("Network error"));

    setNombre("Proyecto de Prueba");
    await clickSelect(user, "select-type");
    await clickSelect(user, "select-category");
    await clickSelect(user, "select-year");
    await clickSelect(user, "select-semester");
    await user.click(screen.getByTestId("select-del estudiante"));

    await user.click(getSubmitButton());

    // Verificar que se mostró el mensaje de error genérico (línea 116)
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("Error al registrar un proyecto"),
        { duration: 1000 }
      );
    });

    expect(reloadMock).not.toHaveBeenCalled();
  });
});