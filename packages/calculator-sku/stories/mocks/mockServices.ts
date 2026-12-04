import { CalculatorResponse, ConfigFn, Price, PriceFn } from '../../src';
import { computeConfig } from './computeConfig';
import dnsConfig from './dnsConfig.json';
import postgresqlConfig from './postgresqlConfig.json';

/** `cpId` сервисов, для которых есть мок конфигурации. */
export const MOCK_POSTGRESQL_CP_ID = 'dbaas_postgresql';
export const MOCK_DNS_CP_ID = 'cdns';
export const MOCK_COMPUTE_CP_ID = 'eiv';

/** Конфигурации по `cpId`. JSON-литералы типизируются как `string`, поэтому приводим к модели. */
const MOCK_CONFIGS: Record<string, CalculatorResponse | undefined> = {
  [MOCK_COMPUTE_CP_ID]: computeConfig,
  [MOCK_POSTGRESQL_CP_ID]: postgresqlConfig.data as unknown as CalculatorResponse,
  [MOCK_DNS_CP_ID]: dnsConfig.data as unknown as CalculatorResponse,
};

/** Цена за месяц по `resource_spec_code` — условные значения для мока. */
const MONTH_RATES: Record<string, number | undefined> = {
  'eiv.storage#hdd': 3,
  'eiv.storage#ssd': 10,
  'paas_postgres.cpu#freetier#evolution': 0,
  'paas_postgres.cpu#business#evolution': 1500,
  'paas_postgres.cpu#standard#evolution': 900,
  'paas_postgres.ram#freetier#evolution': 0,
  'paas_postgres.ram#business#evolution': 600,
  'paas_postgres.ram#standard#evolution': 400,
  'paas_postgres.storage#nvme#evolution': 12,
  'cdns.cdns_zone#public': 50,
  'cdns.cdns_zone#private': 70,
  'cdns.cdns_zone_query#public': 0.02,
  'cdns.cdns_zone_query#external': 0.03,
};

const DAYS_IN_MONTH = 30;
const HOURS_IN_DAY = 24;

const MOCK_DELAY_MS = 300;

function delay<T>(value: T): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(value), MOCK_DELAY_MS));
}

/** Мок `configFn`: отдаёт конфигурацию из JSON без сети. */
export const mockConfigFn: ConfigFn = ({ cpId }) => delay(MOCK_CONFIGS[cpId]);

/**
 * Мок `priceFn`: считает по `MONTH_RATES` так же, как BFF — количество × множитель из правил
 * (`multiply`) × инстансы × копии. Запрос пишет в консоль, чтобы было видно множитель.
 */
export const mockPriceFn: PriceFn = ({ selected, quantity: copies = 1 }) => {
  const items = selected
    .filter(item => item.active && item.resourceSpecCode)
    .map(item => ({
      resourceSpecCode: item.resourceSpecCode as string,
      quantity: Math.max(item.quantity, 1) * (item.quantityMultiplier ?? 1) * Math.max(item.instanceCount, 1) * copies,
    }));

  console.info('mockPriceFn', items);

  const month = items.reduce((sum, item) => sum + (MONTH_RATES[item.resourceSpecCode] ?? 0) * item.quantity, 0);
  const price: Price = { month, day: month / DAYS_IN_MONTH, hour: month / DAYS_IN_MONTH / HOURS_IN_DAY };

  return delay(price);
};
