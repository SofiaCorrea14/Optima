import axios from "axios";
import route from "@/app/routes";

// ✅ Funciones reales que necesita el Front
export const fetchAllProjects = async () => {
  const hquarter = typeof window !== "undefined" ? window.localStorage.getItem("hquarter") : "Medellín";
  try {
    const response = await axios.get(`${route}/projects/${hquarter}`);
    return response.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const fetchProjectsByStatus = async (status) => {
  const hquarter = typeof window !== "undefined" ? window.localStorage.getItem("hquarter") : "Medellín";
  try {
    const response = await axios.get(`${route}/projects/status/${status}/${hquarter}`);
    return response.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const fetchProjectsByAval = async (aval) => {
  const hquarter = typeof window !== "undefined" ? window.localStorage.getItem("hquarter") : "Medellín";
  const avalCode = aval === "Con aval" ? 2 : aval === "Sin aval" ? 1 : 0;
  try {
    const response = await axios.get(`${route}/projects/aval/${avalCode}/${hquarter}`);
    return response.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const fetchProjectsByTipology = async (tipology) => {
  const hquarter = typeof window !== "undefined" ? window.localStorage.getItem("hquarter") : "Medellín";
  try {
    const response = await axios.get(`${route}/projects/tipology/${tipology}/${hquarter}`);
    return response.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const fetchCodeProject = async (code) => {
  try {
    const response = await axios.get(`${route}/project/${code}`);
    return response.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const fetchSemesterProject = async (semester) => {
  const hquarter = typeof window !== "undefined" ? window.localStorage.getItem("hquarter") : "Medellín";
  try {
    const response = await axios.get(`${route}/projects/semester/${semester}/${hquarter}`);
    return response.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};