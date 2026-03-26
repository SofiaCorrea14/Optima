import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");

describe("CAMINO 5 - ÉXITO: Flujo general alterno de visualización", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe ejecutar el flujo general y llamar fetchAllProjects con múltiples proyectos", async () => {

        api.fetchAllProjects.mockResolvedValue([
            {
                code:      "P001",
                name:      "Proyecto Alpha",
                type:      "Investigación",
                category:  "A",
                status:    "Activo",
                semester:  "2024-1",
                students:  [],
                tutors:    [],
                documents: [],
            },
            {
                code:      "P002",
                name:      "Proyecto Beta",
                type:      "Desarrollo",
                category:  "B",
                status:    "Inactivo",
                semester:  "2024-2",
                students:  [],
                tutors:    [],
                documents: [],
            },
        ]);

        render(<ProjectTable />);

        await waitFor(() => {
            expect(api.fetchAllProjects).toHaveBeenCalledTimes(1);
        });
    });

});