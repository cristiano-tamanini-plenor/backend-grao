import { config } from "dotenv";
import { DataSource } from "typeorm";

config();

const isProduction = process.env.NODE_ENV === "production";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.BACKEND_DATABASE_HOST,
  port: parseInt(process.env.BACKEND_DATABASE_PORT),
  username: process.env.BACKEND_DATABASE_USERNAME,
  password: process.env.BACKEND_DATABASE_PASSWORD,
  database: process.env.BACKEND_DATABASE_DATABASE,
  entities: isProduction ? ["dist/**/*.entity.js"] : ["src/**/*.entity.ts"],
  migrations: isProduction ? ["dist/migrations/*.js"] : ["src/migrations/*.ts"],
  synchronize: false,
});
