SELECT id, name, stock, warehouse
FROM (SELECT id, name, stock, warehouse FROM items ORDER BY id DESC LIMIT 100)
ORDER BY id;
