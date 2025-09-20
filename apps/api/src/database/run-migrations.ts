import 'reflect-metadata';
import { MikroORM } from '@mikro-orm/core';
import mikroConfig from '../mikro-orm.config';

async function main() {
  const baseCfg: any = mikroConfig as any;
  const orm = await MikroORM.init({
    ...baseCfg,
    discovery: {
      ...(baseCfg.discovery || {}),
      requireEntitiesArray: false,
    },
  });
  try {
    const migrator = orm.getMigrator();
    console.log('Running pending migrations...');
    const res = await migrator.up();
    console.log('Migrations applied:', res);
  } finally {
    await orm.close(true);
  }
}

main().catch((err) => {
  console.error('Migration run failed:', err);
  process.exit(1);
});
