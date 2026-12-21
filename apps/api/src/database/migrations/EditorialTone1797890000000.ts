import type { MigrationInterface, QueryRunner } from 'typeorm';

type Change = [before: string, after: string];

const INTROS: Change[] = [
  ['Altas, renovaciones, autorizaciones y todo lo que resolvés desde el celular.', 'Altas, renovaciones, autorizaciones y trámites en línea.'],
  ['Tu cobertura sigue con vos después de jubilarte.', 'La cobertura continúa después de la jubilación.'],
  ['Tu obra social en el bolsillo.', 'Credencial, autorizaciones y trámites desde el celular.'],
  ['Tres centros propios con cobertura del 100%. Buscá tu especialidad y mirá quién atiende.', 'Tres centros propios con cobertura del 100%. Consultá profesionales, días y horarios.'],
  ['Compará y encontrá el que va con vos.', 'Compará la cobertura de cada plan.'],
  ['Tu cobertura viaja con vos por todo el país.', 'Cobertura en todo el país para afiliados en viaje.'],
  ['Validá, facturá y resolvé dudas sin vueltas.', 'Validaciones, facturación y canales de consulta para prestadores.'],
  ['La idea de un grupo de universitarios que hoy sigue cuidando a miles.', 'Cómo nació la obra social de la comunidad universitaria.'],
  ['Lo que está pasando en ASUNT.', 'Novedades y comunicados de ASUNT.'],
  ['Elegí cómo hablar con nosotros.', 'Canales de atención de ASUNT.'],
  ['Cada área tiene su número. Tocá y escribí.', 'Cada área atiende en su propio número.'],
  ['Seguinos para enterarte primero.', 'Dónde encontrar a ASUNT en las redes.'],
];
const BLOCK_TITLES: Change[] = [
  ['O vení a vernos', 'Atención en Casa Central'],
  ['Vení a Casa Central', 'Atención en Casa Central'],
  ['La mañana en el laboratorio', 'Horarios del laboratorio'],
  ['Lo que más nos preguntan', 'Preguntas frecuentes'],
  ['Seguí por acá', 'Información relacionada'],
  ['Hablá con el área', 'Contacto del área'],
];

/** Tono editorial. Cambia cada texto solo si sigue como se cargó: lo editado en el panel no se toca. */
export class EditorialTone1797890000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`ALTER TABLE "pages" ALTER COLUMN "tone" SET DEFAULT 'standard'`);
    await runner.query(`UPDATE "pages" SET "tone" = 'standard' WHERE "tone" = 'playful'`);
    await this.replace(runner, INTROS, BLOCK_TITLES);
  }

  /** Los títulos que se unificaron ("Atención en Casa Central") no se pueden distinguir: quedan como están. */
  async down(runner: QueryRunner): Promise<void> {
    await runner.query(`ALTER TABLE "pages" ALTER COLUMN "tone" SET DEFAULT 'playful'`);
    await runner.query(`UPDATE "pages" SET "tone" = 'playful' WHERE "tone" = 'standard'`);
    await this.replace(runner, INTROS.map(([before, after]) => [after, before]), []);
  }

  private async replace(runner: QueryRunner, intros: Change[], titles: Change[]): Promise<void> {
    for (const [before, after] of intros) await runner.query(`UPDATE "pages" SET "intro" = $2 WHERE "intro" = $1`, [before, after]);
    for (const [before, after] of titles) {
      await runner.query(
        `UPDATE "pages" SET "blocks" = (
           SELECT jsonb_agg(CASE WHEN block->>'title' = $1::text THEN jsonb_set(block, '{title}', to_jsonb($2::text)) ELSE block END ORDER BY position)
             FROM jsonb_array_elements("blocks") WITH ORDINALITY AS items(block, position))
         WHERE "blocks" @> jsonb_build_array(jsonb_build_object('title', $1::text))`,
        [before, after],
      );
    }
  }
}
