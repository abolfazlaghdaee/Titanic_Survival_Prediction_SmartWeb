import { appRoot } from '@prisma/composer';
import { variable } from '@prisma/composer-prisma-cloud';
import { postgres } from '@prisma/composer-prisma-cloud/orm';
import web, { dbContract } from './dist/service.mjs';

export default appRoot(
  'titanic-survival-prediction-smartweb',
  ({ provision }) => {
    const sessionSecret = provision(variable.secret({ name: 'SESSION_SECRET' })); // Signs session cookies.
    const db = provision(
      postgres({ name: 'db', contract: dbContract, config: './prisma.config.ts' }),
    );
    provision(web, { deps: { db }, input: { sessionSecret } });
  },
);
