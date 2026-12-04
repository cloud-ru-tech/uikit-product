import createConfig from '@cloud-ru/ft-config-vitest';

export default createConfig(
  {
    resolve: {
      alias: [{ find: /^@cloud-ru\/uikit-product-(.+)$/, replacement: `${__dirname}/packages/$1/src` }],
    },
  },
  { unitEnvironment: 'jsdom' },
);
