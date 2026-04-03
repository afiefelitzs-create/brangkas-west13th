const express = require("express");
const fs = require("fs");
const axios = require("axios");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const WEBHOOK = "PASTE_WEBHOOK_DISCORD_DISINI";

const read = () => JSON.parse(fs.readFileSync("data.json"));
const save = (data) => fs.writeFileSync("data.json", JSON.stringify(data, null, 2));

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync("users.json"));
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).send("Login gagal");
  res.json(user);
});

app.get("/logs", (req, res) => {
  res.json(read());
});

app.post("/add", async (req, res) => {
  const { name, type, category, item, amount } = req.body;

  let data = read();

  const log = {
    id: Date.now(),
    name,
    type,
    category,
    item,
    amount,
    time: new Date().toLocaleString()
  };

  data.push(log);
  save(data);

  try {
    await axios.post(WEBHOOK, {
      embeds: [{
        title: "📦 BRANGKAS WEST13TH",
        color: type === "Deposit" ? 65280 : 16711680,
        fields: [
          { name: "Nama", value: name, inline: true },
          { name: "Tipe", value: type, inline: true },
          { name: "Kategori", value: category, inline: true },
          { name: "Item", value: item, inline: true },
          { name: "Jumlah", value: String(amount), inline: true }
        ],
        footer: { text: log.time }
      }]
    });
  } catch (e) {}

  res.send("OK");
});

app.delete("/delete/:id", (req, res) => {
  let data = read();
  data = data.filter(d => d.id != req.params.id);
  save(data);
  res.send("Deleted");
});

app.listen(3000, () => console.log("http://localhost:3000"));
