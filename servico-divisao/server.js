const express = require('express');
const app = express();
const port = 3004;

app.get('/calcular', (req, res) => {
    const a = parseFloat(req.query.a);
    const b = parseFloat(req.query.b);
    if (b === 0) return res.json({ erro: "Divisão por zero não permitida" });
    res.json({ resultado: a / b });
});

app.listen(port, () => console.log(`Serviço de Divisão ativo na porta ${port}`));