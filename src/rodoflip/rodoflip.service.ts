import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  FreightImport,
  FreightImportStatus,
} from "./entities/freight-import.entity";
import {
  FreightImportItem,
  FreightImportItemStatus,
} from "./entities/freight-import-item.entity";
import { writeFileSync, existsSync, mkdirSync, unlinkSync } from "fs";
import { join } from "path";
import { parse } from "csv-parse/sync";
import { TokenPayloadDto } from "../auth/dto/token-payload.dto";
import axios from "axios";

@Injectable()
export class RodoflipService {
  private readonly uploadPath = join(
    process.cwd(),
    "public",
    "uploads",
    "freight-imports"
  );
  private readonly maxSize = 10 * 1024 * 1024; // 10MB
  private readonly allowedTypes = ["text/csv", "application/vnd.ms-excel"];

  constructor(
    @InjectRepository(FreightImport)
    private readonly freightImportRepository: Repository<FreightImport>,
    @InjectRepository(FreightImportItem)
    private readonly freightImportItemRepository: Repository<FreightImportItem>
  ) {
    // Criar diretório se não existir
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async uploadAndProcessCSV(
    file: Express.Multer.File,
    companyId: number,
    tokenPayload: TokenPayloadDto
  ) {
    try {
      // Validar arquivo
      this.validateFile(file);

      // Salvar arquivo
      const fileUrl = await this.saveFile(file, companyId);

      // Criar registro de importação
      const freightImport = this.freightImportRepository.create({
        company_id: companyId,
        import_date: new Date(),
        user_id: tokenPayload.userId,
        file_url: fileUrl,
        status: FreightImportStatus.PENDING,
      });

      const savedImport =
        await this.freightImportRepository.save(freightImport);

      try {
        // Processar CSV
        await this.processCSV(file.buffer, savedImport.id);

        // Não atualizar status automaticamente - será atualizado quando todos os itens forem importados no Marvee
        // O status permanece como PENDING até que 100% dos itens estejam com import_status = "imported"

        // Buscar importação atualizada com itens para calcular progresso
        const updatedImport = await this.freightImportRepository.findOne({
          where: { id: savedImport.id },
          relations: ["items"],
        });

        const progress = this.calculateImportProgress(updatedImport);

        return {
          ...updatedImport,
          import_progress: progress,
          message: "Arquivo importado com sucesso",
        };
      } catch (error) {
        // Se houver erro no processamento, manter status como pendente
        throw new BadRequestException(
          `Erro ao processar CSV: ${error.message}`
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao fazer upload do arquivo: ${error.message}`
      );
    }
  }

  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException("Arquivo não fornecido");
    }

    if (
      !this.allowedTypes.includes(file.mimetype) &&
      !file.originalname.endsWith(".csv")
    ) {
      throw new BadRequestException(
        `Tipo de arquivo não suportado. Apenas arquivos CSV são aceitos.`
      );
    }

    if (file.size > this.maxSize) {
      throw new BadRequestException(
        `Arquivo muito grande. Tamanho máximo: ${this.maxSize / (1024 * 1024)}MB`
      );
    }
  }

  private async saveFile(
    file: Express.Multer.File,
    companyId: number
  ): Promise<string> {
    const timestamp = Date.now();
    const filename = `freight-import-${companyId}-${timestamp}.csv`;
    const filepath = join(this.uploadPath, filename);

    writeFileSync(filepath, file.buffer);

    return `/uploads/freight-imports/${filename}`;
  }

  private async processCSV(
    buffer: Buffer,
    freightImportId: number
  ): Promise<void> {
    try {
      // Parse CSV (delimitador é ponto e vírgula)
      const records = parse(buffer.toString("utf-8"), {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        delimiter: ";", // CSV usa ponto e vírgula como delimitador
      }) as Record<string, string>[];

      if (!records || records.length === 0) {
        throw new BadRequestException("CSV vazio ou sem dados válidos");
      }

      // Validar apenas as colunas obrigatórias (existem outras colunas que não serão usadas)
      const requiredColumns = ["id"]; // Apenas o ID é obrigatório
      const optionalColumns = [
        "Status", // Com S maiúsculo no CSV
        "status", // Também aceita minúsculo
        "Tipo Ct-e",
        "Número Remessa",
        "Cliente",
        "Número CTE",
        "Série CTE",
        "Chave CTE",
        "CFOP",
        "Valor CTE",
        "Valor ICMS",
        "Data Emissão",
        "Serviço",
        "CNPJ Tomador",
        "Razao Tomador",
      ];

      const firstRecord = records[0];
      const csvColumns = Object.keys(firstRecord);

      // Verificar se a coluna obrigatória está presente
      const missingRequired = requiredColumns.filter(
        (col) => !csvColumns.includes(col)
      );

      if (missingRequired.length > 0) {
        throw new BadRequestException(
          `Coluna obrigatória faltando no CSV: ${missingRequired.join(", ")}`
        );
      }

      // Buscar todos os sislogica_id existentes para evitar duplicatas
      const existingItems = await this.freightImportItemRepository.find({
        select: ["sislogica_id"],
      });
      const existingSislogicaIds = new Set(
        existingItems.map((item) => item.sislogica_id)
      );

      // Processar cada linha
      const itemsToInsert: Partial<FreightImportItem>[] = [];
      const skippedIds: string[] = [];

      for (const record of records) {
        const sislogicaId = record.id?.trim();

        // Validar se tem id_sislogica
        if (!sislogicaId) {
          continue; // Pular linhas sem ID
        }

        // Verificar se já existe
        if (existingSislogicaIds.has(sislogicaId)) {
          skippedIds.push(sislogicaId);
          continue;
        }

        // Função auxiliar para limpar valores com aspas (ex: ="35251240799562000242570020000183021000183021")
        const cleanValue = (val: string | undefined): string | null => {
          if (!val) return null;
          let cleaned = val.trim();
          // Remove =" no início e " no fim
          cleaned = cleaned.replace(/^="?/, "").replace(/"?$/, "");
          return cleaned || null;
        };

        // Converter valores (pega pelo nome da coluna, ignora colunas extras)
        const item: Partial<FreightImportItem> = {
          freight_import_id: freightImportId,
          sislogica_id: sislogicaId,
          // Status do CT-e (do CSV) - pode vir como "Status" (maiúsculo) ou "status" (minúsculo)
          cte_status: cleanValue(record["Status"] || record["status"]),
          // Status de importação (padrão: pending)
          import_status: FreightImportItemStatus.PENDING,
          // Marvee ID será preenchido quando enviado para o sistema
          marvee_id: null,
          cte_type: cleanValue(record["Tipo Ct-e"]),
          remessa_number: cleanValue(record["Número Remessa"]),
          customer: cleanValue(record["Cliente"]),
          cte_number: cleanValue(record["Número CTE"]),
          cte_series: cleanValue(record["Série CTE"]),
          cte_key: cleanValue(record["Chave CTE"]),
          cfop: cleanValue(record["CFOP"]),
          cte_value: this.parseDecimal(record["Valor CTE"]),
          icms_value: this.parseDecimal(record["Valor ICMS"]),
          generation_date: this.parseDate(record["Data Emissão"]),
          service: cleanValue(record["Serviço"]),
          cnpj_taker: cleanValue(record["CNPJ Tomador"]),
          taker_name: cleanValue(record["Razao Tomador"]),
        };

        itemsToInsert.push(item);
        existingSislogicaIds.add(sislogicaId); // Adicionar ao set para evitar duplicatas no mesmo batch
      }

      if (itemsToInsert.length === 0) {
        throw new BadRequestException(
          "Nenhum item válido para importar. Todos os IDs já existem ou estão vazios."
        );
      }

      // Inserir em lote
      if (itemsToInsert.length > 0) {
        await this.freightImportItemRepository.insert(itemsToInsert);
      }

      // Log de itens pulados se houver
      if (skippedIds.length > 0) {
        console.warn(
          `Foram pulados ${skippedIds.length} itens com IDs já existentes: ${skippedIds.slice(0, 10).join(", ")}${skippedIds.length > 10 ? "..." : ""}`
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao processar CSV: ${error.message}`);
    }
  }

  private parseDecimal(value: string | undefined): number | null {
    if (!value || value.trim() === "") {
      return null;
    }

    // Remover aspas e caracteres especiais (ex: ="6544,23")
    let cleaned = value.toString().trim();
    cleaned = cleaned.replace(/^="?/, "").replace(/"?$/, ""); // Remove =" no início e " no fim
    cleaned = cleaned.replace(/[^\d,.-]/g, ""); // Remove caracteres não numéricos exceto ponto, vírgula e sinal

    // Se estiver vazio após limpeza, retorna null
    if (!cleaned) {
      return null;
    }

    // Substituir vírgula por ponto (formato brasileiro)
    const normalized = cleaned.replace(",", ".");

    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? null : parsed;
  }

  private parseDate(value: string | undefined): Date | null {
    if (!value || value.trim() === "") {
      return null;
    }

    let dateStr = value.trim();

    // Remover hora se existir (formato: "01/12/2025 | 11:19:42")
    if (dateStr.includes("|")) {
      dateStr = dateStr.split("|")[0].trim();
    }

    // Tentar diferentes formatos de data
    const dateFormats = [
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
      /^\d{2}\/\d{2}\/\d{2}$/, // DD/MM/YY
    ];

    // Se for formato YYYY-MM-DD
    if (dateFormats[0].test(dateStr)) {
      return new Date(dateStr);
    }

    // Se for formato DD/MM/YYYY
    if (dateFormats[1].test(dateStr)) {
      const [day, month, year] = dateStr.split("/");
      return new Date(`${year}-${month}-${day}`);
    }

    // Se for formato DD/MM/YY
    if (dateFormats[2].test(dateStr)) {
      const [day, month, year] = dateStr.split("/");
      const fullYear = parseInt(year) < 50 ? `20${year}` : `19${year}`;
      return new Date(`${fullYear}-${month}-${day}`);
    }

    // Tentar parse direto
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  async findAll(companyId: number) {
    const imports = await this.freightImportRepository.find({
      where: { company_id: companyId },
      order: { createdAt: "DESC" },
      relations: ["items"],
    });

    // Adicionar progresso calculado para cada importação
    return imports.map((imp) => ({
      ...imp,
      import_progress: this.calculateImportProgress(imp),
    }));
  }

  async findOne(companyId: number, id: number) {
    const freightImport = await this.freightImportRepository.findOne({
      where: { id, company_id: companyId },
      relations: ["items", "company"],
    });

    if (!freightImport) {
      throw new NotFoundException(
        `Importação de frete com ID ${id} não encontrada para a empresa ${companyId}`
      );
    }

    const progress = this.calculateImportProgress(freightImport);

    return {
      ...freightImport,
      import_progress: progress,
    };
  }

  /**
   * Calcula o progresso de importação baseado nos itens
   * Retorna um objeto com porcentagem, total de itens e quantidade importada
   */
  private calculateImportProgress(freightImport: FreightImport): {
    percentage: number;
    total: number;
    imported: number;
    pending: number;
  } {
    if (!freightImport.items || freightImport.items.length === 0) {
      return {
        percentage: 0,
        total: 0,
        imported: 0,
        pending: 0,
      };
    }

    const total = freightImport.items.length;
    const imported = freightImport.items.filter(
      (item) => item.import_status === FreightImportItemStatus.IMPORTED
    ).length;
    const pending = total - imported;
    const percentage = total > 0 ? Math.round((imported / total) * 100) : 0;

    return {
      percentage,
      total,
      imported,
      pending,
    };
  }

  /**
   * Atualiza o status da importação baseado no progresso dos itens
   * Se 100% dos itens estiverem importados, muda o status para IMPORTED
   */
  async updateImportStatusIfComplete(freightImportId: number): Promise<void> {
    const freightImport = await this.freightImportRepository.findOne({
      where: { id: freightImportId },
      relations: ["items"],
    });

    if (!freightImport) {
      return;
    }

    const progress = this.calculateImportProgress(freightImport);

    // Se 100% dos itens estiverem importados e o status ainda for PENDING, atualizar
    if (
      progress.percentage === 100 &&
      freightImport.status === FreightImportStatus.PENDING
    ) {
      freightImport.status = FreightImportStatus.IMPORTED;
      await this.freightImportRepository.save(freightImport);
    }
  }

  async processImportToMarvee(
    companyId: number,
    freightImportId: number
  ): Promise<{ message: string; processed: number; total: number }> {
    // Verificar se a importação existe e pertence à empresa
    const freightImport = await this.findOne(companyId, freightImportId);

    // Buscar itens pendentes (marvee_id = null)
    const pendingItems = await this.freightImportItemRepository.find({
      where: {
        freight_import_id: freightImportId,
        marvee_id: null,
      },
      order: { id: "ASC" },
    });

    if (pendingItems.length === 0) {
      return {
        message: "Não há itens pendentes para processar",
        processed: 0,
        total: 0,
      };
    }

    let processedCount = 0;
    const webhookUrl = "https://n8n.franquia-tsa.com.br/webhook/import-ctes";

    // Processar cada item sequencialmente
    for (const item of pendingItems) {
      try {
        // Montar payload para o webhook
        const payload = {
          sislogica_id: item.sislogica_id,
          cte_status: item.cte_status,
          cte_type: item.cte_type,
          remessa_number: item.remessa_number,
          customer: item.customer,
          cte_number: item.cte_number,
          cte_series: item.cte_series,
          cte_key: item.cte_key,
          cfop: item.cfop,
          cte_value: item.cte_value,
          icms_value: item.icms_value,
          generation_date: item.generation_date,
          service: item.service,
          cnpj_taker: item.cnpj_taker,
          taker_name: item.taker_name,
        };

        // Enviar para o webhook
        const response = await axios.post(webhookUrl, payload);

        // Extrair marvee_id da resposta (assumindo que vem em response.data.id ou response.data.marvee_id)
        const marveeId =
          response.data?.id ||
          response.data?.marvee_id ||
          response.data?.data?.id;

        if (marveeId) {
          // Atualizar o item com o marvee_id e marcar como importado
          item.marvee_id = String(marveeId);
          item.import_status = FreightImportItemStatus.IMPORTED;
          await this.freightImportItemRepository.save(item);
          processedCount++;
        } else {
          console.error(
            `Não foi possível extrair marvee_id da resposta para o item ${item.id}`,
            response.data
          );
        }
      } catch (error) {
        console.error(
          `Erro ao processar item ${item.id} para Marvee:`,
          error.message
        );
        // Continuar processando os próximos itens mesmo se houver erro
      }
    }

    // Atualizar status da importação se todos os itens foram processados
    await this.updateImportStatusIfComplete(freightImportId);

    return {
      message: `Processados ${processedCount} de ${pendingItems.length} itens`,
      processed: processedCount,
      total: pendingItems.length,
    };
  }

  async delete(companyId: number, id: number) {
    const freightImport = await this.findOne(companyId, id);

    // Deletar arquivo físico se existir
    if (freightImport.file_url) {
      const filepath = join(process.cwd(), "public", freightImport.file_url);
      if (existsSync(filepath)) {
        unlinkSync(filepath);
      }
    }

    // Deletar itens relacionados (cascade)
    await this.freightImportItemRepository.delete({
      freight_import_id: id,
    });

    // Deletar importação
    await this.freightImportRepository.delete(id);

    return { message: "Importação deletada com sucesso" };
  }
}
