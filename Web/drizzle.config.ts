// Configuració de drizzle-kit: genera les migracions SQL a migracions/ a partir de l'esquema.
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	dialect: 'sqlite',
	schema: './src/lib/bd/esquema.ts',
	out: './migracions',
});
