-- SQL fixture
CREATE TABLE IF NOT EXISTS batches (
    id          SERIAL PRIMARY KEY,
    origin      VARCHAR(64) NOT NULL,
    weight_kg   NUMERIC(6, 2) DEFAULT 0.0,
    roasted_at  TIMESTAMP WITH TIME ZONE
);

INSERT INTO batches (origin, weight_kg) VALUES ('Ghana', 12.5), ('Peru', 3);

SELECT b.origin,
       COUNT(*) AS total,
       AVG(b.weight_kg) AS avg_weight
FROM batches AS b
WHERE b.roasted_at >= NOW() - INTERVAL '7 days'
  AND b.origin LIKE 'G%'
GROUP BY b.origin
HAVING COUNT(*) > 1
ORDER BY total DESC
LIMIT 10;
