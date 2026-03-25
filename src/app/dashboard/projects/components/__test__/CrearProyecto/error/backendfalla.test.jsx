import axios from "axios";
import { validationForm } from "../CreateProjectDialog";

jest.mock("axios");

describe("CAMINO 5 - ERROR: Backend falla al registrar proyecto", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe manejar el error cuando el backend falla", async () => {

      
        const name = "Proyecto Error";
        const type = "Investigacion";
        const category = "Software";
        const year = "2024";
        const part = "1";

        const isValid = validationForm(name, type, category, year, part);

        axios.post.mockRejectedValue(new Error("Error servidor"));

 
        let error;

        if (!isValid) {
            try {
                await axios.post("/project", { name });
            } catch (e) {
                error = e;
            }
        }

        expect(isValid).toBe(false);
        expect(error).toBeDefined();
        expect(error.message).toBe("Error servidor");

        expect(axios.post).toHaveBeenCalledTimes(1);
    });

});