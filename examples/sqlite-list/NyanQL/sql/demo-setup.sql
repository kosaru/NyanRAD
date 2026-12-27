-- Run only on a new, dedicated SQLite database for this example.
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  stock INTEGER NOT NULL,
  warehouse TEXT NOT NULL
);

INSERT INTO items (id, name, stock, warehouse) VALUES
  (101, 'ノート', 36, '東京'),
  (204, 'ボールペン', 18, '大阪'),
  (317, 'ファイル', 7, '名古屋');
