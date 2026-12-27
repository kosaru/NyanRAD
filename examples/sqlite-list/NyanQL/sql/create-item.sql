INSERT INTO items (name, stock, warehouse)
VALUES (trim(/*name*/''), /*stock*/0, trim(/*warehouse*/''))
RETURNING id, name, stock, warehouse;
