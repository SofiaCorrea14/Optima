"use client";
import React, { useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import route from "@/app/routes";

import { toast, Toaster } from "react-hot-toast";
import {
  Button,
  Dialog,
  Card,
  CardBody,
  Typography,
} from "@material-tailwind/react";

import { InputField, SelectInputField } from "./InputField";

export function ButtonCreateStudent({ onCreateStudent }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [ced, setCed] = useState("");
  const [email, setEmail] = useState("");
  const [carreer, setCarreer] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleOpen = () => setOpen((cur) => !cur);

  const handleNameChange = (event) => {
    setName(event.target.value);
  };

  const handleEmailChange = (event) => {
    setEmail(event.target.value);
  };

  const handleCedChange = (event) => {
    setCed(event.target.value);
  };

  const handleCarreerChange = (event) => {
    setCarreer(event);
  };

  const clearFields = () => {
    setName("");
    setCed("");
    setEmail("");
    setCarreer("");
  };

  const validateName = (name) => {
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!nameRegex.test(name)) {
      return "El nombre solo puede contener letras";
    }
    if (name.trim().length < 3) {
      return "El nombre debe tener al menos 3 caracteres";
    }
    return null;
  };

  const validateCedula = (ced) => {
    const cedRegex = /^\d+$/;
    if (!cedRegex.test(ced)) {
      return "La cédula solo puede contener números";
    }
    if (ced.length < 6) {
      return "La cédula debe tener al menos 6 dígitos";
    }
    return null;
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@uam\.edu\.co$/;
    if (!emailRegex.test(email)) {
      return "El email debe pertenecer al dominio @uam.edu.co";
    }
    return null;
  };

  const createStudent = () => {
    // Validar campos vacíos
    if (name === "" || email === "" || ced === "" || carreer === "") {
      toast.error("Debes rellenar todos los campos primero");
      return;
    }

    // Validar nombre
    const nameError = validateName(name);
    if (nameError) {
      toast.error(nameError);
      return;
    }

    // Validar cédula
    const cedError = validateCedula(ced);
    if (cedError) {
      toast.error(cedError);
      return;
    }

    // Validar email
    const emailError = validateEmail(email);
    if (emailError) {
      toast.error(emailError);
      return;
    }

    setIsLoading(true);

    const hquarter = globalThis.localStorage.getItem("hquarter");
    const url = route + "/student";
    axios
      .post(url, {
        name: name,
        ced: ced,
        email: email,
        carreer: carreer,
        hquarter: hquarter,
      })
      .then(function (response) {
        toast.success(
          `Estudiante ${response.data.name} registrado con éxito`,
          { duration: 1500 }
        );

        setTimeout(() => {
          handleOpen();
          clearFields();
          globalThis.location.reload();
        }, 1500);

        onCreateStudent();
        setIsLoading(false);
      })
      .catch(function (error) {
        if (error.response && error.response.data && error.response.data.code === 11000) {
          toast.error(
            "Un estudiante con este documento de identificación ya está registrado"
          );
          setIsLoading(false);
          clearFields();
        } else {
          toast.error("Ha ocurrido un error inesperado");
          clearFields();
          setIsLoading(false);
          handleOpen();
        }
      });
  };

  const inputProps = [
    {
      header: "Nombre",
      label: "Nombre",
      type: "text",
      value: name,
      handler: handleNameChange,
    },
    {
      header: "Correo Electrónico",
      label: "Email",
      type: "email",
      value: email,
      handler: handleEmailChange,
    },
    {
      header: "Cédula",
      label: "Cédula",
      type: "number",
      value: ced,
      handler: handleCedChange,
    },
  ];

  return (
    <>
      <Button className="bg-primaryColor" onClick={handleOpen}>
        Añadir un estudiante
      </Button>
      <Dialog
        size="sm"
        open={open}
        handler={handleOpen}
        className="bg-transparent shadow-none"
        fullWidth
      >
        <Card className="mx-auto">
          <CardBody className="flex flex-col gap-2 overflow-scroll max-h-[80vh]">
            <Typography variant="h4" color="blue-gray">
              Añade un estudiante
            </Typography>
            <Typography
              className="mb-1 font-normal"
              variant="paragraph"
              color="gray"
            >
              Ingresa los datos del estudiante para crearlo
            </Typography>
            {inputProps.map(({ header, label, type, value, handler }) => (
              <InputField
                key={header}
                header={header}
                label={label}
                type={type}
                value={value}
                handleChange={handler}
              />
            ))}

            <SelectInputField
              header="Carrera"
              label="Carrera"
              value={carreer}
              handleChange={handleCarreerChange}
              options={["Odontología", "Ortodoncia"]}
            />

            <Button
              className="bg-primaryColor"
              onClick={createStudent}
              fullWidth
              loading={isLoading}
            >
              Crear estudiante
            </Button>
          </CardBody>
        </Card>
        <Toaster />
      </Dialog>
    </>
  );
}

ButtonCreateStudent.propTypes = {
  onCreateStudent: PropTypes.func,
};