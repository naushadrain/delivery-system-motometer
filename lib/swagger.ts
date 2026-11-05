import { createSwaggerSpec } from "next-swagger-doc";

export function getApiDocs() {
  return createSwaggerSpec({
    apiFolder: "app/api",
    definition: {
      openapi: "3.0.0",
      info: {
        title: "BAK Capitals Nepal API",
        version: "1.0.0",
        description: "Auth, role/permission and vendor onboarding API.",
      },
      servers: [{ url: "/" }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
        schemas: {
          VendorRegisterRequest: {
            type: "object",
            required: [
              "name",
              "email",
              "password",
              "businessName",
              "ownerName",
              "phone",
              "address",
              "city",
              "district",
              "storeName",
              "storeAddress",
            ],
            properties: {
              name: { type: "string" },
              email: { type: "string", format: "email" },
              password: { type: "string", format: "password", minLength: 8 },
              businessName: { type: "string" },
              ownerName: { type: "string" },
              phone: { type: "string", example: "9812345678" },
              address: { type: "string" },
              city: { type: "string" },
              district: { type: "string" },
              panVatNumber: { type: "string" },
              businessRegistrationNo: { type: "string" },
              storeName: { type: "string" },
              storeAddress: { type: "string" },
              openingTime: { type: "string", example: "09:00" },
              closingTime: { type: "string", example: "20:00" },
              logo: { type: "string", format: "binary" },
              panDocument: { type: "string", format: "binary" },
              registrationDocument: { type: "string", format: "binary" },
              citizenshipDocument: { type: "string", format: "binary" },
            },
          },
        },
      },
      security: [],
    },
  });
}
