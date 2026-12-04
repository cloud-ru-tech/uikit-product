import { describe, expect, it } from 'vitest';

import dnsConfig from '../../stories/mocks/dnsConfig.json';
import postgresqlConfig from '../../stories/mocks/postgresqlConfig.json';
import { AttributeConstraintRule, CalculatorResponse, Resource, SkuValue } from '../types';
import {
  applySelection,
  getAllValues,
  getBlockModel,
  getInitialState,
  getQuantityDomains,
  getRuleConstraints,
  getSelectedSkus,
  getSelection,
  prepareResources,
  restoreState,
} from '../utils';

const str = (string_value: string): SkuValue => ({ kind: 'VALUE_KIND_STRING', string_value });
const int = (int_value: string): SkuValue => ({ kind: 'VALUE_KIND_INT', int_value });

const characteristic = (id: string, int_name: string, display_order: number) => ({
  id,
  name: '',
  description: '',
  display_order,
  required: display_order === 1,
  value_kind: 'VALUE_KIND_STRING' as const,
  int_name,
});

const resource = (id: string, int_name: string, display_order: number, typeId: string, typeIntName: string) => ({
  id,
  product_id: 'postgres',
  name: int_name,
  int_name,
  instance_count_min: 1,
  instance_count_max: 1,
  quantity_min: 0,
  required: true,
  display_order,
  characteristics: [characteristic(typeId, typeIntName, 1)],
  sku_list: ['business', 'standard'].map(type => ({
    id: `${id}:${type}`,
    characteristic_values: [{ characteristic_id: typeId, value: str(type) }],
    resource_spec_code: `${int_name}#${type}`,
  })),
});

const cpu: Resource = {
  ...resource('cpu', 'dbaas_postgresql_cpu', 1, 'cpu-type', 'postgresql_type'),
  characteristics: [
    characteristic('cpu-type', 'postgresql_type', 1),
    // Пустой id, значений в SKU нет — значения только из правил.
    characteristic('', 'deploy_type', 2),
  ],
};
const ram: Resource = resource('ram', 'dbaas_postgresql_ram', 2, 'ram-type', 'postgres_ram_type');

const cpuType = (value: string) => ({
  resource_attribute: {
    resource_int_name: 'dbaas_postgresql_cpu',
    attribute_kind: 'ATTRIBUTE_KIND_CHARACTERISTIC' as const,
    characteristic_int_name: 'postgresql_type',
  },
  value: str(value),
});

const deployType = (value: string) => ({
  resource_attribute: {
    resource_int_name: 'dbaas_postgresql_cpu',
    attribute_kind: 'ATTRIBUTE_KIND_CHARACTERISTIC' as const,
    characteristic_int_name: 'deploy_type',
  },
  value: str(value),
});

const quantity = (resourceIntName: string) => ({
  resource_int_name: resourceIntName,
  attribute_kind: 'ATTRIBUTE_KIND_QUANTITY' as const,
});

const rules: AttributeConstraintRule[] = [
  {
    conditions: [cpuType('business')],
    actions: [
      { resource_attribute: quantity('dbaas_postgresql_cpu'), value_setup: { enum: { values: ['4', '8'].map(int) } } },
    ],
  },
  {
    conditions: [cpuType('standard')],
    actions: [
      { resource_attribute: quantity('dbaas_postgresql_cpu'), value_setup: { enum: { values: ['1', '2'].map(int) } } },
    ],
  },
  {
    conditions: [deployType('Single')],
    actions: [{ resource_attribute: quantity('dbaas_postgresql_ram'), value_setup: { multiply: 1 } }],
  },
  {
    conditions: [deployType('Master/Replica')],
    actions: [{ resource_attribute: quantity('dbaas_postgresql_ram'), value_setup: { multiply: 2 } }],
  },
];

const resources = prepareResources([cpu, ram], rules);
const [preparedCpu] = resources;
const DEPLOY_TYPE_ID = '#int_name:deploy_type';

