import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { EditValueSaleDto } from "./dto/edit-value-sale.dto";

@Injectable()
export class EditValueSaleService {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>
  ) {}

  async editValueSale(
    companyId: number,
    editValueSaleDto: EditValueSaleDto
  ): Promise<any> {
    try {
      // Buscar a company para obter o marvee_guid
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
        select: ["id", "marvee_guid"],
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      if (!company.marvee_guid) {
        throw new HttpException(
          {
            message: "marvee_guid não configurado para esta empresa",
            statusCode: HttpStatus.BAD_REQUEST,
          },
          HttpStatus.BAD_REQUEST
        );
      }

      // Obter a URL do webhook do .env
      const webhookUrl = this.configService.get<string>("URL_WEBHOOK_N8N");

      if (!webhookUrl) {
        throw new HttpException(
          {
            message: "URL_WEBHOOK_N8N deve estar configurado no .env",
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      // Obter o token do n8n do .env
      const n8nToken = this.configService.get<string>("N8N_TOKEN");

      if (!n8nToken) {
        throw new HttpException(
          {
            message: "N8N_TOKEN deve estar configurado no .env",
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      // Preparar o payload para o N8N
      const payload = {
        guid_company: company.marvee_guid,
        id_sale: editValueSaleDto.id_sale,
        value: editValueSaleDto.value,
      };

      // Preparar os headers com o token
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
        token: n8nToken,
      };

      // Fazer a requisição POST para o webhook do n8n
      const url = `${webhookUrl}/editar_valor_venda`;
      const response = await axios.post(url, payload, {
        headers,
      });

      return {
        success: true,
        message: "Valor da venda editado com sucesso",
        data: response.data,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof HttpException
      ) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        const status = error.response?.status
          ? Number(error.response.status)
          : HttpStatus.INTERNAL_SERVER_ERROR;

        // Tratamento especial para erro 404 do N8N (webhook não registrado)
        if (
          status === 404 &&
          error.response?.data?.message?.includes("not registered")
        ) {
          throw new HttpException(
            {
              message:
                'Webhook "edit_value_sale" não está registrado no N8N. Verifique se o workflow está ativo e o webhook está configurado corretamente.',
              statusCode: HttpStatus.BAD_GATEWAY,
              error: {
                n8nError: error.response?.data,
                hint: "O workflow deve estar ativo no N8N para que o webhook funcione. Ative o workflow usando o toggle no canto superior direito do editor.",
              },
            },
            HttpStatus.BAD_GATEWAY
          );
        }

        const message =
          error.response?.data?.message ||
          error.message ||
          "Erro ao editar valor da venda no n8n";

        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status
        );
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao editar valor da venda",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
