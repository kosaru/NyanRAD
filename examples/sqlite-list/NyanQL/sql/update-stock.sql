UPDATE items
SET stock = /*stock*/0
WHERE id = /*id*/0 AND stock = /*previous*/0
RETURNING id, name, stock, warehouse;