describe('характеристика со значениями только из правил', () => {
  it('получают id из int_name и значения из правил в их порядке', () => {
    const deployType = preparedCpu.characteristics[1];

    expect(deployType.id).toBe(DEPLOY_TYPE_ID);
    expect(getAllValues(preparedCpu, DEPLOY_TYPE_ID)).toEqual(['Single', 'Master/Replica']);
    // Значения из правил дополняют SKU, дубли не появляются.
    expect(getAllValues(preparedCpu, 'cpu-type')).toEqual(['business', 'standard']);
  });

  it('не пересоздают ресурсы, которые правила не упоминают, и кэшируются', () => {
    expect(resources[1]).toBe(ram);
    expect(prepareResources([cpu, ram], rules)).not.toBe(resources);

    const input = [cpu, ram];
    expect(prepareResources(input, rules)).toBe(prepareResources(input, rules));
  });

  it('по дефолту берут первое значение и не мешают выбору SKU', () => {
    const selection = getSelection(getInitialState(resources, rules), preparedCpu);

    expect(selection.values[DEPLOY_TYPE_ID]).toBe('Single');
    expect(selection.selectedSkuId).toBe('cpu:business');
  });

  it('клик меняет только значение, SKU остаётся', () => {
    const state = applySelection(
      resources,
      getInitialState(resources, rules),
      'cpu',
      DEPLOY_TYPE_ID,
      'Master/Replica',
      rules,
    );
    const selection = getSelection(state, preparedCpu);

    expect(selection.values[DEPLOY_TYPE_ID]).toBe('Master/Replica');
    expect(selection.selectedSkuId).toBe('cpu:business');
  });

  it('значение сохраняется при смене обычной характеристики', () => {
    let state = applySelection(
      resources,
      getInitialState(resources, rules),
      'cpu',
      DEPLOY_TYPE_ID,
      'Master/Replica',
      rules,
    );
    state = applySelection(resources, state, 'cpu', 'cpu-type', 'standard', rules);
    const selection = getSelection(state, preparedCpu);

    expect(selection.selectedSkuId).toBe('cpu:standard');
    expect(selection.values[DEPLOY_TYPE_ID]).toBe('Master/Replica');
  });

  it('отдаёт опции в модель блока, все доступны', () => {
    const state = getInitialState(resources, rules);
    const constraints = getRuleConstraints(resources, state, rules);
    const block = getBlockModel(preparedCpu, getSelection(state, preparedCpu), 'strict', constraints);
    const deployType = block.characteristics.find(item => item.characteristic.id === DEPLOY_TYPE_ID);

    expect(deployType?.options).toEqual([
      { value: 'Single', label: 'Single', selected: true, available: true, disabled: false },
      { value: 'Master/Replica', label: 'Master/Replica', selected: false, available: true, disabled: false },
    ]);
    // Характеристика из SKU не страдает от характеристики из правил.
    expect(block.characteristics[0].options.every(option => option.available)).toBe(true);
  });

  it('multiply из правил попадает в множитель quantity', () => {
    const initial = getInitialState(resources, rules);
    const doubled = applySelection(resources, initial, 'cpu', DEPLOY_TYPE_ID, 'Master/Replica', rules);
    const ramMultiplier = (state: typeof initial) =>
      getSelectedSkus(resources, state, rules).find(item => item.resourceId === 'ram')?.quantityMultiplier;

    expect(ramMultiplier(initial)).toBe(1);
    expect(ramMultiplier(doubled)).toBe(2);
  });

  it('восстанавливает сохранённое значение и отбрасывает неизвестное', () => {
    const saved = applySelection(
      resources,
      getInitialState(resources, rules),
      'cpu',
      DEPLOY_TYPE_ID,
      'Master/Replica',
      rules,
    );
    expect(getSelection(restoreState(resources, saved, rules), preparedCpu).values[DEPLOY_TYPE_ID]).toBe(
      'Master/Replica',
    );

    const broken = { ...saved, cpu: { ...saved.cpu, values: { ...saved.cpu.values, [DEPLOY_TYPE_ID]: 'Cluster' } } };
    expect(getSelection(restoreState(resources, broken, rules), preparedCpu).values[DEPLOY_TYPE_ID]).toBe('Single');
  });
});

describe('опции количества из правил', () => {
  const optionValues = (type: string) => {
    const state = applySelection(resources, getInitialState(resources, rules), 'cpu', 'cpu-type', type, rules);
    const constraints = getRuleConstraints(resources, state, rules);
    const domain = getQuantityDomains(resources, rules)[preparedCpu.id];
    const block = getBlockModel(preparedCpu, getSelection(state, preparedCpu), 'hierarchical', constraints, domain);

    return block.quantityOptions?.map(option => [option.value, option.selected]);
  };

  it('показывают только значения для выбранного режима', () => {
    expect(optionValues('business')).toEqual([
      ['4', true],
      ['8', false],
    ]);
    expect(optionValues('standard')).toEqual([
      ['1', true],
      ['2', false],
    ]);
  });
});

