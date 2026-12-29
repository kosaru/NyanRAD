-- Run only on a new, dedicated DuckDB database for this example.
BEGIN TRANSACTION;

CREATE SEQUENCE item_ids START 318 MAXVALUE 9007199254740991;

CREATE TABLE items (
  id BIGINT PRIMARY KEY DEFAULT nextval('item_ids'),
  name VARCHAR NOT NULL,
  stock BIGINT NOT NULL CHECK (stock BETWEEN 0 AND 9007199254740991),
  warehouse VARCHAR NOT NULL
);

INSERT INTO items (id, name, stock, warehouse) VALUES
  (101, 'ノート', 36, '東京'),
  (204, 'ボールペン', 18, '大阪'),
  (317, 'ファイル', 7, '名古屋');

COMMIT;
