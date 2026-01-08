import {
  Injectable,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

@Injectable()
export class MarveeApiService {
  constructor(private readonly configService: ConfigService) {}

  createMarveeApi(
    clientId: string,
    clientSecret: string
  ): AxiosInstance {
    const baseURL = this.configService.get<string>("PROD_API_MARVEE");

    if (!baseURL) {
      throw new HttpException(
        {
          message: "PROD_API_MARVEE deve estar configurado no .env",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }

    if (!clientId || !clientSecret) {
      throw new HttpException(
        {
          message:
            "Credenciais da empresa não configuradas (client_id e client_secret)",
          statusCode: HttpStatus.BAD_REQUEST,
        },
        HttpStatus.BAD_REQUEST
      );
    }

    return axios.create({
      baseURL,
      headers: {
        Authorization: clientSecret,
        "client-id": clientId,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });
  }
}

