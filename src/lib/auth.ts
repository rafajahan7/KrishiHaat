
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { createAuthMiddleware, APIError } from "better-auth/api";
import clientPromise from "./mongodb";

const client = await clientPromise;
const db = client.db(process.env.DB_NAME);

export const auth = betterAuth({
  appName: "KrishiHaat",

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  database: mongodbAdapter(db, { client }),

trustedOrigins: [
  "http://localhost:3000",
  "https://krishi-haat-green.vercel.app",
],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  // Server-side password validation
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password || "");

        if (
          password.length < 6 ||
          !/[A-Z]/.test(password) ||
          !/[a-z]/.test(password)
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must contain at least 6 characters, one uppercase letter, and one lowercase letter.",
          });
        }
      }
    }),
  },

  // Custom user fields
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },

      phone: {
        type: "string",
        required: false,
      },

      district: {
        type: "string",
        required: false,
      },

      address: {
        type: "string",
        required: false,
      },

      farmName: {
        type: "string",
        required: false,
      },

      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  // Enforce safe defaults when creating accounts
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role =
            user.role === "operator" ? "operator" : "user";

          if (
            role === "operator" &&
            !String(user.farmName || "").trim()
          ) {
            throw new Error(
              "Farm / Group Name is required for operators."
            );
          }

          return {
            data: {
              ...user,
              role,
              isVerified: false,
            },
          };
        },
      },
    },
  },

  // Google login activates when credentials are configured
  socialProviders:
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},

  plugins: [jwt()],
});
