import axios from "axios";
import * as API from "../API";

jest.mock("axios");

const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

describe("API tutors", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.setItem("hquarter", "Medellín");
  });

  test("fetchAllTutors - éxito", async () => {
    const mockData = [{ ced: "111" }];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchAllTutors();
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/tutors/Medellín"));
    expect(result).toEqual(mockData);
  });

  test("fetchAllTutors - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.get.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.fetchAllTutors();
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  test("fetchActiveTutors", async () => {
    const mockData = [
      { ced: "111", active: 1 },
      { ced: "222", active: 0 },
    ];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchActiveTutors();
    expect(result).toEqual([{ ced: "111", active: 1 }]);
  });

  test("fetchInactiveTutors", async () => {
    const mockData = [
      { ced: "111", active: 1 },
      { ced: "222", active: 0 },
    ];
    axios.get.mockResolvedValueOnce({ data: mockData });
    const result = await API.fetchInactiveTutors();
    expect(result).toEqual([{ ced: "222", active: 0 }]);
  });

  test("updateTutor - éxito", async () => {
    const tutorInfo = { name: "Nuevo" };
    axios.put.mockResolvedValueOnce({ data: {} });
    await API.updateTutor(tutorInfo, "123");
    expect(axios.put).toHaveBeenCalledWith(expect.stringContaining("/tutor/123"), tutorInfo);
  });

  test("updateTutor - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.put.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.updateTutor({}, "123");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  test("deleteTutor - éxito", async () => {
    axios.delete.mockResolvedValueOnce({ data: {} });
    await API.deleteTutor("123");
    expect(axios.delete).toHaveBeenCalledWith(expect.stringContaining("/tutor/123"));
  });

  test("deleteTutor - error", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    axios.delete.mockRejectedValueOnce(new Error("Network error"));
    const result = await API.deleteTutor("123");
    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});