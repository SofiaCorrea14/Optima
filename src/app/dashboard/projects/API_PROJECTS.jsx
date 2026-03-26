import axios from "axios";
import * as API from "../API_PROJECTS";

jest.mock("axios");

// Mock de localStorage usando window (porque el código usa window.localStorage)
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

describe("API_PROJECTS", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.setItem("hquarter", "Medellín");
  });

  // Test para fetchAllProjects
  test("fetchAllProjects - éxito", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchAllProjects();
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchAllProjects - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchAllProjects();
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // fetchProjectsByStatus
  test("fetchProjectsByStatus - éxito", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchProjectsByStatus("Anteproyecto");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/status/Anteproyecto/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchProjectsByStatus - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchProjectsByStatus("Anteproyecto");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // fetchProjectsByAval
  test("fetchProjectsByAval - Con aval", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchProjectsByAval("Con aval");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/aval/2/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchProjectsByAval - Sin aval", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchProjectsByAval("Sin aval");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/aval/1/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchProjectsByAval - Otro", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchProjectsByAval("Otro");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/aval/0/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchProjectsByAval - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchProjectsByAval("Con aval");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // fetchProjectsByTipology
  test("fetchProjectsByTipology - éxito", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchProjectsByTipology("Investigación");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/tipology/Investigación/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchProjectsByTipology - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchProjectsByTipology("Investigación");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // fetchCodeProject
  test("fetchCodeProject - éxito", async () => {
    const mockData = { code: "PRJ001" };
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchCodeProject("PRJ001");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/project/PRJ001"));
    expect(result).toEqual(mockData);
  });

  test("fetchCodeProject - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchCodeProject("PRJ001");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // fetchSemesterProject
  test("fetchSemesterProject - éxito", async () => {
    const mockData = [{ code: "P1" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchSemesterProject("2025-1");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/projects/semester/2025-1/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchSemesterProject - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchSemesterProject("2025-1");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});