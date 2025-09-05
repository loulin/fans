import { NestFactory } from '@nestjs/core';
import { SeederModule } from './seeder.module';
import { UserSeederService } from './user-seeder.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(SeederModule);

  try {
    const userSeeder = app.get(UserSeederService);

    // Run seeders
    await userSeeder.seed();

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
