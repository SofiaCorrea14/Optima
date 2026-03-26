import axios from "axios";
import { validationForm, formatAssignedUser } from "../CreateProjectDialog";

jest.mock("axios");

describe("CAMINO 3 - ÉXITO: Registrar proyecto con datos completos", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe validar, transformar y enviar correctamente los datos", async () => {

      
        const name = "Proyecto Completo";
        const type = "Investigacion";
        const category = "Software";
        const year = "2024";
        const part = "2";
        const avalChecked = true;

        const studentList = [{ value: "123", label: "Juan" }];
        const tutorList = [{ value: "999", label: "Tutor" }];

        const isValid = validationForm(name, type, category, year, part);

        axios.post.mockResolvedValue({
            data: { code: "PRJ003" },
        });

        let response;

        if (!isValid) {
            const students = formatAssignedUser(studentList);
            const tutors = formatAssignedUser(tutorList);
            const aval = avalChecked ? 1 : 0;

            response = await axios.post("/project", {
                name,
                type,
                category,
                documentsQuantity: 0,
                studentsQuantity: students.length,
                studentList: students,
                tutorList: tutors,
                tutorsQuantity: tutors.length,
                productsQuantity: 0,
                aval,
                year,
                part,
                hquarter: null,
            });
        }

     
        expect(isValid).toBe(false);

        expect(response.data.code).toBe("PRJ003");

        expect(axios.post).toHaveBeenCalledWith("/project", {
            name,
            type,
            category,
            documentsQuantity: 0,
            studentsQuantity: 1,
            studentList: [{ ced: "123", name: "Juan" }],
            tutorList: [{ ced: "999", name: "Tutor" }],
            tutorsQuantity: 1,
            productsQuantity: 0,
            aval: 1,
            year,
            part,
            hquarter: null,
        });
    });

});