import { submitProject } from "../CreateProjectDialog";
import { toast } from "react-hot-toast";
import axios from "axios";

jest.mock("axios");
jest.mock("react-hot-toast", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe("CAMINO 4 - ERROR: Formulario con campos vacíos", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("no debe permitir envío si algún campo está vacío (cubre todas las validaciones)", async () => {
 
    const event = { preventDefault: jest.fn() };
    const emptyCases = [
      { name: "", type: "Tipo", category: "Cat", year: "2024", part: "1" },
      { name: "Nombre", type: "", category: "Cat", year: "2024", part: "1" },
      { name: "Nombre", type: "Tipo", category: "", year: "2024", part: "1" },
      { name: "Nombre", type: "Tipo", category: "Cat", year: "", part: "1" },
      { name: "Nombre", type: "Tipo", category: "Cat", year: "2024", part: "" },
    ];


    for (const data of emptyCases) {
      await expect(submitProject({ 
        ...data, 
        avalChecked: false, 
        studentList: [{ value: "123", label: "Juan" }],
        tutorList: [{ value: "999", label: "Tutor" }],
      }, event)).rejects.toThrow("Campos inválidos");
    }
  });

  it("debe permitir envío si todos los campos son válidos", async () => {

    const event = { preventDefault: jest.fn() };
    axios.post.mockResolvedValue({ data: { code: "PRJ123" } });
    const data = {
      name: "Proyecto Valido",
      type: "Investigacion",
      category: "Software",
      year: "2024",
      part: "2",
      avalChecked: false,
      studentList: [{ value: "123", label: "Juan" }],
      tutorList: [{ value: "999", label: "Tutor" }],
    };


    const response = await submitProject(data, event);

    expect(response.code).toBe("PRJ123");
    expect(axios.post).toHaveBeenCalledTimes(1);
  });
});