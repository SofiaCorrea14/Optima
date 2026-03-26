import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");

describe("CAMINO 1 - ÉXITO: Visualizar todos los proyectos sin filtros", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe llamar fetchAllProjects cuando todos los filtros están en 'Todos'", async () => {

        api.fetchAllProjects.mockResolvedValue([
            {
                code:      "P001",
                name:      "Proyecto General",
                type:      "Investigación",
                category:  "A",
                status:    "Activo",
                semester:  "2024-1",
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