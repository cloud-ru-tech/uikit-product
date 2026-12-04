import { Meta, StoryFn, StoryObj } from '@storybook/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { EvolutionComputeSVG } from '@cloud-ru/uikit-product-icons';
import { AdaptiveFieldText } from '@cloud-ru/uikit-product-mobile-fields';

import componentChangelog from '../CHANGELOG.md';
import componentPackage from '../package.json';
import componentReadme from '../README.md';
import {
  CalculatorSku,
  CalculatorSkuLocaleProvider,
  CalculatorSkuProps,
  CartItem,
  ConfigFnProps,
  getConfigFn,
  getPriceFn,
  PriceFn,
  SelectedSku,
  ServiceIconMap,
  ServiceMenuItem,
} from '../src';
import { DEFAULT_CP_ID } from '../src/services/constants';
import bgImage from './bg.webp';
import { ADVANCED_SERVICES } from './mocks/advancedServices';
import {
  MOCK_COMPUTE_CP_ID,
  MOCK_DNS_CP_ID,
  MOCK_POSTGRESQL_CP_ID,
  mockConfigFn,
  mockPriceFn,
} from './mocks/mockServices';

const meta: Meta = {
  title: 'Console/Calculator Sku',
  component: CalculatorSku,
  decorators: [
    (Story, { globals }) => (
      <CalculatorSkuLocaleProvider lang={globals.locale || 'ru-RU'}>
        <Story />
      </CalculatorSkuLocaleProvider>
    ),
  ],
};
export default meta;

/** Иконки сервисов: бэкенд присылает только их имена. */
const ICONS: ServiceIconMap = { EvolutionComputeSVG };

/** Описания бэкенд пока не отдаёт — подставляем заглушку. Без `icon` рисуется стандартная иконка. */
function service(intName: string, title: string, icon?: string): ServiceMenuItem {
  return { intName, title, icon, description: `Описание ${title}` };
}

/** Меню «Добавить сервис» — приходит отдельным запросом, здесь захардкожено. */
const SERVICES: ServiceMenuItem[] = [
  service('eiv', 'Evolution Compute', 'EvolutionCompute'),
  service('nlb', 'Evolution Load Balancer'),
  service('eib', 'Evolution Bare Metal'),
  service('cdns', 'Evolution DNS'),
  service('s3e', 'Evolution Object Storage'),
  service('mk8s', 'Evolution Managed Kubernetes'),
  service('artifact_registry', 'Evolution Artifact Registry'),
  service('dbaas_postgresql', 'Evolution PostgreSQL'),
  service('dbaas_pangolin', 'Evolution Pangolin'),
  service('ml_inference', 'Evolution ML Inference'),
  service('metastore', 'Evolution Metastore'),
  service('trino', 'Evolution Trino'),
  service('ml_inference_ai_marketplace', 'Evolution Foundation Models'),
  service('paas_redis', 'Evolution Redis'),
  service('arenadatadb', 'Evolution ArenaData'),
  service('agent_backup', 'Evolution Agent Backup'),
  service('evo_dr', 'Evolution Disaster Recovery'),
  service('managed_rag', 'Evolution Managed RAG'),
  service('ml_finetuning', 'Evolution ML Finetuning'),
  service('evo_ai_agents', 'Evolution AI Agents'),
  service('serverless_container', 'Evolution Container Apps'),
  service('spark', 'Evolution Managed Spark'),
  service('evobi', 'Evolution Managed BI'),
  service('aifactory_ntb', 'Evolution Notebooks'),
  service('magic_router', 'Evolution Magic Router'),
  service('gitaas', 'Evolution Repo'),
  service('dbaas_clickhouse', 'Evolution Managed ClickHouse'),
  service('vm_migration', 'Evolution Migration'),
  service('paas_kafka', 'Evolution Managed Kafka'),
  service('airflow', 'Evolution Managed Airflow'),
  service('vpn', 'Evolution VPN'),
  service('evodc', 'Evolution Direct Connect'),
];

/** Запрос цены: на каждый `onChange` уходит запрос, а обратно цена приходит пропом. */
const fetchPrice = getPriceFn();

let cartItemId = 0;

type CalculatorSkuDemoProps = CalculatorSkuProps & {
  /** Запрос цены. По умолчанию — живой BFF. */
  priceFn?: PriceFn;
};

