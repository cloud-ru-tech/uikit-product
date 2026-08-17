import { CONTROL, FormConfig } from '../../../../components';
import { WORKING_HOURS_PER_PERIOD_ITEMS, WorkingHoursSpecification } from '../../../../constants';
import { generateInstanceConfigItems, getMaxWorkingHoursAmount, getNumeralWord } from '../../../utils';

enum ResourceType {
  ContainerApps = 'containerApps',
  ContainerJobs = 'containerJobs',
}

const configItems = generateInstanceConfigItems(
  [
    [0.1, 256],
    [0.2, 512],
    [0.3, 768],
    [0.5, 1024],
  ],
  ['vCPU', 'МБ RAM'],
);

const resourceTypeItems = [
  {
    value: ResourceType.ContainerApps,
    label: 'Container Services',
  },
  {
    value: ResourceType.ContainerJobs,
    label: 'Container Jobs',
  },
];

const alertDescriptionByResourceType = {
  [ResourceType.ContainerApps]: 'Первые 25 vCPU и 50 ГБ RAM не тарифицируется каждый месяц в рамках free tier',
  [ResourceType.ContainerJobs]: 'Первые 5 vCPU и 10 ГБ RAM не тарифицируется каждый месяц в рамках free tier',
};

export const EVOLUTION_CONTAINER_APPS_CONFIG: FormConfig = {
  ui: ['type', 'serviceAlert', ['config'], ['workingHours', 'workingHoursSpecification']],
  controls: {
    type: {
      type: CONTROL.Carousel,
      defaultValue: ResourceType.ContainerApps,
      accessorKey: 'type',
      items: resourceTypeItems,
      decoratorProps: {
        label: 'Выбор продукта',
      },
    },
    serviceAlert: {
      type: CONTROL.Alert,
      uiProps: {
        description: 'Первые 25 vCPU и 50 ГБ RAM не тарифицируется каждый месяц в рамках free tier',
      },
      watchedControls: { type: 'type' },
      relateFn: ({ type }: { type: ResourceType }) => ({
        uiProps: {
          description: alertDescriptionByResourceType[type],
        },
      }),
      accessorKey: 'tarification',
    },
    config: {
      type: CONTROL.SelectSingle,
      accessorKey: 'config',
      items: configItems,
      defaultValue: '0.1 256',
      decoratorProps: {
        label: 'Конфигурация',
      },
    },
    workingHours: {
      type: CONTROL.Stepper,
      accessorKey: 'workingHours',
      defaultValue: 1,
      uiProps: {
        min: 1,
        max: 1,
        postfix: 'час',
      },
      decoratorProps: {
        label: 'Время работы за период',
      },
      watchedControls: { period: 'workingHoursSpecification', workingHours: 'workingHours' },
      relateFn: ({ period, workingHours }) => {
        const maxWorkingHours = getMaxWorkingHoursAmount(period, {
          hour: 1,
          day: 24,
          month: 720,
        });
        const isStepperDisabled = maxWorkingHours === 1;

        return {
          uiProps: {
            min: 1,
            max: maxWorkingHours,
            showHint: !isStepperDisabled,
            disabled: isStepperDisabled,
            postfix: getNumeralWord(workingHours, ['час', 'часа', 'часов']),
          },
        };
      },
    },
    workingHoursSpecification: {
      type: CONTROL.SelectSingle,
      accessorKey: 'workingHoursSpecification',
      defaultValue: WorkingHoursSpecification.Hour,
      items: WORKING_HOURS_PER_PERIOD_ITEMS,
      uiProps: {
        showClearButton: false,
        searchable: false,
      },
      decoratorProps: {
        label: 'Период',
      },
    },
  },
};
