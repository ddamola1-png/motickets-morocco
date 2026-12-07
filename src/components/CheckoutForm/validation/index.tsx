import { isValidPhoneNumber } from "libphonenumber-js";
import * as yup from "yup";

export const validationSchema = yup.object({
  firstName: yup
    .string()
    .trim()
    .min(2, "Veuillez saisir un prénom valide")
    .max(30, "First name can not be more than 30 characters")
    .matches(/^\S*$/, "Les espaces ne sont pas autorisés")
    .required("Veuillez saisir votre prénom"),
  lastName: yup
    .string()
    .trim()
    .min(2, "Veuillez saisir un nom de famille valide")
    .max(30, "Last name can not be more than 30 characters")
    .matches(/^\S*$/, "Les espaces ne sont pas autorisés")
    .required("Veuillez saisir votre nom de famille"),
  email: yup
    .string()
    .trim()
    .email("Veuillez saisir une adresse e-mail valide")
    .min(5, "Email must be more than 5 characters")
    .max(30, "Email is Maximum of 30 characters")
    .required("L'adresse e-mail est obligatoire."),
  phoneNo: yup
    .string()
    .trim()
    .matches(
      /^(\+?\d{0,4})?\s?-?\s?(\(?\d{3}\)?)\s?-?\s?(\(?\d{3}\)?)\s?-?\s?(\(?\d{4}\)?)$/,
      "Veuillez saisir un numéro de téléphone valide."
    )
    .min(10, "Phone number should not be less than 10 digits")
    .max(16, "Phone number should not be more than 16 digits")
    .required("Veuillez indiquer votre numéro de téléphone")
    .typeError("Le numéro de téléphone doit être valide")
    .test((value, { path, createError }) => {
      if (!isValidPhoneNumber(String(value), "NG")) {
        return createError({ path, message: "Numéro de téléphone invalide" });
      }
      return true;
    }),
  terms: yup.bool().oneOf([true], "Vous devez accepter les termes et conditions"),
});
