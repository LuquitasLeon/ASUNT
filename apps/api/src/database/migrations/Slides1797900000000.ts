import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Diapositivas de la portada del inicio. */
export class Slides1797900000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE "slides" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'draft', "seoDescription" character varying(300), "kind" character varying NOT NULL DEFAULT 'photo', "color" character varying NOT NULL DEFAULT 'azul', "text" text, "ctaLabel" character varying NOT NULL, "ctaHref" character varying NOT NULL, "imageUrl" character varying, "imageAlt" character varying, "highlights" jsonb NOT NULL DEFAULT '[]', "order" integer NOT NULL DEFAULT '0', CONSTRAINT "UQ_slides_slug" UNIQUE ("slug"), CONSTRAINT "PK_slides" PRIMARY KEY ("id"))`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE "slides"');
  }
}
