INSERT INTO "Trade" ("name", "category", "isActive")
SELECT "seed"."name", "seed"."category", true
FROM (
    VALUES
        ('Electrician', 'Electrical'),
        ('Plumber', 'Plumbing'),
        ('Mason', 'Construction'),
        ('Carpenter', 'Woodwork'),
        ('Painter', 'Finishing'),
        ('Welder', 'Metalwork')
) AS "seed"("name", "category")
WHERE NOT EXISTS (
    SELECT 1 FROM "Trade" WHERE "Trade"."name" = "seed"."name"
);

INSERT INTO "District" ("name", "province")
SELECT "seed"."name", 'Western Province'
FROM (
    VALUES ('Colombo'), ('Gampaha'), ('Kalutara')
) AS "seed"("name")
WHERE NOT EXISTS (
    SELECT 1 FROM "District" WHERE "District"."name" = "seed"."name"
);
