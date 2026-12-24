DO $$
BEGIN
    IF EXISTS (
        WITH normalized AS (
            SELECT
                CASE
                    WHEN (trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%')
                         AND digits ~ '^0055[0-9]{10,11}$' THEN substring(digits FROM 3)
                    WHEN (trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%')
                         AND digits ~ '^55[0-9]{10,11}$' THEN digits
                    WHEN trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%' THEN NULL
                    WHEN digits ~ '^[0-9]{10,11}$' THEN '55' || digits
                    WHEN digits ~ '^55[0-9]{10,11}$' THEN digits
                    ELSE NULL
                END AS phone
            FROM (
                SELECT
                    btrim("phone") AS trimmed_phone,
                    regexp_replace("phone", '[^0-9]', '', 'g') AS digits
                FROM "customers"
            ) AS customer_digits
        )
        SELECT 1
        FROM normalized
        WHERE phone IS NULL
    ) THEN
        RAISE EXCEPTION 'Customers have invalid Brazilian phone numbers; correct them before applying this migration';
    END IF;

    IF EXISTS (
        WITH normalized AS (
            SELECT
                CASE
                    WHEN (trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%')
                         AND digits ~ '^0055[0-9]{10,11}$' THEN substring(digits FROM 3)
                    WHEN (trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%')
                         AND digits ~ '^55[0-9]{10,11}$' THEN digits
                    WHEN trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%' THEN NULL
                    WHEN digits ~ '^[0-9]{10,11}$' THEN '55' || digits
                    WHEN digits ~ '^55[0-9]{10,11}$' THEN digits
                    ELSE NULL
                END AS phone
            FROM (
                SELECT
                    btrim("phone") AS trimmed_phone,
                    regexp_replace("phone", '[^0-9]', '', 'g') AS digits
                FROM "customers"
            ) AS customer_digits
        )
        SELECT phone
        FROM normalized
        GROUP BY phone
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Customers have duplicate phone numbers after normalization; resolve them before applying this migration';
    END IF;
END $$;

WITH normalized AS (
    SELECT
        id,
        CASE
            WHEN (trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%')
                 AND digits ~ '^0055[0-9]{10,11}$' THEN substring(digits FROM 3)
            WHEN (trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%')
                 AND digits ~ '^55[0-9]{10,11}$' THEN digits
            WHEN trimmed_phone LIKE '+%' OR trimmed_phone LIKE '00%' THEN NULL
            WHEN digits ~ '^[0-9]{10,11}$' THEN '55' || digits
            ELSE digits
        END AS phone
    FROM (
        SELECT
            id,
            btrim("phone") AS trimmed_phone,
            regexp_replace("phone", '[^0-9]', '', 'g') AS digits
        FROM "customers"
    ) AS customer_digits
)
UPDATE "customers" AS customer
SET "phone" = normalized.phone
FROM normalized
WHERE normalized.id = customer.id;
