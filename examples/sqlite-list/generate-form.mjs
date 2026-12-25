import {formHTML, newControl, newForm} from "../../app/web/form-source.mjs";

const form = {...newForm("Form1"), title: "SQLiteの品目一覧"};
const table = {
  ...newControl("table", 18, 18, []), width: 510, height: 170, source: "sqlite", rowKey: "id",
  columns: [
    {key: "id", label: "品目ID", width: 80},
    {key: "name", label: "品目名", width: 145},
    {key: "stock", label: "在庫", width: 70}
  ]
};
const handler = {
  target: table.name, event: "RowSelect",
  body: 'target.caption.querySelector("output").textContent = JSON.stringify({key: value.key, row: value.row});'
};
process.stdout.write(formHTML(form, [table], false, [handler]));
