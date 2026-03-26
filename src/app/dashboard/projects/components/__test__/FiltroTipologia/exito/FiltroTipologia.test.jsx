import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");

jest.mock(
    "@/app/dashboard/projects/components/ProjectTableCardHeader",
    () => ({
        ProjectTableCardHeader: ({ setTipologyFilter, setAvalFilter, setStatusFilter }) => {
            const { useEffect } = require("react"); 
            useEffect(() => {
                setAvalFilter("Aprobado");
                setStatusFilter("Activo");
                setTipologyFilter("Investigación");
            }, []);
            return null;
        },
        ProjectTableHeader: () => null,
    })
);

describe("CAMINO 4 - ÉXITO: Filtrar proyectos por tipología", () => {
    beforeEach(() => { jest.clearAllMocks(); });

    it("debe llamar fetchProjectsByTipology con la tipología indicada", async () => {
        
        const tipologiaBuscada = "Investigación";
        api.fetchProjectsByTipology.mockResolvedValue([
            { code: "P001", name: "Proyecto Investigación", type: tipologiaBuscada,
              category: "A", status: "Activo", semester: "2024-1",
              students: [], tutors: [], documents: [] },
        ]);

        render(<ProjectTable />);

      
        await waitFor(() => {
            expect(api.fetchProjectsByTipology).toHaveBeenCalledWith(tipologiaBuscada);
            expect(api.fetchProjectsByTipology).toHaveBeenCalledTimes(1);
        });
    });
});