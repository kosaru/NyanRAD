DELETE FROM items
WHERE id = /*id*/0
  AND name = /*name*/''
  AND stock = /*stock*/0
  AND warehouse = /*warehouse*/''
RETURNING id, name, stock, warehouse;
