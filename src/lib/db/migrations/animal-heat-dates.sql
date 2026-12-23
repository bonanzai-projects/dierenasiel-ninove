CREATE TABLE "animal_heat_dates" (
	"id" serial PRIMARY KEY NOT NULL,
	"animal_id" integer NOT NULL,
	"date" date NOT NULL,
	"recorded_by" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_animal_heat_date" UNIQUE("animal_id","date")
);

ALTER TABLE "animal_heat_dates" ADD CONSTRAINT "animal_heat_dates_animal_id_animals_id_fk" FOREIGN KEY ("animal_id") REFERENCES "public"."animals"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "animal_heat_dates" ADD CONSTRAINT "animal_heat_dates_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
