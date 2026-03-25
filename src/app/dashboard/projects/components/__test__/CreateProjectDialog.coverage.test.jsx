import axios from "axios";
import CreateProjectDialog, {
  validationForm,
  formatAssignedUser,
  submitProject,
} from "../CreateProjectDialog";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { toast } from "react-hot-toast";


jest.mock("axios");

jest.mock("react-hot-toast", () => ({
  Toaster: () => null,
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock("../TypeProjectSelect", () => ({ onSelectChange }) => (
  <button onClick={() => onSelectChange("Tipo")}>MockTipo</button>
));

jest.mock("../CategoryProjectSelect", () => ({ onSelectChange }) => (
  <button onClick={() => onSelectChange("Categoria")}>MockCategoria</button>
));

jest.mock("../YearSelect", () => ({ onSelectChange }) => (
  <button onClick={() => onSelectChange("2024")}>MockYear</button>
));

jest.mock("../SelectSemester", () => ({ onSelectChange }) => (
  <button onClick={() => onSelectChange("1")}>MockSemestre</button>
));

jest.mock("../AvalProjectSwitch", () => ({ onSelectChange }) => (
  <button onClick={() => onSelectChange(true)}>MockAval</button>
));

jest.mock("../MultiSearchBar", () => ({ onSelectChange, userType }) => (
  <button onClick={() => onSelectChange([{ value: "123", label: "Juan" }])}>
    MockUsuario-{userType}
  </button>
));

// ─── HELPERS ─────────────────────────────────────────────
const abrirDialog = () => {
  fireEvent.click(screen.getByText("Registrar Proyecto"));
};

const llenarFormulario = () => {
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: "Proyecto Test" },
  });
  fireEvent.click(screen.getByText("MockTipo"));
  fireEvent.click(screen.getByText("MockCategoria"));
  fireEvent.click(screen.getByText("MockYear"));
  fireEvent.click(screen.getByText("MockSemestre"));
  fireEvent.click(screen.getByText("MockAval"));
  fireEvent.click(screen.getByText("MockUsuario-del estudiante"));
  fireEvent.click(screen.getByText("MockUsuario-del tutor"));
};

// ─── SUITE PRINCIPAL (COMPONENTE) ────────────────────────
describe("CreateProjectDialog - componente", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    Object.defineProperty(window, "localStorage", {
      value: { getItem: jest.fn(() => "2024A") },
      writable: true,
    });

    // ✅ FIX: delete primero, luego asignar directo
    delete window.location;
    window.location = { reload: jest.fn(), href: "" };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renderiza el botón inicial para abrir el dialog", () => {
    // Arrange
    render(<CreateProjectDialog />);

    // Assert
    expect(screen.getByText("Registrar Proyecto")).toBeInTheDocument();
  });

  it("abre el dialog al hacer click en el botón", () => {
    // Arrange
    render(<CreateProjectDialog />);

    // Act
    abrirDialog();

    // Assert
    expect(screen.getByText("Llena los siguientes campos para crear un proyecto.")).toBeInTheDocument();
  });

  it("cierra el dialog al hacer click en Cancelar", () => {
    // Arrange
    render(<CreateProjectDialog />);
    abrirDialog();

    // Act
    fireEvent.click(screen.getByText("Cancelar"));

    // Assert - Material Tailwind oculta el dialog pero no lo desmonta del DOM
    expect(screen.getByText("Llena los siguientes campos para crear un proyecto.")).not.toBeVisible();
  });

  it("flujo exitoso: llena el formulario y registra el proyecto", async () => {
    // Arrange
    axios.post.mockResolvedValue({ data: { code: "PRJ100" } });
    render(<CreateProjectDialog />);
    abrirDialog();
    llenarFormulario();

    // Act
    fireEvent.click(screen.getByRole("button", { name: /registrar proyecto/i }));

    // Assert
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringContaining("PRJ100"),
        expect.any(Object)
      );
    });

    await act(async () => {
      jest.runAllTimers();
    });

    expect(window.location.reload).toHaveBeenCalled();
  });

  it("muestra error si los campos están vacíos al submitear", async () => {
    // Arrange
    render(<CreateProjectDialog />);
    abrirDialog();

    // Act
    fireEvent.click(screen.getByRole("button", { name: /registrar proyecto/i }));

    // Assert
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Debes llenar todos los campos o corregir caracteres inválidos"
      );
    });
  });

  it("muestra error si el backend falla", async () => {
    // Arrange
    axios.post.mockRejectedValue(new Error("Fallo backend"));
    render(<CreateProjectDialog />);
    abrirDialog();
    llenarFormulario();

    // Act
    fireEvent.click(screen.getByRole("button", { name: /registrar proyecto/i }));

    // Assert
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("Fallo backend")
      );
    });
  });
});

// ─── SUITE FUNCIONES EXPORTADAS ──────────────────────────
describe("validationForm", () => {
  it("retorna true si algún campo está vacío", () => {
    // Arrange + Act + Assert
    expect(validationForm("", "tipo", "cat")).toBe(true);
  });

  it("retorna true si algún campo tiene caracteres inválidos", () => {
    // Arrange + Act + Assert
    expect(validationForm("nombre{}", "tipo", "cat")).toBe(true);
  });

  it("retorna false si todos los campos son válidos", () => {
    // Arrange + Act + Assert
    expect(validationForm("nombre", "tipo", "cat", "2024", "1")).toBe(false);
  });

  it("retorna true si un campo es null", () => {
    // Arrange + Act + Assert
    expect(validationForm(null, "tipo")).toBe(true);
  });
});

describe("formatAssignedUser", () => {
  it("formatea correctamente la lista de usuarios", () => {
    // Arrange
    const input = [{ value: "123", label: "Juan" }];

    // Act + Assert
    expect(formatAssignedUser(input)).toEqual([{ ced: "123", name: "Juan" }]);
  });

  it("retorna arreglo vacío si la entrada está vacía", () => {
    // Arrange + Act + Assert
    expect(formatAssignedUser([])).toEqual([]);
  });
});

describe("submitProject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(window, "localStorage", {
      value: { getItem: jest.fn(() => "2024A") },
      writable: true,
    });
  });

  it("lanza error si los campos son inválidos", async () => {
    // Arrange + Act + Assert
    await expect(
      submitProject({
        name: "",
        type: "",
        category: "",
        year: "",
        part: "",
        avalChecked: false,
        studentList: [],
        tutorList: [],
      })
    ).rejects.toThrow("Campos inválidos");
  });

  it("llama a axios.post con los datos correctos y retorna data", async () => {
    // Arrange
    axios.post.mockResolvedValue({ data: { code: "PRJ200" } });

    // Act
    const result = await submitProject({
      name: "Proyecto",
      type: "Tipo",
      category: "Cat",
      year: "2024",
      part: "1",
      avalChecked: true,
      studentList: [{ value: "1", label: "Ana" }],
      tutorList: [{ value: "2", label: "Luis" }],
    });

    // Assert
    expect(axios.post).toHaveBeenCalled();
    expect(result).toEqual({ code: "PRJ200" });
  });

  it("propaga el error si axios.post falla", async () => {
    // Arrange
    axios.post.mockRejectedValue(new Error("Network error"));

    // Act + Assert
    await expect(
      submitProject({
        name: "Proyecto",
        type: "Tipo",
        category: "Cat",
        year: "2024",
        part: "1",
        avalChecked: false,
        studentList: [],
        tutorList: [],
      })
    ).rejects.toThrow("Network error");
  });
});