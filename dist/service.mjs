import { compute } from '@prisma/composer-prisma-cloud';
import node from '@prisma/composer/node';
import { dataContract, postgres } from '@prisma/composer-prisma-cloud/orm';
import { secretString } from '@prisma/composer/arktype';
import { type } from 'arktype';
import contractJson from './prisma/contract.json' with { type: 'json' };
// The Prisma ORM contract, emitted from contract.prisma by `prisma contract emit`.
export const dbContract = dataContract(contractJson);
// The service's incoming configuration: the session-signing secret.
const inputSchema = type({
    sessionSecret: secretString(),
});
const web = compute({
    name: 'web',
    deps: { db: postgres(dbContract) },
    input: inputSchema,
    build: node({
        module: import.meta.url,
        dir: '../dist',
        entry: './server.js',
        dependencies: 'external',
    }),
});
export default web;