/** Обвязка вокруг калькулятора: корзина, выбранная позиция и цены. */
function CalculatorSkuDemo({ services = SERVICES, priceFn = fetchPrice, ...props }: CalculatorSkuDemoProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  /** Актуальная корзина для колбеков: число копий нужно в запросе цены. */
  const cartRef = useRef(cart);
  cartRef.current = cart;

  /** Перезапрашивает цену позиции: выбранные SKU × число копий. */
  const updatePrice = useCallback(
    async (id: string, selected: SelectedSku[], quantity = 1) => {
      const price = await priceFn({ selected, quantity });

      setCart(items => items.map(item => (item.id === id ? { ...item, price } : item)));
    },
    [priceFn],
  );

  const addService = useCallback((service: ServiceMenuItem) => {
    const id = `${service.intName}-${++cartItemId}`;

    setCart(items => [
      ...items,
      { id, intName: service.intName, documentGroupIntName: service.documentGroupIntName, quantity: 1 },
    ]);
    setSelectedId(id);
  }, []);

  const handleChange = useCallback(
    async (selected: SelectedSku[]) => {
      if (!selectedId) return;

      setCart(items => items.map(item => (item.id === selectedId ? { ...item, selected } : item)));

      const quantity = cartRef.current.find(item => item.id === selectedId)?.quantity;

      await updatePrice(selectedId, selected, quantity);
    },
    [selectedId, updatePrice],
  );

  const actions = useMemo(
    () => ({
      onServiceAdd: addService,
      onSelect: setSelectedId,
      onDelete: (id: string) =>
        setCart(items => {
          const next = items.filter(item => item.id !== id);
          setSelectedId(current => (current === id ? (next[0]?.id ?? null) : current));

          return next;
        }),
      onQuantityChange: (id: string, quantity: number) => {
        setCart(items => items.map(item => (item.id === id ? { ...item, quantity } : item)));

        const selected = cartRef.current.find(item => item.id === id)?.selected;

        if (selected) updatePrice(id, selected, quantity);
      },
      onConnectClick: (item: CartItem) => console.info('onConnectClick', item),
      onShareClick: async (items: CartItem[]) => console.info('onShareClick', items),
      onDownloadFileClick: (items: CartItem[]) => console.info('onDownloadFileClick', items),
      onRequestConsultationClick: (items: CartItem[]) => console.info('onRequestConsultationClick', items),
    }),
    [addService, updatePrice],
  );

  const price = cart.find(item => item.id === selectedId)?.price;

  return (
    <CalculatorSku
      {...props}
      services={services}
      icons={ICONS}
      bgImage={bgImage}
      cart={cart}
      selectedId={selectedId}
      price={price}
      actions={actions}
      onChange={handleChange}
    />
  );
}

type ConfigInputProps = {
  /** Текущие применённые параметры конфигурации. */
  value: ConfigFnProps;
  /** Вызывается при отправке формы. */
  onSubmit(value: ConfigFnProps): void;
};

/** Параметры запроса применяются вместе по кнопке или Enter. */
function ConfigInput({ value, onSubmit }: ConfigInputProps) {
  const [draftCpId, setDraftCpId] = useState(value.cpId);
  const [draftDocumentGroup, setDraftDocumentGroup] = useState(value.documentGroupIntName ?? '');

  useEffect(() => {
    setDraftCpId(value.cpId);
    setDraftDocumentGroup(value.documentGroupIntName ?? '');
  }, [value]);

  return (
    <form
      style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 8, marginBottom: 16 }}
      onSubmit={event => {
        event.preventDefault();
        onSubmit({ cpId: draftCpId.trim(), documentGroupIntName: draftDocumentGroup.trim() || undefined });
      }}
    >
      <AdaptiveFieldText
        layoutType='desktop'
        label='cpId'
        inputMode='text'
        value={draftCpId}
        onChange={setDraftCpId}
        placeholder={DEFAULT_CP_ID}
      />
      <AdaptiveFieldText
        layoutType='desktop'
        label='documentGroupIntName (необязательно)'
        inputMode='text'
        value={draftDocumentGroup}
        onChange={setDraftDocumentGroup}
        placeholder='elastic_cloud_server'
      />
      <button
        type='submit'
        disabled={draftCpId.trim() === value.cpId && draftDocumentGroup.trim() === (value.documentGroupIntName ?? '')}
      >
        Загрузить
      </button>
    </form>
  );
}

