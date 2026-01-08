import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import { CustomersService } from '../customers/customers.service';
import { AsaasApiService } from '../integration/services/asaas-api.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly customersService: CustomersService,
    private readonly asaasApiService: AsaasApiService,
  ) {}

  async findAll(filters: Record<string, any>, token: string) {
    try {
      // Extrair filtros de data de criação (não suportados pela API, serão aplicados depois)
      let dateStart: string | undefined;
      let dateEnd: string | undefined;

      // Construir query params, removendo valores undefined/null/vazios
      const queryParams: Record<string, string> = {};

      // Parâmetros suportados pela API do Asaas para subscriptions:
      // offset, limit, customer, customerGroupName, billingType, status,
      // deletedOnly, includeDeleted, externalReference, order, sort, pageSize
      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') {
          return;
        }

        // Processar objetos aninhados (ex: dateCreated: { ge: "...", le: "..." })
        if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
          Object.entries(value).forEach(([nestedKey, nestedValue]) => {
            if (nestedValue !== undefined && nestedValue !== null && nestedValue !== '') {
              // Extrair filtros de data de criação
              if (key === 'dateCreated') {
                if (nestedKey === 'ge') {
                  dateStart = String(nestedValue);
                } else if (nestedKey === 'le') {
                  dateEnd = String(nestedValue);
                }
              }
            }
          });
        } else {
          // Verificar se é dateCreated[ge] ou dateCreated[le] direto
          if (key === 'dateCreated[ge]') {
            dateStart = String(value);
          } else if (key === 'dateCreated[le]') {
            dateEnd = String(value);
          } else {
            // Converter valor para string e adicionar aos query params
            queryParams[key] = String(value);
          }
        }
      });

      // Validar limit máximo (API do Asaas aceita no máximo 100)
      if (queryParams.limit && parseInt(queryParams.limit) > 100) {
        queryParams.limit = '100';
      }

      // Usar axios params para construir a query string automaticamente
      const asaasApi = this.asaasApiService.createApiInstance(token);
      const response = await asaasApi.get('/subscriptions', {
        params: queryParams,
      });

      let subscriptionsData = response.data;

      // Aplicar filtro de data de criação se fornecido (após receber a resposta)
      if (subscriptionsData?.data && Array.isArray(subscriptionsData.data)) {
        // Filtrar por data de criação se os filtros foram fornecidos
        if (dateStart || dateEnd) {
          subscriptionsData.data = subscriptionsData.data.filter((subscription: any) => {
            if (!subscription.dateCreated) {
              return false; // Se não tiver data de criação, excluir
            }

            const subscriptionDate = new Date(subscription.dateCreated);
            subscriptionDate.setHours(0, 0, 0, 0); // Normalizar para início do dia

            if (dateStart) {
              const startDate = new Date(dateStart);
              startDate.setHours(0, 0, 0, 0);
              if (subscriptionDate < startDate) {
                return false;
              }
            }

            if (dateEnd) {
              const endDate = new Date(dateEnd);
              endDate.setHours(23, 59, 59, 999); // Normalizar para fim do dia
              if (subscriptionDate > endDate) {
                return false;
              }
            }

            return true;
          });

          // Atualizar o total após o filtro
          if (subscriptionsData.hasMore !== undefined) {
            subscriptionsData.hasMore = subscriptionsData.data.length === (queryParams.limit ? parseInt(queryParams.limit) : 100);
          }
        }

        // Enriquecer com informações do cliente
        // Coletar IDs únicos de clientes
        const customerIds = new Set<string>();
        subscriptionsData.data.forEach((subscription: any) => {
          if (subscription.customer && typeof subscription.customer === 'string') {
            customerIds.add(subscription.customer);
          }
        });

        // Buscar todos os clientes em paralelo
        const customerPromises = Array.from(customerIds).map(async (customerId) => {
          try {
            const customer = await this.customersService.findOne(customerId, token);
            return { customerId, customer };
          } catch (error) {
            // Se falhar ao buscar o cliente, retorna null para não quebrar a resposta
            return { customerId, customer: null };
          }
        });

        const customersMap = new Map<string, any>();
        const customerResults = await Promise.all(customerPromises);
        customerResults.forEach(({ customerId, customer }) => {
          if (customer) {
            customersMap.set(customerId, customer);
          }
        });

        // Enriquecer cada assinatura com os dados do cliente
        subscriptionsData.data = subscriptionsData.data.map((subscription: any) => {
          // Adicionar dados do cliente
          let enrichedSubscription = { ...subscription };
          if (subscription.customer && customersMap.has(subscription.customer)) {
            const customerData = customersMap.get(subscription.customer);
            enrichedSubscription = {
              ...enrichedSubscription,
              customerData: {
                id: customerData.id,
                name: customerData.name,
                email: customerData.email,
                cpfCnpj: customerData.cpfCnpj,
                phone: customerData.phone,
                mobilePhone: customerData.mobilePhone,
              },
            };
          }

          return enrichedSubscription;
        });
      }

      return subscriptionsData;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status 
          ? Number(error.response.status) 
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = error.response?.data?.message || error.message || 'Erro ao consultar assinaturas no Asaas';
        
        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status,
        );
      }

      throw new HttpException(
        {
          message: 'Erro inesperado ao consultar assinaturas',
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