describe('значения из SKU и правил вместе (DNS)', () => {
  const config = dnsConfig.data as unknown as CalculatorResponse;
  const dnsResources = prepareResources(config.resources, config.rules);
  const [query, zone] = dnsResources;
  const ZONE_TYPE = zone.characteristics[0].id;
  const QUERY_TYPE = query.characteristics[0].id;

  const select = (value: string) =>
    applySelection(dnsResources, getInitialState(dnsResources, config.rules), zone.id, ZONE_TYPE, value, config.rules);

  it('сначала значения из SKU, потом из правил', () => {
    expect(getAllValues(zone, ZONE_TYPE)).toEqual(['private', 'public', 'DNS-сервер']);
    expect(getAllValues(query, QUERY_TYPE)).toEqual([
      'external_domain_zone',
      'public_domain_zone',
      'private_domain_zone',
    ]);
  });

  it('значение из SKU выбирает SKU и через правило выставляет SKU зависимому ресурсу', () => {
    const state = select('public');

    expect(getSelection(state, zone).selectedSkuId).toBe('b09df19d-121a-47ff-bf14-ea6515657229');
    expect(getSelection(state, query).values[QUERY_TYPE]).toBe('public_domain_zone');
    expect(getSelection(state, query).selectedSkuId).toBe('a6df1f9d-4125-4660-a217-67c2ea1664c9');
  });

  it('значение только из правил выбирается, но SKU у него нет', () => {
    const state = select('DNS-сервер');

    expect(getSelection(state, zone).values[ZONE_TYPE]).toBe('DNS-сервер');
    expect(getSelection(state, zone).selectedSkuId).toBeNull();
    expect(getSelection(state, query).values[QUERY_TYPE]).toBe('external_domain_zone');
  });

  it('правило выставляет значение, которого нет в SKU', () => {
    const state = select('private');
    const selection = getSelection(state, query);

    expect(selection.values[QUERY_TYPE]).toBe('private_domain_zone');
    expect(selection.selectedSkuId).toBeNull();
  });

  it('значение из правил всегда доступно и подписано самим значением', () => {
    const state = select('public');
    const block = getBlockModel(zone, getSelection(state, zone), 'strict');

    expect(block.characteristics[0].options.map(({ label, available }) => [label, available])).toEqual([
      ['Приватная зона', true],
      ['Публичная зона', true],
      ['DNS-сервер', true],
    ]);
  });

  it('восстанавливает выбор без SKU', () => {
    const saved = select('DNS-сервер');
    const restored = getSelection(restoreState(dnsResources, saved, config.rules), zone);

    expect(restored.values[ZONE_TYPE]).toBe('DNS-сервер');
    expect(restored.selectedSkuId).toBeNull();
  });
});

describe('range из правил сужает границы степпера количества (PostgreSQL)', () => {
  const config = postgresqlConfig.data as unknown as CalculatorResponse;
  const { rules } = config;
  const pgResources = prepareResources(config.resources, rules);
  const pgCpu = pgResources.find(item => item.int_name === 'dbaas_postgresql_cpu') as Resource;
  const storage = pgResources.find(item => item.int_name === 'storage_on_network_ssd_posgresql') as Resource;
  const CPU_TYPE_ID = pgCpu.characteristics[0].id;

  const storageBlock = (type: string) => {
    const state = applySelection(pgResources, getInitialState(pgResources, rules), pgCpu.id, CPU_TYPE_ID, type, rules);
    const constraints = getRuleConstraints(pgResources, state, rules);
    return getBlockModel(storage, getSelection(state, storage), 'hierarchical', constraints);
  };

  it('business — 40..16000, значение прижато к min', () => {
    const block = storageBlock('business');

    expect(block.quantityRange).toEqual({ min: 40, max: 16000 });
    expect(block.quantity).toBe(40);
  });

  it('standard — 10..2000', () => {
    expect(storageBlock('standard').quantityRange).toEqual({ min: 10, max: 2000 });
  });
});
