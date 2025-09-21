import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { AuthIdentity } from '../modules/users/entities/auth-identity.entity';
import { isUserRole, type UserRole } from '../modules/users/user-roles.constant';

interface CliArgs {
  command: string | null;
  options: Record<string, string>;
}

function parseArgs(argv: string[]): CliArgs {
  const [command, ...rest] = argv;
  const options: Record<string, string> = {};
  let currentKey: string | null = null;

  rest.forEach((arg) => {
    if (arg.startsWith('--')) {
      currentKey = arg.slice(2);
      options[currentKey] = 'true';
    } else if (currentKey) {
      options[currentKey] = arg;
      currentKey = null;
    }
  });

  return { command: command ?? null, options };
}

async function grantRole(
  app: Awaited<ReturnType<typeof NestFactory.createApplicationContext>>,
  options: Record<string, string>,
) {
  const logger = new Logger('roles-cli');
  const email = options.email?.toLowerCase();
  const role = options.role as UserRole | undefined;

  if (!email || !role) {
    logger.error('Usage: grant-role --email user@example.com --role admin');
    process.exitCode = 1;
    return;
  }

  if (!isUserRole(role)) {
    logger.error(`Invalid role "${role}". Supported roles: fan|creator|admin|ops.`);
    process.exitCode = 1;
    return;
  }

  const em = app.get(EntityManager);
  const usersService = app.get(UsersService);

  const identity = await em.findOne(AuthIdentity, {
    identifier: email,
    provider: { $in: ['password', 'email'] },
  });

  if (!identity) {
    logger.error(`No auth identity found for email ${email}`);
    process.exitCode = 1;
    return;
  }

  const { user, roles } = await usersService.assignRole(identity.user.id, role);

  logger.log(`Assigned role ${role} to user ${user.id}. Current roles: ${roles.join(', ')}`);
}

async function bootstrap() {
  const logger = new Logger('roles-cli');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const { command, options } = parseArgs(process.argv.slice(2));

    switch (command) {
      case 'grant-role':
        await grantRole(app, options);
        break;
      default:
        logger.error(`Unknown command: ${command}`);
        process.exitCode = 1;
    }
  } catch (error) {
    logger.error('CLI execution failed', error as Error);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Fatal CLI error', error);
  process.exitCode = 1;
});
