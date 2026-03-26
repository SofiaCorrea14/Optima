import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");

jest.mock(
    "@/app/dashboard/projects/components/ProjectTableCardHeader",
    () => ({
        ProjectTableCardHeader: () => null,
        ProjectTableHeader: () => null,
    })
);

describe("CAMINO 2 - ÉXITO: Filtrar proyectos por código", () => {
    beforeEach(() => { jest.clearAllMocks(); });

    it("debe llamar fetchAllProjects cuando filterCode está activo pero los filtros principales son Todos", async () => {

        
        api.fetchAllProjects.mockResolvedValue([
            { code: "P001", name: "Proyecto Filtrado", type: "Investigación",
              category: "A", status: "Activo", semester: "2024-1",
              students: [], tutors: [], documents: [] },
        ]);

        
        render(<ProjectTable />);

        
        await waitFor(() => {
            expect(api.fetchAllProjects).toHaveBeenCalledTimes(1);
        });
    });
});