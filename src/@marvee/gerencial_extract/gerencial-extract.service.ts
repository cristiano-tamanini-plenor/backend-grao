import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { ExtractService } from "../extract/extract.service";

@Injectable()
export class GerencialExtractService {
  constructor(private readonly extractService: ExtractService) {}

  async findAll(
    companyId: number,
    filters: {
      dateStart: string;
      dateEnd: string;
      accounts?: string;
      categories?: string;
      cost_centers?: string;
      status?: string;
      page?: number;
      pageSize?: number;
    }
  ) {
    try {
      // Chamar o serviço de extrato da Marvee
      const extractData = await this.extractService.findAll(companyId, filters);

      // Tratar o retorno do extrato
      const treatedData = this.treatExtractData(
        extractData,
        filters.cost_centers
      );

      return treatedData;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao processar extrato gerencial",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private treatExtractData(data: any, costCentersFilter?: string): any {
    if (!data || !data.data || !Array.isArray(data.data)) {
      return {
        meta: data?.meta || {
          total: 0,
          per_page: 0,
          current_page: 1,
          last_page: 1,
          first_page: 1,
          first_page_url: "",
          last_page_url: "",
          next_page_url: null,
          previous_page_url: null,
          metrics: {
            total_receitas: 0,
            total_despesas: 0,
            saldo_final: 0,
            total_receitas_previsto: 0,
            total_despesas_previsto: 0,
            total_receitas_realizado: 0,
            total_despesas_realizado: 0,
          },
        },
        processedAt: new Date().toISOString(),
        data: [],
      };
    }

    // Parse do filtro de cost_centers se existir (apenas um único ID)
    const costCenterId = costCentersFilter
      ? parseInt(costCentersFilter.trim(), 10)
      : null;

    // Se houver filtro de cost_centers, filtrar os itens ANTES da transformação
    // Remover itens que não têm o cost_center_id solicitado em seus cost_centers
    let filteredData = data.data;
    if (costCenterId !== null && !isNaN(costCenterId)) {
      filteredData = data.data.filter((item: any) => {
        const costCenters = item?.installment?.document?.cost_centers || [];

        // Se o item não tem cost_centers, não incluir quando há filtro
        if (!costCenters || costCenters.length === 0) {
          return false;
        }

        // Verificar se algum cost_center do item corresponde ao filtro
        return costCenters.some(
          (cc: any) => cc.cost_center_id === costCenterId
        );
      });
    }

    // Array para armazenar os novos itens transformados
    const transformedData: any[] = [];

    // Iterar sobre cada item do data filtrado
    for (const item of filteredData) {
      // Verificar se o item tem cost_centers
      const costCenters = item?.installment?.document?.cost_centers || [];

      // Se não houver cost_centers, manter o item original (sem cost_center)
      // Mas isso só acontece se não houver filtro de cost_centers
      if (!costCenters || costCenters.length === 0) {
        if (costCenterId === null) {
          transformedData.push(this.transformItem(item, null, null));
        }
        continue;
      }

      // Para cada cost_center, criar um novo item
      for (const costCenter of costCenters) {
        // Se houver filtro de cost_centers, verificar se este cost_center deve ser incluído
        if (
          costCenterId !== null &&
          costCenter.cost_center_id !== costCenterId
        ) {
          continue;
        }

        const transformedItem = this.transformItem(item, costCenter, null);
        transformedData.push(transformedItem);
      }
    }

    // Atualizar o total no meta baseado nos itens transformados
    const updatedMeta = {
      ...data.meta,
      total: transformedData.length,
    };

    return {
      meta: updatedMeta,
      processedAt: new Date().toISOString(),
      data: transformedData,
    };
  }

  private transformItem(
    item: any,
    costCenter: any | null,
    costCenterIds: number[] | null = null
  ): any {
    // Se não houver cost_center, retornar o item original sem os objetos account, nfse e treasury
    if (!costCenter) {
      const { account, nfse, treasury, ...itemWithoutUnwantedFields } = item;
      return itemWithoutUnwantedFields;
    }

    // Criar uma cópia do item sem o array de cost_centers e sem os objetos account, nfse e treasury
    const { account, nfse, treasury, ...itemWithoutUnwantedFields } = item;
    const transformedItem: any = {
      ...itemWithoutUnwantedFields,
    };

    // Remover o array de cost_centers do documento
    if (transformedItem.installment?.document?.cost_centers) {
      const { cost_centers, ...documentWithoutCostCenters } =
        transformedItem.installment.document;
      transformedItem.installment.document = documentWithoutCostCenters;
    }

    // Achatas as informações do cost_center no nível principal
    transformedItem.id = costCenter.id;
    transformedItem.cost_center_id = costCenter.cost_center_id;
    transformedItem.name = costCenter.name;
    transformedItem.percentage = costCenter.percentage;
    transformedItem.value = costCenter.value;

    // Adicionar informações do installment
    if (item.installment) {
      transformedItem.installment_id = item.installment.id;
      transformedItem.installment = item.installment.installment;
      transformedItem.due_date = item.installment.expiration_date;
    }

    // Adicionar informações da categoria
    if (item.installment?.document?.category_level_3) {
      transformedItem.category_id =
        item.installment.document.category_level_3.id;
      transformedItem.category_structure =
        item.installment.document.category_level_3.structure;
      transformedItem.category_description =
        item.installment.document.category_level_3.description;
    }

    if (item.installment?.document?.category_level_2) {
      transformedItem.category_group_id =
        item.installment.document.category_level_2.id;
      transformedItem.category_group_structure =
        item.installment.document.category_level_2.structure;
      transformedItem.category_group_description =
        item.installment.document.category_level_2.description;
    }

    if (item.installment?.document?.category_level_1) {
      transformedItem.category_father_id =
        item.installment.document.category_level_1.id;
      transformedItem.category_father_structure =
        item.installment.document.category_level_1.structure;
      transformedItem.category_father_description =
        item.installment.document.category_level_1.description;
    }

    // Adicionar informações do status
    transformedItem.status_installment = item.status;

    // Adicionar informações do documento
    if (item.installment?.document) {
      transformedItem.document_id = item.installment.document.id;
      transformedItem.document_generation_date =
        item.installment.document.generation_date;
      transformedItem.document_code = item.installment.document.code;
      transformedItem.original_value = item.installment.document.original_value;
      transformedItem.additional_value =
        item.installment.document.additional_value;
      transformedItem.discount_value = item.installment.document.discount_value;
      transformedItem.movement_value = item.installment.document.value;
      transformedItem.comment = item.installment.document.comment;
    }

    // Adicionar informações do installment (valores e datas)
    if (item.installment) {
      transformedItem.expiration_date = item.installment.expiration_date;
      transformedItem.payment_date = item.installment.payment_date;
      transformedItem.balance_value = item.installment.balance_value;
    }

    // Adicionar informações de people
    if (item.installment?.document?.people) {
      transformedItem.people_id = item.installment.document.people.id;
      transformedItem.people_entity_type =
        item.installment.document.people.entity_type;
      transformedItem.people_cnpjcpf = item.installment.document.people.cnpjcpf;
      transformedItem.people_name = item.installment.document.people.name;
      transformedItem.people_fantasy_name =
        item.installment.document.people.fantasy_name;
    }

    // Adicionar informações de nfse (apenas os campos, não o objeto completo)
    if (item.nfse) {
      transformedItem.nfse_number = item.nfse.number;
      transformedItem.nfse_generate_date = item.nfse.generate_date;
    }

    // Garantir que account, nfse e treasury não estejam no objeto final
    delete transformedItem.account;
    delete transformedItem.nfse;
    delete transformedItem.treasury;

    return transformedItem;
  }
}