/** Калькулятор с полями ввода продукта и группы документов над ним. */
function SingleServiceWithConfigInput({ cpId = DEFAULT_CP_ID, documentGroupIntName, ...props }: CalculatorSkuProps) {
  const [config, setConfig] = useState<ConfigFnProps>({ cpId, documentGroupIntName });

  useEffect(() => setConfig({ cpId, documentGroupIntName }), [cpId, documentGroupIntName]);

  return (
    <div>
      <ConfigInput value={config} onSubmit={setConfig} />
      <CalculatorSku {...props} {...config} />
    </div>
  );
}

const Template: StoryFn<CalculatorSkuDemoProps> = args => <CalculatorSkuDemo {...args} />;

const commonParameters = {
  readme: {
    sidebar: [`Latest version: ${componentPackage.version}`, componentReadme, componentChangelog],
  },
  packageName: componentPackage.name,
  design: {
    name: 'Figma',
    type: 'figma',
    url: 'https://www.figma.com/design/cA4xesFveH3l86F3dpeuhZ/%D0%9E%D0%BF%D0%B8%D1%81%D0%B0%D0%BD%D0%B8%D0%B5-%D1%80%D0%B0%D0%B1%D0%BE%D1%82%D1%8B?node-id=23416-15382',
  },
};

/**
 * Живая интеграция с BFF `calculator-gateway`: данные по сети, без авторизации.
 * Из Storybook запрос режет CORS-вайтлист ручки — нужен браузер с отключённой
 * проверкой CORS и доступ до dev-стенда.
 */
export const calculatorSku: StoryObj<CalculatorSkuProps> = {
  render: Template,
  args: {
    configFn: getConfigFn(),
  },
  argTypes: {
    configFn: { control: false },
    onChange: { control: false },
    actions: { control: false },
    icons: { control: false },
    cart: { control: false },
  },
  parameters: commonParameters,
};

/** Одиночный конфигуратор: без корзины и меню, только форма по одному `cpId`. */
export const singleService: StoryObj<CalculatorSkuProps> = {
  render: args => <SingleServiceWithConfigInput {...args} />,
  args: {
    cpId: DEFAULT_CP_ID,
    configFn: getConfigFn(),
    onChange: selected =>
      console.info(
        'onChange',
        selected.filter(item => item.active),
      ),
  },
  argTypes: {
    documentGroupIntName: { control: 'text' },
    configFn: { control: false },
    onChange: { control: false },
  },
  parameters: commonParameters,
};

/** Мок каталога CMS для Advanced; конфигурации и цены загружаются с BFF. */
export const advanced: StoryObj<CalculatorSkuDemoProps> = {
  ...calculatorSku,
  args: {
    ...calculatorSku.args,
    services: ADVANCED_SERVICES,
  },
  argTypes: {
    ...calculatorSku.argTypes,
    services: { control: false },
  },
};

/**
 * Мок PostgreSQL без сети: характеристика `deploy_type` без значений в SKU (значения только в правилах,
 * `multiply` удваивает RAM для Master/Replica) и варианты vCPU по режиму развертывания.
 */
export const mockPostgresql: StoryObj<CalculatorSkuDemoProps> = {
  render: Template,
  args: {
    configFn: mockConfigFn,
    priceFn: mockPriceFn,
    services: [service(MOCK_POSTGRESQL_CP_ID, 'Evolution PostgreSQL')],
  },
  argTypes: {
    configFn: { control: false },
    priceFn: { control: false },
    onChange: { control: false },
    actions: { control: false },
    icons: { control: false },
    cart: { control: false },
    services: { control: false },
  },
  parameters: commonParameters,
};

/**
 * Мок DNS без сети: значения характеристик собираются из SKU и из правил. Тип зоны «DNS-сервер»
 * и тип запросов «private_domain_zone» есть только в правилах — у такого выбора нет SKU.
 */
export const mockDns: StoryObj<CalculatorSkuDemoProps> = {
  ...mockPostgresql,
  args: {
    ...mockPostgresql.args,
    services: [service(MOCK_DNS_CP_ID, 'Evolution DNS')],
  },
};

/** Отдельные диски: свои тип и объём, от 1 до 8 инстансов, добавление и удаление. */
export const mockComputeDisks: StoryObj<CalculatorSkuDemoProps> = {
  ...mockPostgresql,
  args: {
    ...mockPostgresql.args,
    services: [service(MOCK_COMPUTE_CP_ID, 'Evolution Compute')],
  },
};
